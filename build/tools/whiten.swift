import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
// 用法：whiten in.png out.png  —— 保留透明度轮廓，颜色全部填为白色（用于由彩色 LOGO 生成实心白色版）
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let w = img.width, h = img.height
var buf = [UInt8](repeating: 0, count: w * h * 4)
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let ctx = CGContext(data: &buf, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
for i in stride(from: 0, to: buf.count, by: 4) { let al = UInt8(min(255, Int(buf[i + 3]) * 2)); buf[i] = al; buf[i + 1] = al; buf[i + 2] = al; buf[i + 3] = al }  // 透明度加倍：补实彩色弧形色带间的细缝
let out = ctx.makeImage()!
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, out, nil); CGImageDestinationFinalize(d)
