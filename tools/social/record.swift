// Enregistre une vidéo story (1080 × 1920, H.264, 30 i/s) de l'appli en train d'être utilisée.
// L'appli tourne dans une WKWebView (375 × 667) ; chaque image est posée dans l'écran d'un gabarit
// (PNG 1080 × 1920 rendu depuis bank.html?v=vid-…), que le scénario change via window.__tpl.
// usage : record <url de l'appli> <sortie.mp4> <dossier des gabarits> <fichier du scénario .js>
// Le scénario est du JS asynchrone ; aides disponibles : s(ms), tpl(nom), tap(sélecteur), scroll(px), type(sélecteur, texte).
import AppKit
import AVFoundation
import WebKit

let a = CommandLine.arguments
let appURL = URL(string: a[1])!, out = URL(fileURLWithPath: a[2]), tplDir = a[3]
let scenario = try! String(contentsOfFile: a[4], encoding: .utf8)
let VW: CGFloat = 375, VH: CGFloat = 667           // écran de l'appli (points)
let OW = 1080, OH = 1920, FPS: Int32 = 30          // vidéo
let SLOT = CGRect(x: 52 * 3, y: 150 * 3, width: 256 * 3, height: 455 * 3)  // emplacement de l'écran dans le gabarit (px, origine en haut)

let helpers = """
window.__tpl=null;window.__done=false;
const s=ms=>new Promise(r=>setTimeout(r,ms));
const tpl=n=>{window.__tpl=n};
const $q=x=>typeof x==='string'?document.querySelector(x):x;
async function tap(sel,hold=380){const e=$q(sel);if(!e){console.log('absent',sel);return}
  e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});await s(250);
  let r=e.getBoundingClientRect();for(let k=0;k<30;k++){await s(60);const n=e.getBoundingClientRect();if(Math.abs(n.top-r.top)<.5&&Math.abs(n.left-r.left)<.5)break;r=n}
  const d=document.createElement('div');
  d.style.cssText='position:fixed;left:'+(r.left+r.width/2-24)+'px;top:'+(r.top+r.height/2-24)+'px;width:48px;height:48px;border-radius:50%;background:rgba(255,106,43,.28);border:3px solid #FF6A2B;z-index:2147483647;pointer-events:none;transform:scale(.5);opacity:1;transition:transform .22s ease-out,opacity .4s';
  document.body.appendChild(d);requestAnimationFrame(()=>{d.style.transform='scale(1)'});await s(hold);
  e.click();d.style.opacity='0';d.style.transform='scale(1.25)';setTimeout(()=>d.remove(),450);}
async function scroll(y,ms=1100){const sc=document.getElementById('screen')||document.scrollingElement;sc.scrollBy({top:y,behavior:'smooth'});await s(ms);}
async function type(sel,t){const e=$q(sel);e.focus();for(const c of t){e.value+=c;e.dispatchEvent(new Event('input',{bubbles:true}));await s(150);}e.blur();}
"""

class Rec: NSObject, WKNavigationDelegate {
  let web: WKWebView, win: NSWindow
  var writer: AVAssetWriter!, input: AVAssetWriterInput!, adaptor: AVAssetWriterInputPixelBufferAdaptor!
  var shot: CGImage?, tplName = "", tplImg: CGImage?, started: Date?, frames: Int64 = 0, doneAt: Date?, timer: Timer?

