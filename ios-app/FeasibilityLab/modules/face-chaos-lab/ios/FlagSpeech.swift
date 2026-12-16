import Speech
import CoreMedia

/// Opt-in country-name recognition. Audio stays on-device; no server fallback.
final class FlagSpeech {
  private var request: SFSpeechAudioBufferRecognitionRequest?
  private var task: SFSpeechRecognitionTask?
  private var generation = 0
  private var transcript = ""
  static func authorize() async -> Bool {
    await withCheckedContinuation { continuation in
      SFSpeechRecognizer.requestAuthorization { continuation.resume(returning: $0 == .authorized) }
    }
  }
  func start(queue: DispatchQueue,completion: @escaping (String,String) -> Void) throws {
    cancel()
    guard let recognizer=SFSpeechRecognizer(locale: Locale(identifier:"en-US")), recognizer.isAvailable, recognizer.supportsOnDeviceRecognition else {
      throw NSError(domain:"FaceChaos.Speech",code:1,userInfo:[NSLocalizedDescriptionKey:"On-device English speech is unavailable. Use Type answer, or download English speech support in iPhone settings."])
    }
    let request=SFSpeechAudioBufferRecognitionRequest()
    request.requiresOnDeviceRecognition=true; request.shouldReportPartialResults=true
    self.request=request;let owner=generation
    task=recognizer.recognitionTask(with:request) { [weak self] result,error in
      queue.async {
        guard let self,self.generation==owner else { return }
        if let result { self.transcript=result.bestTranscription.formattedString }
        if result?.isFinal==true || error != nil {
          let words=self.transcript;self.cancel()
          completion(words,words.isEmpty ? error?.localizedDescription ?? "No country heard. Try again.":"")
        }
      }
    }
    queue.asyncAfter(deadline:.now()+13) { [weak self] in
      guard let self,self.generation==owner else { return }
      let words=self.transcript;self.cancel();completion(words,words.isEmpty ? "No country heard. Try again.":"")
    }
  }
  func append(_ sample: CMSampleBuffer) { request?.appendAudioSampleBuffer(sample) }
  func cancel() { generation+=1;request?.endAudio();task?.cancel();request=nil;task=nil;transcript="" }
}
