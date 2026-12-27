// Rend un reel (1080 × 1920, H.264, 30 i/s) image par image depuis store/social/reels.html (window.seek).
// usage : reel <url> <sortie.mp4>
import AppKit
import AVFoundation
import WebKit

let a = CommandLine.arguments, out = URL(fileURLWithPath: a[2])
let W = 1080, H = 1920, FPS: Int32 = 30

class Reel: NSObject, WKNavigationDelegate {
  let web: WKWebView, win: NSWindow, writer: AVAssetWriter, input: AVAssetWriterInput, ad: AVAssetWriterInputPixelBufferAdaptor
  var n = 0, total = 0
  override init() {
    let r = NSRect(x: 0, y: 0, width: 360, height: 640), cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = .nonPersistent()
    web = WKWebView(frame: r, configuration: cfg)
    win = NSWindow(contentRect: r, styleMask: [.borderless], backing: .buffered, defer: false)
    try? FileManager.default.removeItem(at: out)
    writer = try! AVAssetWriter(outputURL: out, fileType: .mp4)
    input = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
      AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 10_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel]])
    ad = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
      kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
    super.init()
    writer.add(input); win.contentView = web; win.alphaValue = 0.01; win.level = .floating; win.orderFrontRegardless()
    web.navigationDelegate = self; web.load(URLRequest(url: URL(string: a[1])!))
  }
  func webView(_ w: WKWebView, didFinish _: WKNavigation!) { wait() }
  func wait() {
    web.evaluateJavaScript("window.ready?window.total:0") { v, _ in
      guard let t = v as? Double, t > 0 else { DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { self.wait() }; return }
      self.total = Int((t * Double(FPS)).rounded()); self.writer.startWriting(); self.writer.startSession(atSourceTime: .zero); self.next()
    }
  }
  func next() {
    if n == total { input.markAsFinished(); writer.finishWriting { print("ok", out.lastPathComponent, Double(self.total) / Double(FPS), "s"); exit(0) }; return }
    web.evaluateJavaScript("window.seek(\((Double(n) + 0.01) / Double(FPS)));1") { _, e in
      if let e = e { print("js", e); exit(1) }
      let c = WKSnapshotConfiguration(); c.snapshotWidth = NSNumber(value: Double(W) / Double(NSScreen.main?.backingScaleFactor ?? 2))
      self.web.takeSnapshot(with: c) { img, _ in
        var r = NSRect(x: 0, y: 0, width: 360, height: 640)
        guard let cg = img?.cgImage(forProposedRect: &r, context: nil, hints: nil) else { print("image manquante", self.n); exit(1) }
        while !self.input.isReadyForMoreMediaData { usleep(2000) }
        var pb: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, self.ad.pixelBufferPool!, &pb)
        CVPixelBufferLockBaseAddress(pb!, [])
        let x = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: W, height: H, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: CGColorSpace(name: CGColorSpace.sRGB)!,
          bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
        x.interpolationQuality = .high; x.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
        CVPixelBufferUnlockBaseAddress(pb!, [])
        self.ad.append(pb!, withPresentationTime: CMTime(value: Int64(self.n), timescale: FPS)); self.n += 1; self.next()
      }
    }
  }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let reel = Reel()
DispatchQueue.main.asyncAfter(deadline: .now() + 300) { print("délai dépassé"); exit(2) }
app.run()
