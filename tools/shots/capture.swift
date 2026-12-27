// Capture PNG d'une page rendue par WebKit (captures App Store, visuels réseaux sociaux).
// La fenêtre est quasi transparente : WebKit ne dessine pas une fenêtre hors écran.
// usage : swift tools/shots/capture.swift <url> <fichier.png> [js à exécuter avant la capture]
import AppKit
import WebKit

let args = CommandLine.arguments
let url = URL(string: args[1])!, out = args[2], js = args.count > 3 ? args[3] : ""
let env = ProcessInfo.processInfo.environment
// Taille en points et échelle : 440 × 956 × 3 = capture App Store 6,9". SHOT_W / SHOT_H / SHOT_SCALE pour les autres formats.
let W = CGFloat(Double(env["SHOT_W"] ?? "") ?? 440), H = CGFloat(Double(env["SHOT_H"] ?? "") ?? 956), SCALE = CGFloat(Double(env["SHOT_SCALE"] ?? "") ?? 3)

class Shot: NSObject, WKNavigationDelegate {
  let web: WKWebView; let win: NSWindow
  override init() {
    let cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = .nonPersistent()
    web = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: cfg)
    web.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
    win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: W, height: H), styleMask: [.borderless], backing: .buffered, defer: false)
    super.init()
    win.contentView = web; win.alphaValue = 0.01; win.level = .floating; win.orderFrontRegardless()
    web.navigationDelegate = self
    web.load(URLRequest(url: url))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
      // callAsyncJavaScript attend la fin du script ; evaluateJavaScript rendait la main tout de suite.
      w.callAsyncJavaScript("const s=ms=>new Promise(r=>setTimeout(r,ms));\(js);await s(1200);return 1", arguments: [:], in: nil, in: .page) { r in
        if case .failure(let e) = r { print("script :", e) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.2) { self.snap() }
      }
    }
  }
  func snap() {
    let c = WKSnapshotConfiguration(); c.snapshotWidth = NSNumber(value: Double(W * SCALE / (NSScreen.main?.backingScaleFactor ?? 2)))
    web.takeSnapshot(with: c) { img, err in
      guard let img = img else { print("échec", err ?? ""); exit(1) }
      var r = NSRect(x: 0, y: 0, width: W, height: H)
      let cg = img.cgImage(forProposedRect: &r, context: nil, hints: nil)!
      let pw = Int(W * SCALE), ph = Int(H * SCALE)
      let ctx = CGContext(data: nil, width: pw, height: ph, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
      ctx.interpolationQuality = .high
      ctx.draw(cg, in: CGRect(x: 0, y: 0, width: pw, height: ph))
      let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
      try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out))
      print("ok", out); exit(0)
    }
  }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let shot = Shot()
app.run()
