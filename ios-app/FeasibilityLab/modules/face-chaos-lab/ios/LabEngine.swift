import AVFoundation
import AVKit
import CoreImage
import Photos
import UIKit

/// All capture, game and writer state belongs to one serial queue. No raw frame crosses JS.
final class LabEngine: NSObject, AVCaptureVideoDataOutputSampleBufferDelegate, AVCaptureAudioDataOutputSampleBufferDelegate {
  static let shared = LabEngine()
  weak var preview: CALayer?
  weak var lookPreview: CALayer?
  weak var livePreview: AVCaptureVideoPreviewLayer?
  var report: (([String: Any]) -> Void)?
  private let queue = DispatchQueue(label: "FaceChaos.lab.capture")
  // Composite + h264 encode run here so a take never steals capture-queue time from
  // step()/commands — full-rate recording on the capture queue froze play.
  private let recordQueue = DispatchQueue(label: "FaceChaos.lab.record")
  private let session = AVCaptureSession()
  private let context = CIContext(options: [.cacheIntermediates: false])
  private var configured = false, microphone = false, previewPending = false
  private var paused = false, face = false, source = "mouth", game = "idle"
  private let speech = FlagSpeech()
  private var listening = false, flagTyping = false, answerPrompt = false
  private var androidCanvas: AndroidCanvas?
  private var androidAudio: AndroidGameAudio?
  private var faceInput = UserDefaults.standard.object(forKey:"faceInput") as? Bool ?? true
  private var soundInput = UserDefaults.standard.object(forKey:"soundInput") as? Bool ?? true
  private var reverseHead = UserDefaults.standard.bool(forKey:"reverseHead")
  private var guideGeneration = 0, guidePlaying = false
  private var faceBottom = -1.0, faceTop = -1.0, faceX = -1.0
  private var worldHeight = 844.0, safeTop = 59.0, controlsHeight = 145.0
  private var rules: SharedGameEngine?
  private var round: [String: Any] = [:]
  private var mode = -1, target = 0, roundGeneration = 0
  private var ready = false
  private var faceDetector:AndroidFaceInput?
  private var faceLab=false,faceEvent=0,faceAction = -1,faceSamples=0,faceStatus="Relax your face to calibrate"
  private var sensitivity:Double={let v=UserDefaults.standard.object(forKey:"faceSensitivity") as? Double;return v != nil && v! > 0 ? v! : 1.0}(),teethThreshold=0.6
  private var soundReady=false,soundActive=false,soundLevel=0.0,audioEnergy=0.0,audioSamples=0,audioDuration=0.0
  private var awaitingStart=true,trialSource = -1
  private var eyes = 0.0
  private var mouth = 0.0, width = 0.0, teeth = 0.0, sound = 0.0
  private var analysisMS = 0.0
  private var previousTime: Double?, activeTime = 0.0, worldTime = 0.0
  private var lastAnalysis = -1.0, lastReport = -1.0, lastRoundSnap = -1.0, frames = 0, fps = 0, lastFPS = 0.0
  private var previewFrames = 0, previewFPS = 0
  private var capturedTotal = 0, renderedTotal = 0, displayedTotal = 0, previewAttached = false
  private var hero = 0.0, velocity = 0.0, obstacle = 700.0, accepted = 0
  private var writer: AVAssetWriter?, input: AVAssetWriterInput?, audioTrack: AVAssetWriterInput?, adaptor: AVAssetWriterInputPixelBufferAdaptor?
  private var audioTime = 0.0
  private var stage = 1, coins = 0, best = UserDefaults.standard.integer(forKey: "courseBest")
  private var lookMode = UserDefaults.standard.integer(forKey: "lookMode")
  private var lookIntensity = UserDefaults.standard.object(forKey: "lookIntensity") as? Double ?? 0.55
  private var lookWarmth = UserDefaults.standard.double(forKey: "lookWarmth")
  private var comparing = false
  private var recordingBase = 0.0, lastRecord = 0.0, recordPending = false, lastPTS = CMTime.invalid, written = 0, dropped = 0
  private var recordingURL: URL?, lastClip: URL?, finalizing = false
  private var lastDuration = 0.0, errorMessage = ""
  private var lastStateLog = 0.0, lastTelemetry = 0.0
  private var clipCache: [[String: Any]] = [], clipCacheAt = -10.0
  private var prefsCache: [String: Bool] = [:], bestCache: [String: Int] = [:]
  private var lastCommand = "", commandCount = 0
  private var lastBufferW = 0, lastBufferH = 0
  private var size = CGSize(width: 720, height: 1558)
  private var cameraVisible=false
  private var sessionObservers:[NSObjectProtocol]=[]

  private override init() {
    super.init()
    let center=NotificationCenter.default
    sessionObservers.append(center.addObserver(forName:AVCaptureSession.wasInterruptedNotification,object:session,queue:nil) { [weak self] _ in
      guard let self else {return};self.queue.async {self.errorMessage="Camera interrupted. Keep Face Chaos open to resume the selfie preview.";self.emit()}
    })
    sessionObservers.append(center.addObserver(forName:AVCaptureSession.interruptionEndedNotification,object:session,queue:nil) { [weak self] _ in
      guard let self else {return};self.queue.async {if self.cameraVisible {self.errorMessage="";if !self.session.isRunning {self.session.startRunning()};self.emit()}}
    })
    sessionObservers.append(center.addObserver(forName:AVCaptureSession.runtimeErrorNotification,object:session,queue:nil) { [weak self] notification in
      guard let self else {return}
      let error=notification.userInfo?[AVCaptureSessionErrorKey] as? NSError
      self.queue.async {
        if self.cameraVisible && error?.code == AVError.Code.mediaServicesWereReset.rawValue {self.session.startRunning()}
        else {self.errorMessage="Camera unavailable: "+(error?.localizedDescription ?? "Restart the camera from Face and sound check.")}
        self.emit()
      }
    })
  }