  override init() {
    let cfg = WKWebViewConfiguration(); cfg.websiteDataStore = .nonPersistent()
    web = WKWebView(frame: NSRect(x: 0, y: 0, width: VW, height: VH), configuration: cfg)
    web.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
    win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: VW, height: VH), styleMask: [.borderless], backing: .buffered, defer: false)
    super.init()
    win.contentView = web; win.alphaValue = 0.01; win.level = .floating; win.orderFrontRegardless()
    web.navigationDelegate = self
    try? FileManager.default.removeItem(at: out)
    writer = try! AVAssetWriter(outputURL: out, fileType: .mp4)
    input = AVAssetWriterInput(mediaType: .video, outputSettings: [
      AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: OW, AVVideoHeightKey: OH,
      AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 10_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoExpectedSourceFrameRateKey: FPS]])
    input.expectsMediaDataInRealTime = true
    adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
      kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: OW, kCVPixelBufferHeightKey as String: OH])
    writer.add(input)
    web.load(URLRequest(url: appURL))
  }

  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 1.8) {
      w.evaluateJavaScript(helpers + "(async()=>{" + scenario + "\n;await s(600);window.__done=true})();1") { _, e in if let e = e { print("js", e) } }
      self.snapLoop()
    }
  }

  func snapLoop() {
    let c = WKSnapshotConfiguration(); c.snapshotWidth = NSNumber(value: Double(SLOT.width) / Double(NSScreen.main?.backingScaleFactor ?? 2))
    web.takeSnapshot(with: c) { img, _ in
      if let img = img { var r = NSRect(x: 0, y: 0, width: VW, height: VH); self.shot = img.cgImage(forProposedRect: &r, context: nil, hints: nil) }
      self.web.evaluateJavaScript("[window.__tpl||'',!!window.__done]") { v, _ in
        if let v = v as? [Any], let t = v[0] as? String, let d = v[1] as? Bool {
          if t != self.tplName && !t.isEmpty { self.setTpl(t) }
          if d && self.doneAt == nil { self.doneAt = Date() }
        }
        if self.started == nil && self.tplImg != nil && self.shot != nil { self.start() }
        self.snapLoop()
      }
    }
  }

  func setTpl(_ t: String) {
    tplName = t
    let u = URL(fileURLWithPath: tplDir + "/" + t + ".png")
    guard let src = CGImageSourceCreateWithURL(u as CFURL, nil), let im = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("gabarit absent", t); return }
    tplImg = im
  }

  func start() {
    writer.startWriting(); writer.startSession(atSourceTime: .zero); started = Date()
    timer = Timer.scheduledTimer(withTimeInterval: 1.0 / Double(FPS) / 2, repeats: true) { _ in self.tick() }
  }

  func tick() {
    guard let st = started else { return }
    let target = Int64(Date().timeIntervalSince(st) * Double(FPS))
    while frames <= target && input.isReadyForMoreMediaData { append() }
    if let d = doneAt, Date().timeIntervalSince(d) > 0.3 { finish() }
  }

  func append() {
    var pb: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
    guard let buf = pb else { return }
    CVPixelBufferLockBaseAddress(buf, [])
    let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: OW, height: OH, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(buf),
                        space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    ctx.interpolationQuality = .high
    if let t = tplImg { ctx.draw(t, in: CGRect(x: 0, y: 0, width: OW, height: OH)) }
    if let s = shot, !tplName.hasPrefix("vid-end") {
      let r = CGRect(x: SLOT.minX, y: CGFloat(OH) - SLOT.maxY, width: SLOT.width, height: SLOT.height)
      ctx.saveGState(); ctx.addPath(CGPath(roundedRect: r, cornerWidth: 54, cornerHeight: 54, transform: nil)); ctx.clip()
      ctx.draw(s, in: r); ctx.restoreGState()
    }
    CVPixelBufferUnlockBaseAddress(buf, [])
    adaptor.append(buf, withPresentationTime: CMTime(value: frames, timescale: FPS))
    frames += 1
  }

  func finish() {
    timer?.invalidate(); timer = nil
    input.markAsFinished()
    writer.finishWriting { print("ok", out.path, String(format: "%.1f s", Double(self.frames) / Double(FPS))); exit(0) }
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let rec = Rec()
DispatchQueue.main.asyncAfter(deadline: .now() + 90) { print("délai dépassé"); exit(2) }
app.run()
