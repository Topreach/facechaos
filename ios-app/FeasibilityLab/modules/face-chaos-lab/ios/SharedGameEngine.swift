import Foundation
import JavaScriptCore
import UIKit

/// Runs the bundled, compiled Android rules on the capture queue. Never downloads code.
/// The caller owns rendering and must keep every call on that same serial queue.
final class SharedGameEngine {
  private let context: JSContext
  private let api: JSValue
  private(set) var owner = 0

  init() throws {
    guard let context = JSContext() else { throw Self.error("Cannot create game runtime") }
    self.context = context
    let measure: @convention(block) (String,Double)->Double = { text,size in
      Double((text as NSString).size(withAttributes:[.font:UIFont.systemFont(ofSize:CGFloat(size),weight:.medium)]).width)
    }
    context.setObject(measure,forKeyedSubscript:"__fcMeasureText" as NSString)
    let bundle = Bundle(for: SharedGameEngine.self)
    let resource = bundle.url(forResource: "FaceChaosRules", withExtension: "bundle")
    let resources = resource.flatMap { Bundle(url: $0) } ?? bundle
    guard let url = resources.url(forResource: "face-chaos-rules",withExtension: "js") else {
      throw Self.error("Bundled game rules are missing; rebuild SharedRules first")
    }
    context.evaluateScript("var exports = {}; var module = {exports: exports};")
    context.evaluateScript(try String(contentsOf: url,encoding: .utf8),withSourceURL: url)
    guard context.exception == nil, let api = context.evaluateScript("module.exports"), !api.isUndefined else {
      throw Self.error("Game runtime did not load")
    }
    self.api = api
  }
  @discardableResult private func call(_ name: String,_ arguments: [Any]) throws -> JSValue? {
    context.exception = nil
    let result = api.forProperty(name)?.call(withArguments: arguments)
    if let exception = context.exception { throw Self.error(exception.toString() ?? "Game runtime error") }
    return result
  }
  func start(mode: Int,seed: Int,stage: Int,coins: Int) throws {
    owner = Int(try call("create",[mode,seed,stage,coins])?.toInt32() ?? 0)
    guard owner > 0 else { throw Self.error("Game round could not start") }
  }
  func step(_ seconds: Double) throws { try call("step",[owner,seconds]) }
  func action(_ action: Int) throws { try call("action",[owner,action]) }
  func jump(_ power: Double) throws { try call("jump",[owner,power]) }
  func pause(_ paused: Bool) throws { try call("pause",[owner,paused]) }
  func sound(_ level: Double,ready: Bool) throws { try call("sound",[owner,level,ready]) }
  func face(enabled: Bool,ready: Bool) throws { try call("face",[owner,enabled,ready]) }
  func tracking(present:Bool,ready:Bool) throws {try call("tracking",[owner,present,ready])}
  func language(_ code:String) throws {try call("language",[code])}
  func resetFace() throws {try call("resetFace",[])}
  func resetSound(rhythm:Bool) throws {try call("resetSound",[rhythm])}
  private func dictionary(_ name:String,_ arguments:[Any]) throws -> [String:Any] {
    guard let text=try call(name,arguments)?.toString(),let data=text.data(using:.utf8),let result=try JSONSerialization.jsonObject(with:data) as? [String:Any] else {throw Self.error("Invalid Android input state")}
    return result
  }
  func faceReading(_ data:[String:Any],time:Double,sensitivity:Double,reverse:Bool,trial:Int) throws -> [String:Any] {try dictionary("acceptFace",[data,time,sensitivity,reverse,trial])}
  func soundReading(_ rms:Double) throws -> [String:Any] {try dictionary("acceptRms",[rms])}
  func stopRound() throws {try call("stopRound",[owner])}
  func lane(_ lane: Int) throws { try call("lane",[owner,lane]) }
  func inputModes(face:Bool,sound:Bool) throws {try call("inputModes",[owner,face,sound])}
  func touch(_ phase:String) throws {try call(phase,[owner])}
  func touchLane(_ fraction:Double) throws {try call("touchLane",[owner,fraction])}
  func memoryTouch(x:Double,y:Double,ground:Double) throws {try call("memoryTouch",[owner,x,y,ground])}
  func guide() throws -> Int {Int(try call("guide",[owner])?.toInt32() ?? -1)}
  func endGuide() throws {try call("endGuide",[owner])}
  func answer(_ name: String) throws { try call("answer",[owner,name]) }
  func listening(_ value: Bool) throws { try call("listening",[owner,value]) }
  func quizTap(y: Double) throws -> Bool { (try call("quizTap",[owner,y])?.toBool()) ?? false }
  func snapshot() throws -> [String:Any] {
    guard let text = try call("snapshot",[])?.toString(), let data = text.data(using: .utf8),
          let result = try JSONSerialization.jsonObject(with: data) as? [String:Any] else {
      throw Self.error("Invalid game state")
    }
    return result
  }
  func render(height:Double,safeTop:Double,controls:Double,faceBottom:Double,faceX:Double,faceTop:Double,best:Int) throws -> [[Any]] {
    guard let text=try call("render",[height,safeTop,controls,faceBottom,faceX,faceTop,best])?.toString(),let data=text.data(using:.utf8),let commands=try JSONSerialization.jsonObject(with:data) as? [[Any]] else {throw Self.error("Invalid Android drawing output")}
    return commands
  }
  func tutorial(mode:Int,stage:Int=1,action:Int = -1) throws -> [[Any]] {
    guard let text=try call("tutorial",[mode,stage,action])?.toString(),let data=text.data(using:.utf8),let commands=try JSONSerialization.jsonObject(with:data) as? [[Any]] else {throw Self.error("Invalid Android tutorial output")}
    return commands
  }
  func audio() throws -> (String?,Bool,Bool) {
    let cue=try call("soundEvent",[])?.toString()
    return (cue=="null" || cue=="" ? nil:cue,try call("effectsAllowed",[])?.toBool() ?? false,try call("musicAllowed",[])?.toBool() ?? false)
  }
  private static func error(_ message: String) -> NSError {
    NSError(domain: "FaceChaos.GameRules",code: 1,userInfo: [NSLocalizedDescriptionKey:message])
  }
}
