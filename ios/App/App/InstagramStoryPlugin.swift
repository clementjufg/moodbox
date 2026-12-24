import Capacitor
import UIKit

/// Ouvre l'éditeur de story d'Instagram avec l'image en fond (doc Meta « Sharing to Stories »).
/// Aucun SDK Meta : l'image passe par le presse-papiers, seulement au toucher.
@objc(InstagramStoryPlugin)
public class InstagramStoryPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "InstagramStoryPlugin"
    public let jsName = "InstagramStory"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise)
    ]

    /// Identifiant public de l'application Meta « Mood Box » (ce n'est pas une clé secrète).
    private static let url = URL(string: "instagram-stories://share?source_application=1206975878557581")!

    private static let imageType = "com.instagram.sharedSticker.backgroundImage"

    @objc func available(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(["value": UIApplication.shared.canOpenURL(Self.url)]) }
    }

    @objc func share(_ call: CAPPluginCall) {
        guard let b64 = call.getString("image"), let image = Data(base64Encoded: b64), let link = call.getString("link") else {
            call.reject("Image ou lien manquant")
            return
        }
        DispatchQueue.main.async {
            UIPasteboard.general.setItems(
                [[Self.imageType: image]],
                options: [.expirationDate: Date().addingTimeInterval(300), .localOnly: true])
            self.keep(link)
            UIApplication.shared.open(Self.url) { ok in
                if ok { call.resolve() } else { self.stop(); call.reject("Instagram ne s'est pas ouvert") }
            }
        }
    }

    // Instagram vide le presse-papiers après avoir pris l'image : on y remet le lien, pour le sticker Lien.
    private var task = UIBackgroundTaskIdentifier.invalid
    private var timer: Timer?
    private var back: NSObjectProtocol?

    private func keep(_ link: String) {
        stop()
        let board = UIPasteboard.general, sent = board.changeCount, start = Date()
        var copied = -1
        task = UIApplication.shared.beginBackgroundTask { [weak self] in self?.endWait() }
        // On attend que le contenu change : l'écraser plus tôt ferait perdre l'image.
        timer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in
            if board.changeCount != sent, !board.contains(pasteboardTypes: [Self.imageType]) {
                board.string = link
                copied = board.changeCount
                self?.endWait()
            } else if Date().timeIntervalSince(start) > 25 { self?.endWait() }
        }
        // iOS peut refuser l'écriture en arrière-plan : au retour dans Mood Box, le lien est copié à coup sûr.
        back = NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            self?.stop()
            guard Date().timeIntervalSince(start) < 300 else { return }
            if copied < 0 || board.changeCount != copied || !board.hasStrings { board.string = link }
            self?.notifyListeners("linkCopied", data: [:])
        }
    }

    private func endWait() {
        timer?.invalidate()
        timer = nil
        if task != .invalid { UIApplication.shared.endBackgroundTask(task); task = .invalid }
    }

    private func stop() {
        endWait()
        if let back { NotificationCenter.default.removeObserver(back) }
        back = nil
    }
}
