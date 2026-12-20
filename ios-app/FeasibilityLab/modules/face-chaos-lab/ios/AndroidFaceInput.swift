import AVFoundation
import CoreImage
import MediaPipeTasksVision

/// Same model, landmark indices, blendshape names and lip crop as Android FaceRecognition.
/// Classification itself runs in the unchanged Android FaceSignals/TeethEvidence sources.
final class AndroidFaceInput {
  private let detector:FaceLandmarker
  private let context=CIContext(options:[.cacheIntermediates:false])
  private var scaledBuffer:CVPixelBuffer?
  private var scaledWidth=0,scaledHeight=0
  private var lastStamp=0
  private let inner=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]
  init() throws {
    let host=Bundle(for:AndroidFaceInput.self)
    guard let url=host.url(forResource:"FaceChaosRules",withExtension:"bundle"),let bundle=Bundle(url:url),let model=bundle.path(forResource:"face_landmarker",ofType:"task") else {
      throw NSError(domain:"FaceChaos.Face",code:1,userInfo:[NSLocalizedDescriptionKey:"The Android face model is missing from the app."])
    }
    let options=FaceLandmarkerOptions()
    options.baseOptions.modelAssetPath=model
    options.runningMode = .video;options.numFaces=1
    options.minFaceDetectionConfidence=0.6;options.minFacePresenceConfidence=0.6;options.minTrackingConfidence=0.6
    options.outputFaceBlendshapes=true
    detector=try FaceLandmarker(options:options)
  }
  /// Android FaceRecognition analyzes a downscaled frame: scale=min(480/w,1040/h).
  /// Matching it keeps MediaPipe cost and TeethEvidence pixel thresholds identical.
  private func analysisImage(_ buffer:CVPixelBuffer) throws -> CVPixelBuffer {
    let width=CVPixelBufferGetWidth(buffer),height=CVPixelBufferGetHeight(buffer)
    let scale=min(480.0/Double(width),1040.0/Double(height))
    guard scale<0.95 else {return buffer}
    let targetW=max(2,Int((Double(width)*scale)/2)*2),targetH=max(2,Int((Double(height)*scale)/2)*2)
    if scaledBuffer==nil||scaledWidth != targetW||scaledHeight != targetH {
      var created:CVPixelBuffer?
      let attributes:[String:Any]=[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:targetW,kCVPixelBufferHeightKey as String:targetH,kCVPixelBufferIOSurfacePropertiesKey as String:[String:Any]()]
      guard CVPixelBufferCreate(kCFAllocatorDefault,targetW,targetH,kCVPixelFormatType_32BGRA,attributes as CFDictionary,&created)==kCVReturnSuccess,let buffer=created else {
        throw NSError(domain:"FaceChaos.Face",code:2,userInfo:[NSLocalizedDescriptionKey:"Could not allocate the face analysis frame."])
      }
      scaledBuffer=buffer;scaledWidth=targetW;scaledHeight=targetH
    }
    let image=CIImage(cvPixelBuffer:buffer).transformed(by:CGAffineTransform(scaleX:Double(targetW)/Double(width),y:Double(targetH)/Double(height)))
    context.render(image,to:scaledBuffer!)
    return scaledBuffer!
  }
  func read(_ buffer:CVPixelBuffer,time:Double) throws -> [String:Any] {
    lastStamp=max(lastStamp+1,Int(time*1000))
    let image=try analysisImage(buffer)
    let result=try detector.detect(videoFrame:MPImage(pixelBuffer:image),timestampInMilliseconds:lastStamp)
    guard let points=result.faceLandmarks.first,points.count>454,let shapes=result.faceBlendshapes.first else {return ["present":0]}
    var data:[String:Any]=["present":1,"noseX":points[1].x,"faceWidth":abs(points[454].x-points[234].x),"top":points.map{$0.y}.min() ?? 0,"bottom":points.map{$0.y}.max() ?? 1]
    for category in shapes.categories {if let name=category.categoryName {data[name]=category.score}}
    let width=CVPixelBufferGetWidth(image),height=CVPixelBufferGetHeight(image)
    let xs=inner.map{Double(points[$0].x)*Double(width)},ys=inner.map{Double(points[$0].y)*Double(height)}
    guard xs.allSatisfy({$0.isFinite && $0>=0 && $0<Double(width)}),ys.allSatisfy({$0.isFinite && $0>=0 && $0<Double(height)}),let minX=xs.min(),let minY=ys.min(),let maxX=xs.max(),let maxY=ys.max() else {return data}
    let left=Int(minX),top=Int(minY),right=min(width,Int(ceil(maxX))+1),bottom=min(height,Int(ceil(maxY))+1)
    let cropWidth=right-left,cropHeight=bottom-top
    guard cropWidth>0,cropHeight>0,CVPixelBufferGetPixelFormatType(image)==kCVPixelFormatType_32BGRA else {return data}
    CVPixelBufferLockBaseAddress(image,.readOnly);defer {CVPixelBufferUnlockBaseAddress(image,.readOnly)}
    guard let base=CVPixelBufferGetBaseAddress(image)?.assumingMemoryBound(to:UInt8.self) else {return data}
    let stride=CVPixelBufferGetBytesPerRow(image)
    var pixels=[Int32]();pixels.reserveCapacity(cropWidth*cropHeight)
    for y in top..<bottom {for x in left..<right {
      let i=y*stride+x*4
      let argb=UInt32(0xff000000)|UInt32(base[i+2])<<16|UInt32(base[i+1])<<8|UInt32(base[i])
      pixels.append(Int32(bitPattern:argb))
    }}
    data["pixels"]=pixels;data["xs"]=xs.map{$0-Double(left)};data["ys"]=ys.map{$0-Double(top)}
    data["cropWidth"]=cropWidth;data["cropHeight"]=cropHeight
    return data
  }
}
