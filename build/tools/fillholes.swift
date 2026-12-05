import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
func load(_ p: String) -> (CGContext, Int, Int) {
  let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: p) as CFURL, nil)!
  let im = CGImageSourceCreateImageAtIndex(s, 0, nil)!
  let w = im.width, h = im.height
  let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  c.draw(im, in: CGRect(x: 0, y: 0, width: w, height: h)); return (c, w, h)
}
let a = CommandLine.arguments
let (cc, w, h) = load(a[1]); let (oc, _, _) = load(a[2])
let cp = cc.data!.assumingMemoryBound(to: UInt8.self), op = oc.data!.assumingMemoryBound(to: UInt8.self)
var ext = [Bool](repeating: false, count: w*h); var st = [Int]()
for x in 0..<w { st.append(x); st.append((h-1)*w+x) }; for y in 0..<h { st.append(y*w); st.append(y*w+w-1) }
while let i = st.popLast() { if ext[i] || cp[i*4+3] > 24 { continue }; ext[i] = true; let x = i % w, y = i / w
  if x > 0 { st.append(i-1) }; if x < w-1 { st.append(i+1) }; if y > 0 { st.append(i-w) }; if y < h-1 { st.append(i+w) } }
var n = 0
for i in 0..<(w*h) where !ext[i] && cp[i*4+3] <= 24 { for k in 0..<3 { cp[i*4+k] = op[i*4+k] }; cp[i*4+3] = 255; n += 1 }
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, cc.makeImage()!, nil); CGImageDestinationFinalize(d); print("filled", n)