  func authorizeAndStart() async throws {
    guard await AVCaptureDevice.requestAccess(for: .video) else { throw NSError(domain: "FaceChaos", code: 1, userInfo: [NSLocalizedDescriptionKey: "Camera permission denied. Enable it in Settings to run the test."]) }
    // Camera entry does not request or activate the microphone.
    let audio = false
    queue.async { [weak self] in
      guard let self else { return }
      do {
        if !self.configured { try self.configure(audio: audio) }
        if self.lastClip == nil { self.lastClip = self.clips().first }
        self.cameraVisible=true;self.previousTime = nil; self.errorMessage = ""
        self.session.startRunning()
        if self.mode<0 {self.mode=0;self.stage=1;self.coins=0;self.startRound();self.awaitingStart=true;self.setPaused(true)}
        self.emit()
      } catch { self.fail(error.localizedDescription) }
    }
  }
  private func configure(audio: Bool) throws {
    session.beginConfiguration()
    session.automaticallyConfiguresApplicationAudioSession = false
    defer {
      if !configured { session.inputs.forEach { session.removeInput($0) }; session.outputs.forEach { session.removeOutput($0) }; microphone = false }
      session.commitConfiguration()
    }
    if session.canSetSessionPreset(.hd1920x1080) {session.sessionPreset = .hd1920x1080}
    else if session.canSetSessionPreset(.hd1280x720) {session.sessionPreset = .hd1280x720}
    guard let camera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .front) else { throw problem("No front camera available") }
    let cameraInput = try AVCaptureDeviceInput(device: camera)
    guard session.canAddInput(cameraInput) else { throw problem("Cannot attach front camera") }
    session.addInput(cameraInput)
    let video = AVCaptureVideoDataOutput()
    video.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
    video.alwaysDiscardsLateVideoFrames = true
    video.setSampleBufferDelegate(self, queue: queue)
    guard session.canAddOutput(video) else { throw problem("Cannot attach camera frames") }
    session.addOutput(video)
    if let connection = video.connection(with: .video) {
      if connection.isVideoOrientationSupported { connection.videoOrientation = .portrait }
      if #available(iOS 17.0, *) {
        // Only override when the connection reports it supports rotation; videoOrientation
        // already delivers portrait buffers on current iOS, so prefer not to double-rotate.
        if !connection.isVideoOrientationSupported, connection.isVideoRotationAngleSupported(90) { connection.videoRotationAngle = 90 }
      }
      if connection.isVideoMirroringSupported { connection.automaticallyAdjustsVideoMirroring = false; connection.isVideoMirrored = true }
    }
    if audio, let device = AVCaptureDevice.default(for: .audio) {
      let mic = try AVCaptureDeviceInput(device: device)
      let output = AVCaptureAudioDataOutput()
      if session.canAddInput(mic) && session.canAddOutput(output) {
        session.addInput(mic); session.addOutput(output)
        output.setSampleBufferDelegate(self, queue: queue); microphone = true
      }
    }
    configured = true
  }
  func enableSound() async throws {
    guard await AVCaptureDevice.requestAccess(for: .audio) else { throw problem("Microphone permission denied; choose a facial control instead.") }
    queue.async { [weak self] in
      guard let self, self.configured, !self.microphone else { return }
      do {
        try AVAudioSession.sharedInstance().setCategory(.playAndRecord, mode: .videoRecording, options: [.defaultToSpeaker])
        try AVAudioSession.sharedInstance().setActive(true)
        guard let device = AVCaptureDevice.default(for: .audio) else { throw self.problem("Microphone unavailable") }
        let mic = try AVCaptureDeviceInput(device: device), output = AVCaptureAudioDataOutput()
        self.session.beginConfiguration()
        if self.session.canAddInput(mic) && self.session.canAddOutput(output) {
          self.session.addInput(mic); self.session.addOutput(output)
          output.setSampleBufferDelegate(self, queue: self.queue); self.microphone = true
          try? self.rules?.resetSound(rhythm:self.mode==9);self.soundReady=false
        }
        self.session.commitConfiguration(); self.emit()
      } catch { self.fail(error.localizedDescription) }
    }
  }
  func listen() async throws {
    guard await FlagSpeech.authorize() else { throw problem("Speech permission denied. You can type the country name instead.") }
    try await enableSound()
    queue.async { [weak self] in
      guard let self,self.mode>=14,self.game=="running",!self.paused,!self.listening,
        (self.round["countdown"] as? NSNumber)?.doubleValue == 0 else { return }
      do {
        let owner=self.roundGeneration, encounter=(self.round["encounter"] as? NSNumber)?.intValue
        try self.speech.start(queue:self.queue) { [weak self] answer,error in
          guard let self,self.mode>=14,self.roundGeneration==owner,(self.round["encounter"] as? NSNumber)?.intValue==encounter else { return }
          self.listening=false;try? self.rules?.listening(false)
          if !error.isEmpty { self.errorMessage=error }
          else if !self.paused { do { try self.rules?.answer(answer); try self.updateRound() } catch { self.ruleError(error) } }
          self.emit()
        }
        self.listening=true;self.answerPrompt=false;try? self.rules?.listening(true);self.errorMessage="";self.emit()
      } catch { self.fail(error.localizedDescription) }
    }
  }
  private func cancelSpeech() { speech.cancel();listening=false;flagTyping=false;answerPrompt=false }
  func command(_ action: String, amount: Double) {
    guard amount.isFinite else { return }
    queue.async { [weak self] in
      guard let self else { return }
      self.lastCommand = action; self.commandCount += 1
      switch action {
      case "previewGame":
        guard self.writer==nil,!self.finalizing,(0...28).contains(Int(amount)) else {break}
        self.mode=Int(amount);self.stage=1;self.coins=0;self.startRound();self.awaitingStart=true;self.setPaused(true)
      case "stopRound":
        // A player-stopped round is not a "completed round" for RatingPolicy.
        self.resultHandled=true;self.cancelGuide();self.cancelSpeech();try? self.rules?.stopRound();self.setPaused(true);self.finishRecording()
      case "faceLab":self.faceLab=amount>0;if self.faceLab {try? self.rules?.resetFace();self.ready=false}
      case "sensitivity":self.sensitivity=max(0.7,min(1.3,amount));UserDefaults.standard.set(self.sensitivity,forKey:"faceSensitivity")
      case "startGame":
        self.cancelGuide(); self.cancelSpeech()
        guard (self.writer == nil || self.mode == Int(amount)), !self.finalizing, (0...28).contains(Int(amount)) else { break }
        // previewGame already created a live round for this mode; reuse it instead of
        // paying for a second create() and re-randomized seed.
        let reusePreview = self.awaitingStart && self.game == "running" && self.rules != nil && self.mode == Int(amount)
        self.mode = Int(amount); self.stage = 1; self.coins = 0
        self.best = UserDefaults.standard.integer(forKey: "bestGame\(self.mode)")
        if reusePreview {
          self.applyInputModes()
          self.awaitingStart=false;try? self.rules?.resetFace();try? self.rules?.resetSound(rhythm:self.mode==9);self.ready=false;self.soundReady=false;self.faceSamples=0
          self.setPaused(false);self.worldTime=0;self.accepted=0;self.errorMessage=""
          try? self.updateRound()
        } else { self.startRound() }
      case "answerEntry": self.flagTyping = amount > 0; self.answerPrompt = false
      case "answerDismiss": self.answerPrompt = false
      case "openSettings":
        if let url = URL(string: UIApplication.openSettingsURLString) { DispatchQueue.main.async { UIApplication.shared.open(url) } }
        return
      case "ready": return
            case "game": break
      case "closeGame":
        self.resultHandled=true;self.cancelGuide(); self.cancelSpeech()
        guard self.writer == nil, !self.finalizing else { break }
        self.androidAudio?.stop(); try? self.rules?.stopRound(); self.round = [:]; self.mode = -1; self.awaitingStart=true;self.game = "idle"; self.paused = true; self.worldTime = 0; self.hero = 0; self.velocity = 0; self.stage = 1; self.coins = 0; self.accepted = 0; self.obstacle = 700; self.ratingPrompt = false
      case "next":
        guard self.game == "complete", self.stage < 7 else { break }
        self.stage += 1; if self.mode >= 0 { self.startRound(); break }; self.game = "running"; self.worldTime = 0; self.hero = 0; self.velocity = 0; self.obstacle = 700; self.paused = false
      case "faceInput":
        self.faceInput = amount > 0; UserDefaults.standard.set(self.faceInput,forKey:"faceInput")
        self.applyInputModes()
      case "soundInput":
        self.soundInput = amount > 0; UserDefaults.standard.set(self.soundInput,forKey:"soundInput")
        self.applyInputModes()
        if !self.soundInput && ![8,11].contains(self.mode) {self.removeMicrophone()}
      case "reverseHead": self.reverseHead = amount > 0; UserDefaults.standard.set(self.reverseHead,forKey:"reverseHead")
      case "effects": UserDefaults.standard.set(amount>0,forKey:"audioEffects");self.refreshAudio()
      case "music": UserDefaults.standard.set(amount>0,forKey:"audioMusic");self.refreshAudio()
      // Android GameAudio.preview(): plays the stage jingle through the effects channel.
      case "soundPreview": if self.effectsPref() {self.androidAudio?.update(cue:"stage",effects:true,musicAllowed:self.musicPref())}
      // RatingPolicy feedback: 0 not now, 1 opened the review flow, 2 never ask again.
      case "ratingDone":
        let ratings=UserDefaults.standard
        self.ratingPrompt=false
        if amount==1 {ratings.set(true,forKey:"ratingsStoreOpened")}
        if amount==2 {ratings.set(true,forKey:"ratingsDisabled")} else {ratings.set(Date().timeIntervalSince1970*1000,forKey:"ratingsLastPrompt")}
      case "safeTop": self.safeTop=max(0,amount);return
      case "controls": self.controlsHeight = max(94,amount); return
      case "lookMode": self.lookMode = min(2,max(0,Int(amount))); UserDefaults.standard.set(self.lookMode,forKey: "lookMode")
      case "lookIntensity": self.lookIntensity = min(1,max(0,amount)); UserDefaults.standard.set(self.lookIntensity,forKey: "lookIntensity")
      case "lookWarmth": self.lookWarmth = min(1,max(-1,amount)); UserDefaults.standard.set(self.lookWarmth,forKey: "lookWarmth")
      case "compare": self.comparing = amount > 0

      case "jump": break
      case "pause": self.cancelGuide(); self.cancelSpeech(); self.setPaused(!self.paused)
      case "setPaused": self.cancelGuide(); self.cancelSpeech(); self.setPaused(amount>0)
      case "record":
        // Silent take: do not touch pause state — setPaused(false) would reset face
        // calibration and freeze play on faceBlocked() until it re-armed.
        guard !self.finalizing else { break }
        self.beginRecording()
      case "stop": self.finishRecording()
      case "calibrate": try? self.rules?.resetFace();try? self.rules?.resetSound(rhythm:self.mode==9);self.soundReady=false;self.ready=false;self.faceSamples=0
      case "review": guard self.writer == nil, !self.finalizing else { break }; self.setPaused(true); self.presentReview()
      case "save": guard self.writer == nil, !self.finalizing else { break }; self.savePhotos()
      case "share": guard self.writer == nil, !self.finalizing else { break }; self.setPaused(true); self.presentShare()
      case "foreground":
        if self.configured && AVCaptureDevice.authorizationStatus(for: .video) == .authorized {
          self.cameraVisible=true;self.previousTime = nil; self.errorMessage = ""; self.session.startRunning()
        }
      case "background": self.cameraVisible=false;self.cancelGuide(); self.androidAudio?.stop(); self.cancelSpeech(); self.comparing = false; self.finishRecording(); self.setPaused(true); self.session.stopRunning(); self.previousTime = nil
      default: if action.hasPrefix("action:") {
        if Int(action.dropFirst(7)) == self.roundGeneration && self.game == "running" && !self.paused {
          do { try self.rules?.action(Int(amount)); self.accepted += 1; try self.updateRound() } catch { self.ruleError(error) }
        }
      } else if action.hasPrefix("answer:") {
        self.cancelSpeech()
        if self.mode >= 14 && !self.paused { do { try self.rules?.answer(String(action.dropFirst(7))); try self.updateRound() } catch { self.ruleError(error) } }
      } else if action.hasPrefix("clip:") || action.hasPrefix("delete:") || action.hasPrefix("saveclip:") || action.hasPrefix("shareclip:") {
        guard self.writer == nil, !self.finalizing else { break }
        let name = String(action.dropFirst(action.hasPrefix("clip:") ? 5 : action.hasPrefix("delete:") ? 7 : action.hasPrefix("saveclip:") ? 9 : 10))
        guard let url = self.clips().first(where: { $0.lastPathComponent == name }) else { break }
        if action.hasPrefix("delete:") {
          do { try FileManager.default.removeItem(at: url); if self.lastClip == url { self.lastClip = self.clips().first } }
          catch { self.fail("Could not delete recording: " + error.localizedDescription) }
        } else if action.hasPrefix("saveclip:") { self.lastClip = url; self.savePhotos() }
        else if action.hasPrefix("shareclip:") { self.lastClip = url; self.setPaused(true); self.presentShare() }
        else { self.lastClip = url; self.setPaused(true); self.presentReview() }
      } else if action.hasPrefix("guide:") {
        // Brief-time pattern preview, like Android's playAnimalGuide buttons.
        if let animal=Int(action.dropFirst(6)),(0..<12).contains(animal) {
          if self.androidAudio==nil {self.androidAudio=try? AndroidGameAudio()}
          _=self.androidAudio?.guide(animal)
        }
      } else if action.hasPrefix("language:") {
        let code = String(action.dropFirst(9))
        guard ["","en","ar","fr","es","pt"].contains(code) else { break }
        UserDefaults.standard.set(code,forKey:"appLanguage")
        do { if self.rules == nil { self.rules = try SharedGameEngine() }; try self.rules?.language(code.isEmpty ? self.deviceLanguage() : code) }
        catch { self.ruleError(error) }
      } else if action.hasPrefix("soundPref:") {
        // soundPref:<mode>:<0|1> - per-game microphone choice, mirroring Android SoundInputSettings.
        let parts = action.dropFirst(10).split(separator: ":")
        if parts.count == 2, let prefMode = Int(parts[0]), [1,3,4,5,9,12].contains(prefMode) {
          UserDefaults.standard.set(parts[1] == "1", forKey: "soundChoice_\(prefMode)")
          self.applyInputModes()
          let effective = self.soundInput && [1,3,4,5,8,9,11,12].contains(self.mode) && ([8,11].contains(self.mode) || self.soundChoice(self.mode))
          if !effective && ![8,11].contains(self.mode) { self.removeMicrophone() }
        }
      } else if action.hasPrefix("source:") {
        self.source = String(action.dropFirst(7))
        self.trialSource=["mouth":0,"smile":1,"teeth":2,"blink":3,"eyes":4,"squeeze":5][self.source] ?? -1
        if self.source != "sound" && self.microphone && ![8,11].contains(self.mode) && (!self.soundInput || ![1,3,4,5,8,9,11,12].contains(self.mode) && self.mode<14) {self.removeMicrophone()}

      }
      }
      self.emit()
    }
  }
  private func deviceLanguage() -> String { String(Locale.preferredLanguages.first?.prefix(2).lowercased() ?? "en") }
  private func makeRules() throws -> SharedGameEngine {
    let engine = try SharedGameEngine()
    let stored = UserDefaults.standard.string(forKey: "appLanguage") ?? ""
    try engine.language(stored.isEmpty ? deviceLanguage() : stored)
    return engine
  }
  private func removeMicrophone() {
    // The mic also feeds an in-progress clip; keep it attached until the take ends.
    guard microphone, writer == nil else {return}
    session.beginConfiguration()
    for input in session.inputs where (input as? AVCaptureDeviceInput)?.device.hasMediaType(.audio)==true {session.removeInput(input)}
    for output in session.outputs where output is AVCaptureAudioDataOutput {session.removeOutput(output)}
    session.commitConfiguration();microphone=false;sound=0
    try? AVAudioSession.sharedInstance().setCategory(.ambient,options:[.mixWithOthers])
  }
  private func cancelGuide() {guideGeneration+=1;guidePlaying=false;try? rules?.endGuide();androidAudio?.stop()}
  private func hearPattern() {
    guard mode==9,game=="running",!guidePlaying else {return}
    do {
      let animal=try rules?.guide() ?? -1
      guard animal>=0 else {return}
      setPaused(true);guidePlaying=true;guideGeneration+=1
      let token=guideGeneration,owner=roundGeneration
      let duration=androidAudio?.guide(animal) ?? 0
      queue.asyncAfter(deadline:.now()+duration+0.3) { [weak self] in
        guard let self,self.guideGeneration==token,self.roundGeneration==owner,self.mode==9 else {return}
        self.guidePlaying=false;try? self.rules?.endGuide();self.setPaused(false)
        try? self.rules?.resetSound(rhythm:self.mode==9);self.soundReady=false;self.sound=0;self.emit()
      }
      emit()
    }catch{ruleError(error)}
  }
  func touch(_ phase:String,x:Double,y:Double) {
    queue.async { [weak self] in
      guard let self,self.mode>=0,self.game=="running" else {return}
      let ground=self.worldHeight-max(110,self.controlsHeight)+4
      if self.mode==9 && x>=115 && x<=275 && y>=ground-190 && y<=ground-156 {if phase=="touchUp"{self.hearPattern()};return}
      // Quiz cards: a tap on a drawn A/B/C option row answers it directly - the
      // hands-free speech path stays for players who prefer it, and tapping
      // anywhere else on the card opens the speak/type prompt as before.
      if self.mode>=15 {
        if phase=="touchUp" {
          if (try? self.rules?.quizTap(y:y)) ?? false {self.cancelSpeech();do{try self.updateRound()}catch{self.ruleError(error)}}
          else if y>self.worldHeight*0.42 {self.answerPrompt=true;self.emit(extra:["answerRequested":true])}
        }
        return
      }
      // Flag answers open even while paused, matching Android's listener order.
      if self.mode==14 {if phase=="touchUp" && y>self.worldHeight*0.42 {self.answerPrompt=true;self.emit(extra:["answerRequested":true])};return}
      // Hands-free policy: face, head, sound and speech are the only ways to play.
      // Gameplay touches are never dispatched - no tap, hold or lane fallback.
      return
    }
  }
  private func setPaused(_ value:Bool) {
    let resuming=paused && !value
    paused=value
    if resuming {try? rules?.resetFace();try? rules?.resetSound(rhythm:mode==9);ready=false;soundReady=false;audioEnergy=0;audioSamples=0;audioDuration=0}
    do {try rules?.pause(value);try updateRound()}catch {errorMessage="Could not update game controls: "+error.localizedDescription}
    // The paused overlay is cached, so SoundEvents.observe() would otherwise never see
    // the pause/resume transition - fire it once here for the jingle and music gate.
    self.refreshAudio()
    previousTime=nil
  }
  private func startRound() {
    do {
      if rules == nil { rules = try makeRules() }
      if androidCanvas == nil { androidCanvas = try AndroidCanvas() }
      if androidAudio == nil { androidAudio = try AndroidGameAudio() }
      roundGeneration += 1
      try rules?.start(mode: mode,seed: Int.random(in: 1...1_000_000),stage: stage,coins: coins)
      self.applyInputModes()
      awaitingStart=false;resultHandled=false;try rules?.resetFace();try rules?.resetSound(rhythm:mode==9);ready=false;soundReady=false;faceSamples=0
      setPaused(false); game = "running"; worldTime = 0; accepted = 0; errorMessage = ""
      try updateRound()
    } catch { ruleError(error) }
  }
  /// Android MiniGame gates: faceMode = faceChoice && supportsFace(mode);
  /// microphoneMode = mode==14 ? quizVoice : supportsMicrophone(mode) && soundChoice(mode).
  /// iOS hands-free policy: there is no touch fallback, so every game with a
  /// sound-driven action always runs microphoneMode when the master switch is on.
  private func applyInputModes() {
    guard let rules else { return }
    let supportsFace = [0,1,2,5,6,7,10,13].contains(mode)
    let sound = soundInput && (mode >= 14 || [1,3,4,5,8,9,11,12].contains(mode))
    try? rules.inputModes(face: faceInput && supportsFace, sound: sound)
  }
  /// Mirrors Android SoundInputSettings.enabled: required games always use the mic,
  /// remembered choices win, and voice-primary games (3,4,9,12) default to on.
  private func soundChoice(_ mode: Int) -> Bool {
    if [8,11].contains(mode) { return true }
    if let saved = UserDefaults.standard.object(forKey: "soundChoice_\(mode)") as? Bool { return saved }
    return [3,4,9,12].contains(mode)
  }
  /// Android GameAudio reads "effects"/"music" prefs on every cue; default is on.
  private func effectsPref() -> Bool { UserDefaults.standard.object(forKey: "audioEffects") as? Bool ?? true }
  private func musicPref() -> Bool { UserDefaults.standard.object(forKey: "audioMusic") as? Bool ?? true }
  /// Re-evaluates the current audio gates outside the per-frame render path (pause,
  /// preference toggles), so the pause jingle and music stop/start still fire.
  private func refreshAudio() {
    do { if let audio = try rules?.audio() { androidAudio?.update(cue:audio.0,effects:audio.1&&effectsPref(),musicAllowed:audio.2&&musicPref()); return } }
    catch {}
    androidAudio?.update(cue:nil,effects:false,musicAllowed:false)
  }
  /// Port of RatingPolicy.due: 3+ finished rounds, 7-day cooldown, never after the
  /// review flow was opened or the player opted out.
  private func ratingDue() -> Bool {
    let ratings=UserDefaults.standard
    guard ratings.integer(forKey:"ratingsCompleted")>=3,!ratings.bool(forKey:"ratingsStoreOpened"),!ratings.bool(forKey:"ratingsDisabled") else { return false }
    let last=ratings.double(forKey:"ratingsLastPrompt")
    return last==0 || Date().timeIntervalSince1970*1000-last>=7*24*60*60*1000
  }
  private func soundPrefs() -> [String: Bool] {
    var prefs: [String: Bool] = [:]
    for mode in [1,3,4,5,9,12] { prefs["\(mode)"] = soundChoice(mode) }
    return prefs
  }
  private func bestGames() -> [String: Int] {
    var best: [String: Int] = [:]
    for mode in 0...28 { let value = UserDefaults.standard.integer(forKey: "bestGame\(mode)"); if value > 0 { best["\(mode)"] = value } }
    return best
  }
  private var starsCache: [String: Int] = [:]
  private func stageStars() -> [String: Int] {
    var stars: [String: Int] = [:]
    for m in 0...28 { for s in 1...7 { let v = UserDefaults.standard.integer(forKey: "stars\(m)_\(s)"); if v > 0 { stars["\(m)_\(s)"] = v } } }
    return stars
  }
  private func updateRound() throws {
    guard let rules else { return }
    round = try rules.snapshot()
    coins = (round["coins"] as? NSNumber)?.intValue ?? 0
    target = (round["target"] as? NSNumber)?.intValue ?? 0
    if coins > best { best = coins; UserDefaults.standard.set(best,forKey: "bestGame\(mode)") }
    if round["finished"] as? Bool == true {
      game = round["won"] as? Bool == true ? "complete" : "failed"
      if !resultHandled {
        resultHandled=true
        // Stage stars: keep the best star count (lives left) per cleared stage -
        // the local ranking shown in the celebration popup and Stages sheet.
        if round["won"] as? Bool == true && mode >= 0 {
          let key="stars\(mode)_\(stage)"
          UserDefaults.standard.set(max(UserDefaults.standard.integer(forKey:key),max(1,(round["hearts"] as? NSNumber)?.intValue ?? 0)),forKey:key)
          starsCache = stageStars()
        }
        // Android increments ratings.completed_rounds on every non-stopped finish, then
        // may prompt for a review. Live recording suppresses the prompt like Android's
        // encoder==null check.
        let ratings=UserDefaults.standard;ratings.set(ratings.integer(forKey:"ratingsCompleted")+1,forKey:"ratingsCompleted")
        if writer==nil && ratingDue() { ratingPrompt=true }
      }
    }
  }
  private func ruleError(_ error: Error) {
    setPaused(true); game = "failed"; errorMessage = "Could not run game: " + error.localizedDescription
    NSLog("FaceChaos game error: %@",error.localizedDescription)
  }
  func viewport(width:Double,height:Double,top:Double,bottom:Double) {
    guard width>0,height>0 else { return }
    queue.async { [weak self] in
      guard let self,self.writer==nil,!self.finalizing else { return }
      self.worldHeight=height/width*390;if top>0 {self.safeTop=top/width*390}
      self.controlsHeight=max(self.controlsHeight,(bottom+106)/width*390)
      self.size=CGSize(width:720,height:CGFloat(Int((height/width*720)/2)*2))
    }
  }
  func tutorial(mode:Int,action:Int = -1) async throws -> String {
    try await withCheckedThrowingContinuation { continuation in
      queue.async { [weak self] in
        guard let self else {continuation.resume(throwing:NSError(domain:"FaceChaos",code:1));return}
        do {
          if self.rules==nil {self.rules=try self.makeRules()}
          if self.androidCanvas==nil {self.androidCanvas=try AndroidCanvas()}
          let commands=try self.rules!.tutorial(mode:mode,action:action)
          let format=UIGraphicsImageRendererFormat();format.scale=2
          let image=UIGraphicsImageRenderer(size:CGSize(width:390,height:220),format:format).image { drawing in
            do {try self.androidCanvas!.draw(commands,in:drawing.cgContext)}catch {self.ruleError(error)}
          }
          guard let png=image.pngData() else {throw self.problem("Could not draw Android instructions")}
          continuation.resume(returning:"data:image/png;base64,"+png.base64EncodedString())
        }catch {continuation.resume(throwing:error)}
      }
    }
  }
  func shutdown() {
    queue.async { [weak self] in self?.androidAudio?.stop(); self?.finishRecording(); self?.session.stopRunning(); self?.previousTime = nil }
  }
  func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer, from connection: AVCaptureConnection) {
    if output is AVCaptureAudioDataOutput { recordAudio(sampleBuffer); speech.append(sampleBuffer); measureSound(sampleBuffer); return }
    guard let buffer = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }
    lastBufferW = CVPixelBufferGetWidth(buffer); lastBufferH = CVPixelBufferGetHeight(buffer)
    let now = CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sampleBuffer))
    guard now.isFinite else { return }
    let elapsed = max(0, now - (previousTime ?? now)); previousTime = now
    let dt = min(0.1, elapsed)
    if !paused { activeTime += elapsed }
    frames += 1; capturedTotal += 1
    if now - lastFPS >= 1 { fps = frames; frames = 0; previewFPS = previewFrames; previewFrames = 0; lastFPS = now }
    let raw = CIImage(cvPixelBuffer: buffer)
    // FaceSignals timing (calibration window, dwell, cooldowns) needs a monotonic clock like
    // Android's uptimeMillis; camera PTS can jump on interruption or session restart.
    let monoNow = ProcessInfo.processInfo.systemUptime
    if monoNow - lastAnalysis >= 0.06 && (faceLab || faceInput && [0,1,2,5,6,7,10,13].contains(mode) && (!paused || awaitingStart) && game=="running") {
      lastAnalysis = monoNow
      let began = CACurrentMediaTime()
      analyze(buffer,time:monoNow)
      analysisMS = (CACurrentMediaTime() - began) * 1000
    }
    // Face games freeze fairly on tracking loss. Sound mode does not require a face.
    if mode >= 0 && game == "running" && !paused {
      do {
        guard let rules else { throw problem("Game rules are unavailable") }
        try rules.face(enabled: faceInput && [0,1,2,5,6,7,10,13].contains(mode), ready: face && ready)
        if !listening && !flagTyping && !answerPrompt { try rules.step(dt) }; worldTime += dt
        // snapshot() is a JS round-trip; per-frame copies only feed the RN HUD,
        // so they track the same cadence as emit() instead of camera rate.
        if now - lastRoundSnap >= 0.15 { lastRoundSnap = now; try updateRound() }
      } catch { ruleError(error) }
    }
    autoreleasepool {
      renderedTotal += 1
      let showLook = !comparing && lookMode>0 && lookIntensity>0
      // Recording rides the preview slot: gameImage() is already rendered there, and the
      // composite + encode run on recordQueue — the capture queue keeps only a cheap
      // CGImage render per written frame. At most one record frame is in flight.
      let recordDue = writer != nil && !paused && !recordPending && now - lastRecord >= 0.033
      var cameraPhoto:CGImage?
      if showLook || recordDue {
        if let photo=context.createCGImage(applyLook(raw),from:raw.extent) {cameraPhoto=photo}
        else if errorMessage.isEmpty {errorMessage="Camera effect could not render. Original camera preview remains available."}
      }
      // Overlay generation is the capture queue's heaviest work (JS render + canvas
      // replay + bitmap). Build it only when a free preview slot will consume it;
      // otherwise commands stay ahead of frame work.
      if !previewPending {
        previewPending=true
        let overlay=gameImage()
        let effect=showLook ? cameraPhoto.flatMap{photoImage($0).cgImage} : nil
        let contents=overlay.cgImage
        if recordDue,let cameraPhoto {
          lastRecord=now;recordPending=true
          let seconds=max(0,activeTime-recordingBase)
          recordQueue.async {[weak self] in
            guard let self else {return}
            self.writeFrame(cameraPhoto,overlay,seconds:seconds)
            self.queue.async {self.recordPending=false}
          }
        }
        DispatchQueue.main.async { [weak self] in
          guard let self else {return}
          let attached=self.preview != nil && !(self.preview?.bounds.isEmpty ?? true)
          CATransaction.begin();CATransaction.setDisableActions(true)
          self.lookPreview?.contents=effect
          self.preview?.contents=contents
          if let connection=self.livePreview?.connection {
            if connection.isVideoOrientationSupported {connection.videoOrientation = .portrait}
            if connection.isVideoMirroringSupported {connection.automaticallyAdjustsVideoMirroring=false;connection.isVideoMirrored=true}
          }
          CATransaction.commit()
          self.queue.async {self.previewPending=false;self.previewAttached=attached;if attached {self.previewFrames+=1;self.displayedTotal+=1}}
        }
      }
    }

    // Android MediaRecorder caps a take at 120s; the round keeps playing unrecorded.
    if writer != nil && !paused && activeTime-recordingBase >= 120 { finishRecording() }
    // Full-rate telemetry only matters while a round is live; idle/paused/sheet states
    // get 2 Hz so the RN bridge and sheet scrolling stay responsive.
    let reportInterval = (paused || awaitingStart || game == "idle" || game == "failed" || game == "complete") ? 0.5 : 0.15
    if now - lastReport >= reportInterval { lastReport = now; emit() }
  }
  private func analyze(_ buffer:CVPixelBuffer,time:Double) {
    do {
      if rules==nil {rules=try makeRules()}
      if faceDetector==nil {faceDetector=try AndroidFaceInput()}
      let reading=try faceDetector!.read(buffer,time:time)
      face=(reading["present"] as? Int)==1
      let result=try rules!.faceReading(reading,time:time*1000,sensitivity:sensitivity,reverse:reverseHead,trial:faceLab ? trialSource:-1)
      ready=(result[mode==13 ? "headReady":"ready"] as? Bool) ?? false
      faceSamples=(result["samples"] as? NSNumber)?.intValue ?? 0
      faceStatus=result[mode==13 ? "headStatus":"status"] as? String ?? "Move into view"
      faceBottom=(reading["bottom"] as? NSNumber)?.doubleValue ?? -1
      faceTop=(reading["top"] as? NSNumber)?.doubleValue ?? -1
      faceX=(reading["noseX"] as? NSNumber)?.doubleValue ?? -1
      mouth=(reading["jawOpen"] as? NSNumber)?.doubleValue ?? 0
      width=((reading["mouthSmileLeft"] as? NSNumber)?.doubleValue ?? 0)+((reading["mouthSmileRight"] as? NSNumber)?.doubleValue ?? 0);width/=2
      teeth=(result["teeth"] as? NSNumber)?.doubleValue ?? 0;teethThreshold=(result["threshold"] as? NSNumber)?.doubleValue ?? 0.6
      eyes=min((reading["eyeWideLeft"] as? NSNumber)?.doubleValue ?? 0,(reading["eyeWideRight"] as? NSNumber)?.doubleValue ?? 0)
      let action=(result["action"] as? NSNumber)?.intValue ?? -1
      if action>=0 {faceAction=action;faceEvent+=1;accepted+=1;if mode>=0 {try updateRound()}}
    }catch {face=false;ready=false;faceStatus="Face detector unavailable: "+error.localizedDescription;fail(faceStatus);setPaused(true)}
  }
  private func measureSound(_ sample: CMSampleBuffer) {
    guard let format = CMSampleBufferGetFormatDescription(sample), let description = CMAudioFormatDescriptionGetStreamBasicDescription(format), let block = CMSampleBufferGetDataBuffer(sample) else { return }
    var length = 0, pointer: UnsafeMutablePointer<Int8>?
    guard CMBlockBufferGetDataPointer(block, atOffset: 0, lengthAtOffsetOut: nil, totalLengthOut: &length, dataPointerOut: &pointer) == kCMBlockBufferNoErr, let pointer else { return }
    let asbd = description.pointee
    var energy = 0.0, count = 0
    if asbd.mFormatID == kAudioFormatLinearPCM && asbd.mFormatFlags & kAudioFormatFlagIsFloat != 0 && asbd.mBitsPerChannel == 32 {
      let values = UnsafeRawPointer(pointer).assumingMemoryBound(to: Float.self); count = length / 4
      for i in 0..<count { energy += Double(values[i]) * Double(values[i]) }
    } else if asbd.mFormatID == kAudioFormatLinearPCM && asbd.mBitsPerChannel == 16 {
      let values = UnsafeRawPointer(pointer).assumingMemoryBound(to: Int16.self); count = length / 2
      for i in 0..<count { let value = Double(values[i]) / 32768; energy += value * value }
    }
    guard count > 0 else { return }
    guard !paused || faceLab,let rules else {return}
    let channels=max(1,Int(asbd.mChannelsPerFrame))
    audioEnergy+=energy;audioSamples+=count;audioDuration+=Double(count)/max(1,asbd.mSampleRate*Double(channels))
    guard audioDuration>=0.05,audioSamples>0 else {return}
    let rms=sqrt(audioEnergy/Double(audioSamples));audioEnergy=0;audioSamples=0;audioDuration=0
    do {
      let state=try rules.soundReading(rms)
      sound=(state["strength"] as? NSNumber)?.doubleValue ?? 0
      soundLevel=(state["level"] as? NSNumber)?.doubleValue ?? 0
      soundReady=(state["ready"] as? Bool) ?? false
      let active=(state["active"] as? Bool) ?? false
      if active && !soundActive && soundReady {faceEvent+=1;faceAction=6}
      soundActive=active
    }catch {fail("Sound detector failed: "+error.localizedDescription)}

  }
  /// Camera-only processing, before the game is drawn. MediaPipe always receives raw frames.
  private func applyLook(_ raw: CIImage) -> CIImage {
    guard !comparing, lookMode > 0, lookIntensity > 0 else { return raw }
    let strength = min(1,lookIntensity * (lookMode == 2 ? 1.15 : 1))
    var image = raw
    if lookMode == 2 {
      image = image.applyingFilter("CINoiseReduction",parameters: ["inputNoiseLevel": 0.045*strength,"inputSharpness": 0.35])
    }
    func point(_ x: Double) -> CIVector {
      let lifted = x + 0.65*strength*x*(1-x)
      return CIVector(x: CGFloat(x),y: CGFloat(min(1,max(0,(lifted-0.5)*(1+0.06*strength)+0.5))))
    }
    image = image.applyingFilter("CIToneCurve",parameters: ["inputPoint0":point(0),"inputPoint1":point(0.25),"inputPoint2":point(0.5),"inputPoint3":point(0.75),"inputPoint4":point(1)])
    let warmth = 0.025*lookWarmth*strength
    image = image.applyingFilter("CIColorMatrix",parameters: ["inputBiasVector":CIVector(x: CGFloat(warmth),y: 0,z: CGFloat(-warmth),w: 0)])
    if lookMode == 1 { image = image.applyingFilter("CISharpenLuminance",parameters: ["inputSharpness":0.15*strength]) }
    return image.cropped(to: raw.extent)
  }
  func attachCamera(_ layer:AVCaptureVideoPreviewLayer) {
    layer.session=session;layer.videoGravity = .resizeAspectFill;livePreview=layer
  }
  private func photoImage(_ photo:CGImage)->UIImage {
    let format=UIGraphicsImageRendererFormat();format.scale=1;format.opaque=true
    return UIGraphicsImageRenderer(size:size,format:format).image { drawing in
      UIColor.black.setFill();drawing.fill(CGRect(origin:.zero,size:size))
      let factor=max(size.width/CGFloat(photo.width),size.height/CGFloat(photo.height))
      let fitted=CGSize(width:CGFloat(photo.width)*factor,height:CGFloat(photo.height)*factor)
      UIImage(cgImage:photo).draw(in:CGRect(x:(size.width-fitted.width)/2,y:(size.height-fitted.height)/2,width:fitted.width,height:fitted.height))
    }
  }
  private var overlayCacheKey = ""
  private var overlayCacheImage: UIImage?
  private var resultHandled = false
  private var ratingPrompt = false
  private func gameImage()->UIImage {
    // A paused round renders identically every frame; reuse the last overlay instead of
    // re-running the JS renderer and canvas replay at camera rate while browsing sheets.
    if paused, game != "idle", mode >= 0, rules != nil, androidCanvas != nil {
      let key = "\(roundGeneration)|\(mode)|\(game)|\(stage)|\(coins)|\(best)|\(worldHeight)|\(safeTop)|\(controlsHeight)|\(faceBottom)|\(awaitingStart)|\(size.width)x\(size.height)"
      if overlayCacheKey == key, let cached = overlayCacheImage { return cached }
      let image = drawGameOverlay()
      overlayCacheKey = key; overlayCacheImage = image
      return image
    }
    overlayCacheKey = ""; overlayCacheImage = nil
    return drawGameOverlay()
  }
  private func drawGameOverlay()->UIImage {
    let format=UIGraphicsImageRendererFormat();format.scale=1;format.opaque=false
    return UIGraphicsImageRenderer(size:size,format:format).image { drawing in
      guard game != "idle",let rules,let androidCanvas,mode>=0 else {return}
      do {
        let commands=try rules.render(height:worldHeight,safeTop:safeTop,controls:controlsHeight,faceBottom:face ? faceBottom*worldHeight : -1,faceX:face ? (1-faceX)*390 : -1,faceTop:face ? faceTop*worldHeight : -1,best:best)
        drawing.cgContext.saveGState();defer {drawing.cgContext.restoreGState()}
        drawing.cgContext.scaleBy(x:size.width/390,y:size.width/390)
        try androidCanvas.draw(commands,in:drawing.cgContext)
        let audio=try rules.audio();androidAudio?.update(cue:audio.0,effects:audio.1&&effectsPref(),musicAllowed:audio.2&&musicPref())
      }catch{ruleError(error)}
    }
  }
  private func recordImage(_ photo:CGImage,_ overlay:UIImage)->UIImage {
    let format=UIGraphicsImageRendererFormat();format.scale=1;format.opaque=true
    return UIGraphicsImageRenderer(size:size,format:format).image { drawing in
      UIColor.black.setFill();drawing.fill(CGRect(origin:.zero,size:size))
      let factor=max(size.width/CGFloat(photo.width),size.height/CGFloat(photo.height))
      let fitted=CGSize(width:CGFloat(photo.width)*factor,height:CGFloat(photo.height)*factor)
      UIImage(cgImage:photo).draw(in:CGRect(x:(size.width-fitted.width)/2,y:(size.height-fitted.height)/2,width:fitted.width,height:fitted.height))
      overlay.draw(in:CGRect(origin:.zero,size:size))
    }
  }
  private func label(_ value: String, x: Double, y: Double, size: CGFloat) {
    (value as NSString).draw(at: CGPoint(x: x,y: y), withAttributes: [.font: UIFont.boldSystemFont(ofSize: size), .foregroundColor: UIColor.white])
  }
  private func clips() -> [URL] {
    guard let base = FileManager.default.urls(for: .applicationSupportDirectory,in: .userDomainMask).first else { return [] }
    let folder = base.appendingPathComponent("FeasibilityClips",isDirectory: true)
    let urls = (try? FileManager.default.contentsOfDirectory(at: folder,includingPropertiesForKeys: [.creationDateKey,.fileSizeKey],options: [.skipsHiddenFiles])) ?? []
    return urls.filter { $0.pathExtension == "mp4" && $0 != recordingURL && (!finalizing || $0 == lastClip) }.sorted { $0.lastPathComponent < $1.lastPathComponent }
  }
  private func beginRecording() {
    guard session.isRunning, writer == nil, !finalizing else { return }
    do {
      let folder = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true).appendingPathComponent("FeasibilityClips",isDirectory: true)
      try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
      let url = folder.appendingPathComponent(UUID().uuidString).appendingPathExtension("mp4")
      let asset = try AVAssetWriter(outputURL: url, fileType: .mp4)
      // Android RecordingQuality.bitrate: clamp(width*height*7, 4M, 14M).
      let bitrate = max(4_000_000, min(14_000_000, Int(size.width*size.height*7)))
      let track = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: 720, AVVideoHeightKey: Int(size.height), AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate]])
      track.expectsMediaDataInRealTime = true
      guard asset.canAdd(track) else { throw problem("Video encoder cannot attach output") }
      asset.add(track)
      // Voice track: mic samples are retimed onto a contiguous timeline matching the
      // video's active-time base, so pauses drop audio the same way they drop frames.
      let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC,AVSampleRateKey: 44100,AVNumberOfChannelsKey: 1,AVEncoderBitRateKey: 96000])
      audio.expectsMediaDataInRealTime = true
      if asset.canAdd(audio) { asset.add(audio); audioTrack = audio }
      if !microphone { Task { try? await self.enableSound() } }
      let pixels = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: track, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String: 720,kCVPixelBufferHeightKey as String: Int(size.height),kCVPixelBufferIOSurfacePropertiesKey as String: [:]])
      guard asset.startWriting() else { throw asset.error ?? problem("Encoder could not start") }
      asset.startSession(atSourceTime: .zero)
      writer = asset; input = track; adaptor = pixels; recordingURL = url
      recordingBase = activeTime; lastPTS = .invalid; written = 0; dropped = 0; audioTime = 0; errorMessage = ""
    } catch { fail(error.localizedDescription) }
  }
  private func recordAudio(_ buffer: CMSampleBuffer) {
    guard audioTrack != nil, !paused else { return }
    recordQueue.async { [weak self] in
      guard let self, let track = self.audioTrack, track.isReadyForMoreMediaData else { return }
      let duration = CMSampleBufferGetDuration(buffer)
      let seconds = duration.isValid && duration.seconds.isFinite ? duration.seconds : 0.023
      var timing = CMSampleTimingInfo(duration: CMTime(seconds: seconds, preferredTimescale: 44100), presentationTimeStamp: CMTime(seconds: self.audioTime, preferredTimescale: 44100), decodeTimeStamp: .invalid)
      var copy: CMSampleBuffer?
      guard CMSampleBufferCreateCopyWithNewTiming(allocator: kCFAllocatorDefault, sampleBuffer: buffer, sampleTimingEntryCount: 1, sampleTimingArray: &timing, sampleBufferOut: &copy) == noErr, let copy else { return }
      if track.append(copy) { self.audioTime += seconds }
    }
  }
  /// Runs on recordQueue — never block the capture queue with composite/encode work.
  private func writeFrame(_ photo:CGImage,_ overlay:UIImage,seconds:Double) {
    guard let writer, let input, let adaptor else { return }
    if writer.status == .failed { queue.async { self.finishRecording() }; return }
    guard input.isReadyForMoreMediaData, let pool = adaptor.pixelBufferPool,
          let composed = recordImage(photo,overlay).cgImage else { queue.async { self.dropped += 1 }; return }
    var pixel: CVPixelBuffer?
    // Bounded pool: reject a frame rather than retaining unbounded frames during encoder backpressure.
    let result = CVPixelBufferPoolCreatePixelBufferWithAuxAttributes(kCFAllocatorDefault,pool,[kCVPixelBufferPoolAllocationThresholdKey as String: 6] as CFDictionary,&pixel)
    guard result == kCVReturnSuccess, let pixel else { queue.async { self.dropped += 1 }; return }
    let pts = CMTime(seconds: seconds, preferredTimescale: 600)
    context.render(CIImage(cgImage: composed), to: pixel)
    guard adaptor.append(pixel,withPresentationTime: pts) else { queue.async { self.finishRecording() }; return }
    queue.async { self.lastPTS = pts; self.written += 1 }
  }
  private func finishRecording() {
    guard let asset = writer, let track = input, let url = recordingURL else { return }
    let audio = audioTrack
    writer = nil; input = nil; audioTrack = nil; adaptor = nil; recordingURL = nil; finalizing = true
    if written > 0 && asset.status == .writing { asset.endSession(atSourceTime: CMTimeMaximum(CMTimeAdd(lastPTS,CMTime(value: 1,timescale: 30)),CMTime(seconds: audioTime + 0.05,preferredTimescale: 600))) }
    let completed: () -> Void = { [weak self] in
      guard let self else { return }
      self.queue.async {
        self.finalizing = false
        if asset.status == .completed && self.written > 0 {
          let duration = CMTimeGetSeconds(AVURLAsset(url: url).duration)
          if duration.isFinite && duration > 0 { self.lastClip = url; self.lastDuration = duration; self.emit(extra:["notice":"Clip ready. Open Your videos to review."]) }
          else { try? FileManager.default.removeItem(at: url); self.errorMessage = "Finalized video has no valid duration" }
        } else {
          try? FileManager.default.removeItem(at: url)
          self.errorMessage = asset.error?.localizedDescription ?? "Recording produced no frames"
        }
        self.emit()
      }
    }
    if asset.status == .writing { track.markAsFinished(); audio?.markAsFinished(); asset.finishWriting(completionHandler: completed) }
    else { completed() }
  }
  private func savePhotos() {
    guard let url = lastClip else { return }
    PHPhotoLibrary.requestAuthorization(for: .addOnly) { [weak self] status in
      guard status == .authorized || status == .limited else { self?.queue.async { self?.fail("Photos permission denied") }; return }
      PHPhotoLibrary.shared().performChanges({ PHAssetChangeRequest.creationRequestForAssetFromVideo(atFileURL: url) }) { ok,error in
        self?.queue.async { self?.emit(extra: ["notice": ok ? "Saved a copy to Photos" : (error?.localizedDescription ?? "Photos save failed")]) }
      }
    }
  }
  private func presentReview() {
    guard let url = lastClip else { return }
    DispatchQueue.main.async {
      guard let presenter = Self.presenter() else { return }
      let player = AVPlayerViewController(); player.player = AVPlayer(url: url)
      presenter.present(player,animated: true) { player.player?.play() }
    }
  }
  private func presentShare() {
    guard let url = lastClip else { return }
    DispatchQueue.main.async {
      guard let presenter = Self.presenter() else { return }
      let share = UIActivityViewController(activityItems: [url],applicationActivities: nil)
      share.popoverPresentationController?.sourceView = presenter.view
      share.popoverPresentationController?.sourceRect = CGRect(x: presenter.view.bounds.midX,y: presenter.view.bounds.midY,width: 1,height: 1)
      presenter.present(share,animated: true)
    }
  }
  private static func presenter() -> UIViewController? {
    var view = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.flatMap { $0.windows }.first { $0.isKeyWindow }?.rootViewController
    while let child = view?.presentedViewController { view = child }
    return view
  }
  private func problem(_ text: String) -> NSError { NSError(domain: "FaceChaos",code: 2,userInfo: [NSLocalizedDescriptionKey: text]) }
  private func fail(_ message: String) { errorMessage = message; NSLog("FaceChaos fail: %@",message); emit() }
  private func emit(extra: [String: Any] = [:]) {
    let stamp = CACurrentMediaTime()
    // Expensive payloads (directory scan, per-game defaults) refresh at most once per second;
    // emit() runs per camera frame and must stay cheap on the capture queue.
    if stamp - clipCacheAt >= 1 {
      clipCacheAt = stamp
      clipCache = clips().map { ["name":$0.lastPathComponent,"bytes":((try? $0.resourceValues(forKeys: [.fileSizeKey]))?.fileSize ?? 0)] as [String:Any] }
      prefsCache = soundPrefs(); bestCache = bestGames(); starsCache = stageStars()
      if stamp - lastTelemetry >= 1 { lastTelemetry = stamp; writeTelemetry() }
    }
    // Hands-free policy: with a required control switched off the game freezes on
    // faceBlocked()/micReady - explain why instead of looking dead.
    var banner=errorMessage
    if banner.isEmpty && game=="running" && mode>=0 {
      if [0,1,2,5,6,7,10,13].contains(mode) && !faceInput {banner="Face controls are required for this game - enable them in Game options."}
      else if ([1,3,4,5,8,9,11,12].contains(mode) || mode>=14) && !soundInput {banner="Microphone is required for this game - enable sound controls in Game options."}
    }
    var values: [String: Any] = ["capturedFrames": capturedTotal,"renderedFrames": renderedTotal,"displayedFrames": displayedTotal,"previewAttached": previewAttached,"faceInput": faceInput,"soundInput": soundInput,"reverseHead": reverseHead,"soundPrefs": prefsCache,"bestGames": bestCache,"stageStars": starsCache,"roundGeneration": roundGeneration,"listening": listening,"mode": mode,"target": target,"round": round,"running": session.isRunning,"face": face,"eyes": eyes,"mouth": mouth,"width": width,"teeth": teeth,"sound": sound,"microphone": microphone,"soundReady": soundReady,"fps": previewFPS,"captureFPS": fps,"analysisMS": analysisMS,"awaitingStart": awaitingStart,"faceStatus": faceStatus,"faceSamples":faceSamples,"faceEvent":faceEvent,"faceAction":faceAction,"teethThreshold":teethThreshold,"faceReady": face && ready,"paused": paused,"game": game,"stage": stage,"coins": coins,"best": best,"lookMode": lookMode,"lookIntensity": lookIntensity,"lookWarmth": lookWarmth,"worldTime": worldTime,"accepted": accepted,"recording": writer != nil,"finalizing": finalizing,"recordSeconds": writer == nil ? lastDuration : max(0,activeTime-recordingBase),"written": written,"dropped": dropped,"hasClip": lastClip != nil,"error": banner,"thermal": ProcessInfo.processInfo.thermalState.rawValue,"audioEffects":effectsPref(),"audioMusic":musicPref(),"ratingPrompt":ratingPrompt]
    values["clips"] = clipCache
    values.merge(extra) { _,new in new }
    if stamp - lastStateLog >= 2 {
      lastStateLog = stamp
      NSLog("FaceChaos state mode=%d game=%@ paused=%d awaiting=%d face=%d ready=%d status=%@ sound=%.2f mic=%d err=%@",mode,game,paused ? 1 : 0,awaitingStart ? 1 : 0,face ? 1 : 0,ready ? 1 : 0,faceStatus,sound,microphone ? 1 : 0,errorMessage)
    }
    DispatchQueue.main.async { [weak self] in self?.report?(values) }
  }
  /// Appends one state line per second to telemetry.log in Application Support so device
  /// state can be pulled over USB even when NSLog is not visible in the live syslog stream.
  private func writeTelemetry() {
    guard let base = FileManager.default.urls(for: .applicationSupportDirectory,in: .userDomainMask).first else { return }
    let url = base.appendingPathComponent("telemetry.log")
    let line = String(format: "%.0f mode=%ld game=%@ paused=%ld awaiting=%ld face=%ld ready=%ld status=%@ sound=%.2f mic=%ld run=%ld fps=%.1f cfps=%.1f analysis=%.1f frames=%ld bw=%ld bh=%ld cmd=%@#%ld err=%@\n",CACurrentMediaTime()*1000,mode,game,paused ? 1 : 0,awaitingStart ? 1 : 0,face ? 1 : 0,ready ? 1 : 0,faceStatus,sound,microphone ? 1 : 0,session.isRunning ? 1 : 0,Double(previewFPS),Double(fps),analysisMS,capturedTotal,lastBufferW,lastBufferH,lastCommand,commandCount,errorMessage)
    if let handle = try? FileHandle(forWritingTo: url) {
      handle.seekToEndOfFile(); handle.write(line.data(using: .utf8)!); try? handle.close()
    } else {
      try? line.write(to: url,atomically: true,encoding: .utf8)
    }
    if let size = try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize, size > 262_144,
       let text = try? String(contentsOf: url,encoding: .utf8) {
      let tail = String(text.suffix(131_072))
      try? tail.write(to: url,atomically: true,encoding: .utf8)
    }
  }
}
