import Foundation
import CoreGraphics
import ImageIO
// 用法：bands img            → 打印有内容的行区间
//       bands img y0 y1      → 打印该行带内有内容的列区间
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let w = img.width, h = img.height
var buf = [UInt8](repeating: 0, count: w * h * 4)
let ctx = CGContext(data: &buf, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
func alpha(_ x: Int, _ y: Int) -> UInt8 { buf[(y * w + x) * 4 + 3] }
func ranges(_ occ: [Bool], gap: Int) -> [(Int, Int)] {
  var r: [(Int, Int)] = []; var s = -1; var last = -1000
  for (i, o) in occ.enumerated() where o { if s < 0 { s = i } else if i - last > gap { r.append((s, last)); s = i }; last = i }
  if s >= 0 { r.append((s, last)) }; return r
}
if a.count == 2 {
  var occ = [Bool](repeating: false, count: h)
  for y in 0..<h { for x in 0..<w where alpha(x, y) > 20 { occ[y] = true; break } }
  print("size \(w)x\(h)"); for r in ranges(occ, gap: 4) { print("rows \(r.0)-\(r.1)") }
} else {
  let y0 = Int(a[2])!, y1 = Int(a[3])!; let gap = a.count > 4 ? Int(a[4])! : 6
  var occ = [Bool](repeating: false, count: w)
  for x in 0..<w { for y in y0...y1 where alpha(x, y) > 20 { occ[x] = true; break } }
  for r in ranges(occ, gap: gap) { print("cols \(r.0)-\(r.1)") }
}
