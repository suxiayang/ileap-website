import Foundation
import Vision
import CoreImage
import AppKit
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1]), out = URL(fileURLWithPath: a[2])
guard let ci = CIImage(contentsOf: url) else { print("load fail"); exit(1) }
let req = VNGenerateForegroundInstanceMaskRequest()
let h = VNImageRequestHandler(ciImage: ci)
do {
  try h.perform([req])
  guard let r = req.results?.first else { print("no subject"); exit(2) }
  let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: false)
  let o = CIImage(cvPixelBuffer: buf)
  let ctx = CIContext()
  let cs = CGColorSpace(name: CGColorSpace.sRGB)!
  try ctx.writePNGRepresentation(of: o, to: out, format: .RGBA8, colorSpace: cs)
  print("ok instances=\(r.allInstances.count)")
} catch { print("err \(error)"); exit(3) }
