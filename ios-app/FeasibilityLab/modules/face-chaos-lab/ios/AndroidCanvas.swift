import UIKit

/// Executes drawing calls emitted by the unchanged Android artwork classes.
/// Only Android graphics primitives are adapted; scene composition remains Java.
final class AndroidCanvas {
  private let bundle: Bundle
  private var images: [Int:UIImage] = [:]
  private var sprites: [String:UIImage] = [:]
  private static let assets = ["animal_atlas","animal_choir_atlas","collection_atlas","emoji_atlas","emoji_extra_atlas","escape_atlas","garden_music_atlas","voice_atlas"]
  init() throws {
    let host=Bundle(for:AndroidCanvas.self)
    guard let url=host.url(forResource:"FaceChaosRules",withExtension:"bundle"),let bundle=Bundle(url:url) else { throw Self.error("Android artwork bundle is missing") }
    self.bundle=bundle
    for (id,name) in Self.assets.enumerated() {
      guard let file=bundle.url(forResource:name,withExtension:"png"),let image=UIImage(contentsOfFile:file.path) else { throw Self.error("Missing Android artwork: "+name) }
      images[id]=image
    }
  }
  private static func error(_ text:String)->NSError { NSError(domain:"FaceChaos.AndroidCanvas",code:1,userInfo:[NSLocalizedDescriptionKey:text]) }
  private func number(_ values:[Any],_ index:Int)->CGFloat { (values[index] as? NSNumber).map{CGFloat($0.doubleValue)} ?? 0 }
  private func color(_ value:Any)->UIColor {
    let bits=UInt32(truncatingIfNeeded:(value as? NSNumber)?.int64Value ?? 0)
    return UIColor(red:CGFloat((bits>>16)&255)/255,green:CGFloat((bits>>8)&255)/255,blue:CGFloat(bits&255)/255,alpha:CGFloat((bits>>24)&255)/255)
  }
  private func alpha(_ paint:[Any])->CGFloat { CGFloat((UInt32(truncatingIfNeeded:(paint[0] as? NSNumber)?.int64Value ?? 0)>>24)&255)/255 }
  private func apply(_ paint:[Any],_ ctx:CGContext) {
    ctx.setAlpha(1)
    ctx.setLineWidth(number(paint,2))
    ctx.setLineCap([CGLineCap.butt,.round,.square][min(2,Int(number(paint,5)))])
    let ink=color(paint[0]);ctx.setFillColor(ink.cgColor);ctx.setStrokeColor(ink.cgColor)
    if number(paint,6)>0 {ctx.setShadow(offset:CGSize(width:number(paint,7),height:number(paint,8)),blur:number(paint,6),color:color(paint[9]).cgColor)}
    else {ctx.setShadow(offset:.zero,blur:0,color:nil)}
  }
  private func draw(_ path:CGPath,_ paint:[Any],_ ctx:CGContext,forceStroke:Bool=false) {
    ctx.saveGState();apply(paint,ctx);ctx.addPath(path)
    let style=Int(number(paint,1))
    if let shader=paint[10] as? [Any],let colors=shader[5] as? [Any] {
      if forceStroke || style==1 {ctx.replacePathWithStrokedPath()}
      ctx.clip();ctx.setAlpha(alpha(paint))
      let locations=(shader[6] as? [NSNumber])?.map{CGFloat($0.doubleValue)}
      let cgColors=colors.map{color($0).cgColor} as CFArray
      if let gradient=CGGradient(colorsSpace:CGColorSpaceCreateDeviceRGB(),colors:cgColors,locations:locations) {
        let start=CGPoint(x:number(shader,1),y:number(shader,2))
        if number(shader,0)==0 {ctx.drawLinearGradient(gradient,start:start,end:CGPoint(x:number(shader,3),y:number(shader,4)),options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])}
        else {ctx.drawRadialGradient(gradient,startCenter:start,startRadius:0,endCenter:start,endRadius:number(shader,3),options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])}
      }
    } else {ctx.drawPath(using:forceStroke || style==1 ? .stroke:style==2 ? .fillStroke:.fill)}
    ctx.restoreGState()
  }
  func draw(_ commands:[[Any]],in ctx:CGContext) throws {
    var depth=0
    for cmd in commands {
      guard let op=(cmd.first as? NSNumber)?.intValue else {throw Self.error("Invalid Android drawing command")}
      switch op {
      case 0:ctx.saveGState();depth+=1
      case 1:guard depth>0 else {throw Self.error("Unbalanced Android drawing state")};ctx.restoreGState();depth-=1
      case 2:ctx.translateBy(x:number(cmd,1),y:number(cmd,2))
      case 3:ctx.scaleBy(x:number(cmd,1),y:number(cmd,2))
      case 4:
        let x=number(cmd,2),y=number(cmd,3)
        ctx.translateBy(x:x,y:y);ctx.rotate(by:number(cmd,1)*CGFloat.pi/180);ctx.translateBy(x:-x,y:-y)
      case 5:ctx.clip(to:CGRect(x:number(cmd,1),y:number(cmd,2),width:number(cmd,3)-number(cmd,1),height:number(cmd,4)-number(cmd,2)))
      case 6:ctx.saveGState();ctx.setFillColor(color(cmd[1]).cgColor);ctx.fill(ctx.boundingBoxOfClipPath);ctx.restoreGState()
      case 7,8,9,10:
        guard let paint=cmd[7] as? [Any] else {throw Self.error("Missing Android paint")}
        let rect=CGRect(x:number(cmd,1),y:number(cmd,2),width:number(cmd,3)-number(cmd,1),height:number(cmd,4)-number(cmd,2))
        let path:CGPath
        if op==8 {path=CGPath(roundedRect:rect,cornerWidth:number(cmd,5),cornerHeight:number(cmd,6),transform:nil)}
        else if op==9 {path=CGPath(ellipseIn:rect,transform:nil)}
        else if op==10 {let line=CGMutablePath();line.move(to:rect.origin);line.addLine(to:CGPoint(x:number(cmd,3),y:number(cmd,4)));path=line}
        else {path=CGPath(rect:rect,transform:nil)}
        draw(path,paint,ctx,forceStroke:op==10)
      case 11:
        guard let segments=cmd[1] as? [[Any]],let paint=cmd[2] as? [Any] else {throw Self.error("Invalid Android vector path")}
        let path=CGMutablePath()
        for segment in segments {
          switch Int(number(segment,0)) {
          case 0:path.move(to:CGPoint(x:number(segment,1),y:number(segment,2)))
          case 1:path.addLine(to:CGPoint(x:number(segment,1),y:number(segment,2)))
          case 2:path.addQuadCurve(to:CGPoint(x:number(segment,3),y:number(segment,4)),control:CGPoint(x:number(segment,1),y:number(segment,2)))
          case 3:path.addCurve(to:CGPoint(x:number(segment,5),y:number(segment,6)),control1:CGPoint(x:number(segment,1),y:number(segment,2)),control2:CGPoint(x:number(segment,3),y:number(segment,4)))
          case 4:path.closeSubpath()
          default:throw Self.error("Unsupported Android vector segment")
          }
        }
        draw(path,paint,ctx)
      case 12:
        guard let text=cmd[1] as? String,let paint=cmd[4] as? [Any] else {throw Self.error("Invalid Android text")}
        ctx.saveGState();apply(paint,ctx)
        let font=UIFont.systemFont(ofSize:number(paint,3),weight:.medium)
        let attributes:[NSAttributedString.Key:Any]=[.font:font,.foregroundColor:color(paint[0])]
        let width=(text as NSString).size(withAttributes:attributes).width
        let align=Int(number(paint,4)),offset:CGFloat=align==1 ? width/2:align==2 ? width:0
        (text as NSString).draw(at:CGPoint(x:number(cmd,2)-offset,y:number(cmd,3)-font.ascender),withAttributes:attributes)
        ctx.restoreGState()
      case 13:
        let id=Int(number(cmd,1)),key="\(id):\(number(cmd,2)):\(number(cmd,3)):\(number(cmd,4)):\(number(cmd,5))"
        if sprites[key]==nil {
          guard let image=images[id]?.cgImage,let crop=image.cropping(to:CGRect(x:number(cmd,2),y:number(cmd,3),width:number(cmd,4)-number(cmd,2),height:number(cmd,5)-number(cmd,3))) else {throw Self.error("Invalid Android sprite crop")}
          sprites[key]=UIImage(cgImage:crop)
        }
        guard let paint=cmd[10] as? [Any] else {throw Self.error("Missing Android bitmap paint")}
        ctx.saveGState();apply(paint,ctx)
        sprites[key]?.draw(in:CGRect(x:number(cmd,6),y:number(cmd,7),width:number(cmd,8)-number(cmd,6),height:number(cmd,9)-number(cmd,7)),blendMode:.normal,alpha:alpha(paint))
        ctx.restoreGState()
      default:throw Self.error("Unsupported Android drawing primitive \(op)")
      }
    }
    guard depth==0 else {throw Self.error("Android drawing state was not restored")}
  }
}
