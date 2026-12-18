import ExpoModulesCore
import UIKit
import AVFoundation
import StoreKit

public final class FaceChaosLabModule: Module {
  public func definition() -> ModuleDefinition {
    Name("FaceChaosLab")
    Events("onStatus")
    OnCreate {
      LabEngine.shared.report = { [weak self] values in self?.sendEvent("onStatus", values) }
    }
    OnDestroy { LabEngine.shared.shutdown() }
    AsyncFunction("start") { () async throws -> Bool in
      try await LabEngine.shared.authorizeAndStart()
      return true
    }
    AsyncFunction("tutorial") { (mode: Int, action: Int) async throws -> String in try await LabEngine.shared.tutorial(mode:mode,action:action) }
    AsyncFunction("listen") { () async throws in try await LabEngine.shared.listen() }
    AsyncFunction("language") { () -> String in UserDefaults.standard.string(forKey: "appLanguage") ?? "" }
    AsyncFunction("rate") { () in
      DispatchQueue.main.async {
        guard let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene else { return }
        SKStoreReviewController.requestReview(in: scene)
      }
    }
    AsyncFunction("enableSound") { () async throws in try await LabEngine.shared.enableSound() }
    AsyncFunction("command") { (action: String, amount: Double) in
      LabEngine.shared.command(action, amount: amount)
    }
    View(LabCameraView.self) {}
  }
}

final class LabCameraView: ExpoView {
  private let live = AVCaptureVideoPreviewLayer()
  private let look = CALayer()
  private let image = CALayer()
  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    image.contentsGravity = .resizeAspectFill
    image.backgroundColor = UIColor.clear.cgColor
    look.contentsGravity = .resizeAspectFill
    layer.addSublayer(live);layer.addSublayer(look);layer.addSublayer(image)
    LabEngine.shared.attachCamera(live)
    LabEngine.shared.lookPreview = look
    LabEngine.shared.preview = image
  }
  private func send(_ phase:String,_ touches:Set<UITouch>) {
    guard let touch=touches.first,bounds.width>0 else {return}
    let point=touch.location(in:self);LabEngine.shared.touch(phase,x:Double(point.x/bounds.width*390),y:Double(point.y/bounds.width*390))
  }
  override func touchesBegan(_ touches:Set<UITouch>,with event:UIEvent?){send("touchDown",touches)}
  override func touchesMoved(_ touches:Set<UITouch>,with event:UIEvent?){send("touchMove",touches)}
  override func touchesEnded(_ touches:Set<UITouch>,with event:UIEvent?){send("touchUp",touches)}
  override func touchesCancelled(_ touches:Set<UITouch>,with event:UIEvent?){send("cancelTouch",touches)}
  override func layoutSubviews() { super.layoutSubviews(); live.frame = bounds;look.frame = bounds;image.frame = bounds; LabEngine.shared.viewport(width:Double(bounds.width),height:Double(bounds.height),top:Double(safeAreaInsets.top),bottom:Double(safeAreaInsets.bottom)) }
}
