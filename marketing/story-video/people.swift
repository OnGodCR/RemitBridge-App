import Vision; import CoreImage; import AppKit
// one cut-out per person: people.swift in.jpg outprefix
let a = CommandLine.arguments, img = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!, h = VNImageRequestHandler(ciImage: img), ctx = CIContext()
func save(_ b: CVPixelBuffer, _ n: String) { let c = CIImage(cvPixelBuffer: b); try! ctx.writePNGRepresentation(of: c, to: URL(fileURLWithPath: n), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!) }
let r = VNGeneratePersonInstanceMaskRequest(), f = VNGenerateForegroundInstanceMaskRequest(); try! h.perform([r, f])
if let o = r.results?.first { print("people", o.allInstances.count); for i in o.allInstances { save(try! o.generateMaskedImage(ofInstances: IndexSet(integer: i), from: h, croppedToInstancesExtent: false), "\(a[2])_p\(i).png") } }
if let o = f.results?.first { print("foreground", o.allInstances.count); save(try! o.generateMaskedImage(ofInstances: o.allInstances, from: h, croppedToInstancesExtent: false), "\(a[2])_all.png") }
