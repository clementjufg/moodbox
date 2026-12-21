// Rendu PNG par lots : une seule WKWebView pour des centaines de visuels.
// Entrée (stdin), une ligne par visuel : <url> <fichier.png> <largeur> <hauteur> <échelle>
// usage : swiftc -O tools/social/batch.swift -o /tmp/moodbox-batch && /tmp/moodbox-batch < liste.txt
import AppKit
import WebKit

struct Job { let url: URL; let out: String; let w: CGFloat; let h: CGFloat; let scale: CGFloat }
var lines: [String] = []
while let l = readLine() { if !l.trimmingCharacters(in: .whitespaces).isEmpty { lines.append(l) } }
let queue: [Job] = lines.compactMap { l in
  let p = l.split(separator: " ").map(String.init)
  guard p.count >= 5, let u = URL(string: p[0]) else { return nil }
  return Job(url: u, out: p[1], w: CGFloat(Double(p[2])!), h: CGFloat(Double(p[3])!), scale: CGFloat(Double(p[4])!))
}

class Batch: NSObject, WKNavigationDelegate {
  let web: WKWebView; let win: NSWindow; var i = 0
  override init() {
    let cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = .nonPersistent()
    web = WKWebView(frame: NSRect(x: 0, y: 0, width: 360, height: 450), configuration: cfg)
    win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 360, height: 450), styleMask: [.borderless], backing: .buffered, defer: false)
    super.init()
    win.contentView = web; win.alphaValue = 0.01; win.level = .floating; win.orderFrontRegardless()
    web.navigationDelegate = self
    next()
  }
  func next() {
    guard i < queue.count else { print("terminé", queue.count); exit(0) }
    let j = queue[i]
    win.setContentSize(NSSize(width: j.w, height: j.h)); web.frame = NSRect(x: 0, y: 0, width: j.w, height: j.h)
    web.load(URLRequest(url: j.url))
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    // Attend les polices et les images, puis un temps de pose.
    w.evaluateJavaScript("(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));await new Promise(r=>setTimeout(r,250));return 1})()") { _, _ in
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { self.snap() }
    }
  }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("échec", queue[i].out, e); i += 1; next() }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { print("échec", queue[i].out, e); i += 1; next() }
  func snap() {
    let j = queue[i]
    let c = WKSnapshotConfiguration(); c.snapshotWidth = NSNumber(value: Double(j.w * j.scale / (NSScreen.main?.backingScaleFactor ?? 2)))
    web.takeSnapshot(with: c) { img, err in
      if let img = img {
        var r = NSRect(x: 0, y: 0, width: j.w, height: j.h)
        let cg = img.cgImage(forProposedRect: &r, context: nil, hints: nil)!
        let pw = Int(j.w * j.scale), ph = Int(j.h * j.scale)
        let ctx = CGContext(data: nil, width: pw, height: ph, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
        ctx.interpolationQuality = .high
        ctx.draw(cg, in: CGRect(x: 0, y: 0, width: pw, height: ph))
        try? NSBitmapImageRep(cgImage: ctx.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: j.out))
      } else { print("échec", j.out, err ?? "") }
      self.i += 1
      if self.i % 25 == 0 { print(self.i, "/", queue.count) }
      self.next()
    }
  }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let batch = Batch()
app.run()
