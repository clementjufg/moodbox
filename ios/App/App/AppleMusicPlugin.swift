import Capacitor
import MediaPlayer
import StoreKit

/// Lecture des titres Apple Music dans l'app, avec l'abonnement de la personne.
///
/// On utilise le lecteur système : la musique continue écran verrouillé et répond aux commandes
/// de l'iPhone, alors que le lecteur d'application s'arrête en arrière-plan. Il lit des
/// identifiants du catalogue sans clé MusicKit ; Mood Box ne reçoit aucune donnée du compte Apple.
@objc(AppleMusicPlugin)
public class AppleMusicPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppleMusicPlugin"
    public let jsName = "AppleMusic"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "access", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "control", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
    ]

    /// Créé après l'autorisation seulement : y toucher avant déclencherait la demande d'iOS.
    private var player: (MPMusicPlayerController & MPSystemMusicPlayerController)?

    deinit {
        NotificationCenter.default.removeObserver(self)
        player?.endGeneratingPlaybackNotifications()
    }

    /// Demande l'accès puis vérifie l'abonnement : « ok », « denied » ou « nosub ».
    @objc func access(_ call: CAPPluginCall) {
        SKCloudServiceController.requestAuthorization { status in
            guard status == .authorized else { call.resolve(["access": "denied"]); return }
            SKCloudServiceController().requestCapabilities { capabilities, error in
                if error != nil { call.reject("capabilities"); return }
                call.resolve(["access": capabilities.contains(.musicCatalogPlayback) ? "ok" : "nosub"])
            }
        }
    }

    /// Remplace la file par `ids` et commence à `start`.
    @objc func play(_ call: CAPPluginCall) {
        guard let ids = call.getArray("ids") as? [String], !ids.isEmpty, let start = call.getString("start") else {
            call.reject("ids"); return
        }
        DispatchQueue.main.async {
            guard SKCloudServiceController.authorizationStatus() == .authorized else { call.reject("denied"); return }
            let player = self.connect()
            let queue = MPMusicPlayerStoreQueueDescriptor(storeIDs: ids)
            queue.startItemID = start
            player.shuffleMode = .off
            player.repeatMode = .none
            player.setQueue(with: queue)
            player.prepareToPlay { error in
                DispatchQueue.main.async {
                    if error != nil { call.reject("unavailable"); return }
                    player.play()
                    call.resolve()
                }
            }
        }
    }

    @objc func control(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let player = self.player else { call.reject("idle"); return }
            switch call.getString("action") {
            case "toggle": if player.playbackState == .playing { player.pause() } else { player.play() }
            case "pause": player.pause()
            case "next": player.skipToNextItem()
            case "previous":
                if player.currentPlaybackTime > 4 { player.skipToBeginning() } else { player.skipToPreviousItem() }
            default: call.reject("action"); return
            }
            call.resolve()
        }
    }

    /// Ouvre un titre dans l'app Musique (repli : pas d'abonnement ou accès refusé).
    @objc func open(_ call: CAPPluginCall) {
        guard let url = URL(string: call.getString("url") ?? ""), url.scheme == "https", url.host == "music.apple.com" else {
            call.reject("url"); return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url) { _ in call.resolve() }
        }
    }

    private func connect() -> MPMusicPlayerController & MPSystemMusicPlayerController {
        if let player { return player }
        let made = MPMusicPlayerController.systemMusicPlayer
        for name in [Notification.Name.MPMusicPlayerControllerNowPlayingItemDidChange, .MPMusicPlayerControllerPlaybackStateDidChange] {
            NotificationCenter.default.addObserver(self, selector: #selector(changed), name: name, object: made)
        }
        made.beginGeneratingPlaybackNotifications()
        player = made
        return made
    }

    @objc private func changed() {
        DispatchQueue.main.async {
            guard let player = self.player else { return }
            let item = player.nowPlayingItem
            self.notifyListeners("state", data: [
                "id": item?.playbackStoreID ?? "",
                "title": item?.title ?? "",
                "artist": item?.artist ?? "",
                "playing": player.playbackState == .playing,
            ])
        }
    }
}

/// Le plugin vit dans l'app, pas dans un paquet : il faut l'enregistrer à la main.
class MoodBoxViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppleMusicPlugin())
    }
}
