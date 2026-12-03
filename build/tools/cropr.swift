import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
// 用法：cropr in.png x y w h out.png   （保留透明通道）
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let r = CGRect(x: Int(a[2])!, y: Int(a[3])!, width: Int(a[4])!, height: Int(a[5])!)
let c = img.cropping(to: r)!
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[6]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, c, nil); CGImageDestinationFinalize(d)
