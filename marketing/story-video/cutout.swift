// Lifts the main subject out of each photo, the way holding down on one does on an iPhone.
//   swift cutout.swift photos/*.jpg        writes photos/cut/<name>.png with the background gone, cropped to the subject
import Foundation; import Vision; import CoreImage; import ImageIO
let ctx = CIContext()
for path in CommandLine.arguments.dropFirst() {
  let url = URL(fileURLWithPath: path), dir = url.deletingLastPathComponent().appendingPathComponent("cut")
  do {
    guard let img = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { print("can't open", path); continue }
    let h = VNImageRequestHandler(ciImage: img), q = VNGenerateForegroundInstanceMaskRequest(); try h.perform([q])
    guard let r = q.results?.first else { print("no subject found in", path); continue }
    let out = CIImage(cvPixelBuffer: try r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: true))
    let k = min(1, 1600 / max(out.extent.width, out.extent.height)), small = out.transformed(by: .init(scaleX: k, y: k))
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    // A new file with nothing but pixels, so no location or camera details come along.
    let to = dir.appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".png")
    try ctx.writePNGRepresentation(of: small, to: to, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!); print(to.lastPathComponent, Int(small.extent.width), "x", Int(small.extent.height))
  } catch { print("failed on", path, error.localizedDescription) }
}
