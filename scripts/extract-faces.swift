// Extract face crops from a folder of photos using Apple's Vision framework (macOS only).
//
// Usage:
//   swiftc -O scripts/extract-faces.swift -o /tmp/extract-faces
//   /tmp/extract-faces "<photos folder>" "<output folder>" [maxPerPhoto=3] [size=192] [minFacePx=90]
//
// Writes <output>/face_XXXX.jpg plus <output>/manifest.json (source, quality, size).

import AppKit
import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

let args = CommandLine.arguments
guard args.count >= 3 else {
    print("usage: extract-faces <input dir> <output dir> [maxPerPhoto] [size]")
    exit(1)
}
let inputDir = URL(fileURLWithPath: args[1])
let outputDir = URL(fileURLWithPath: args[2])
let maxPerPhoto = args.count > 3 ? Int(args[3]) ?? 3 : 3
let outSize = args.count > 4 ? Int(args[4]) ?? 192 : 192
let minFacePx = args.count > 5 ? CGFloat(Int(args[5]) ?? 90) : 90
let exts: Set<String> = ["jpg", "jpeg", "png", "heic", "webp"]

try FileManager.default.createDirectory(at: outputDir, withIntermediateDirectories: true)

struct Entry: Codable {
    let file: String
    let source: String
    let quality: Float
    let facePx: Int
}

func loadOriented(_ url: URL, maxPixel: Int = 2000) -> CGImage? {
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
    let opts: [CFString: Any] = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: maxPixel,
    ]
    return CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary)
}

func writeJPEG(_ image: CGImage, to url: URL) -> Bool {
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { return false }
    CGImageDestinationAddImage(dest, image, [kCGImageDestinationLossyCompressionQuality: 0.85] as CFDictionary)
    return CGImageDestinationFinalize(dest)
}

let files = (try FileManager.default.contentsOfDirectory(at: inputDir, includingPropertiesForKeys: nil))
    .filter { exts.contains($0.pathExtension.lowercased()) }
    .sorted { $0.lastPathComponent < $1.lastPathComponent }

var manifest: [Entry] = []
var counter = 0

for url in files {
    autoreleasepool {
        guard let img = loadOriented(url) else { return }
        let W = CGFloat(img.width), H = CGFloat(img.height)
        let rects = VNDetectFaceRectanglesRequest()
        let quality = VNDetectFaceCaptureQualityRequest()
        let handler = VNImageRequestHandler(cgImage: img, options: [:])
        do { try handler.perform([rects]) } catch { return }
        guard let faces = rects.results, !faces.isEmpty else { return }
        quality.inputFaceObservations = faces
        try? handler.perform([quality])
        let scored = (quality.results ?? faces)
            .map { ($0, $0.faceCaptureQuality ?? 0) }
            .filter { $0.0.boundingBox.width * W >= minFacePx }
            .sorted { $0.1 > $1.1 }
            .prefix(maxPerPhoto)

        for (face, q) in scored {
            let bb = face.boundingBox
            let fw = bb.width * W, fh = bb.height * H
            let side = max(fw, fh) * 1.7
            let cx = bb.midX * W
            let cy = (1 - bb.midY) * H - fh * 0.12  // shift up a bit to keep hair
            var crop = CGRect(x: cx - side / 2, y: cy - side / 2, width: side, height: side)
            crop = crop.intersection(CGRect(x: 0, y: 0, width: W, height: H))
            guard let cut = img.cropping(to: crop.integral) else { continue }
            guard let ctx = CGContext(data: nil, width: outSize, height: outSize, bitsPerComponent: 8,
                                      bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                                      bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { continue }
            ctx.interpolationQuality = .high
            ctx.draw(cut, in: CGRect(x: 0, y: 0, width: outSize, height: outSize))
            guard let out = ctx.makeImage() else { continue }
            counter += 1
            let name = String(format: "face_%04d.jpg", counter)
            if writeJPEG(out, to: outputDir.appendingPathComponent(name)) {
                manifest.append(Entry(file: name, source: url.lastPathComponent, quality: q, facePx: Int(fw)))
            }
        }
    }
}

let enc = JSONEncoder()
enc.outputFormatting = [.prettyPrinted, .sortedKeys]
try enc.encode(manifest).write(to: outputDir.appendingPathComponent("manifest.json"))
print("photos: \(files.count), faces: \(manifest.count)")
