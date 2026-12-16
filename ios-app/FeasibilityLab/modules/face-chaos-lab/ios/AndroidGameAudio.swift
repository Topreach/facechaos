import AVFoundation

/// Plays the original Android WAV assets; cue selection stays in SoundEvents.java.
final class AndroidGameAudio {
  private var players:[String:AVAudioPlayer]=[:]
  private var music:AVAudioPlayer?
  private var guides:[Int:AVAudioPlayer]=[:]
  init() throws {
    let host=Bundle(for:AndroidGameAudio.self)
    guard let url=host.url(forResource:"FaceChaosRules",withExtension:"bundle"),let bundle=Bundle(url:url) else {return}
    for name in ["start","countdown","go","correct","coin","miss","stage","complete","fail","pause","click"] {
      if let url=bundle.url(forResource:"fx_"+name,withExtension:"wav") {let player=try AVAudioPlayer(contentsOf:url);player.volume=0.5;player.prepareToPlay();players[name]=player}
    }
    if let url=bundle.url(forResource:"music_garden",withExtension:"wav") {music=try AVAudioPlayer(contentsOf:url);music?.numberOfLoops = -1;music?.volume=0.2;music?.prepareToPlay()}
    for i in 0..<12 {if let url=bundle.url(forResource:"guide_\(i)",withExtension:"wav"){let player=try AVAudioPlayer(contentsOf:url);player.volume=0.4;guides[i]=player}}
  }
  func update(cue:String?,effects:Bool,musicAllowed:Bool) {
    if effects,let cue,let player=players[cue] {player.currentTime=0;player.play()}
    if musicAllowed {if music?.isPlaying != true {music?.play()}}
    else {music?.pause()}
  }
  func guide(_ animal:Int)->Double {stop();guard let player=guides[animal] else {return 0};player.currentTime=0;player.play();return player.duration}
  func stop() {music?.pause();for player in players.values {player.stop()};for player in guides.values {player.stop()}}
}
