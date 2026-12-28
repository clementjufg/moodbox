import Capacitor
import MediaPlayer
import StoreKit

/// Lecture des titres Apple Music par Mood Box elle-même, avec l'abonnement de la personne.
///
/// Le lecteur d'application rattache l'écran verrouillé et les commandes du casque à Mood Box, sans toucher à la file
/// de l'app Musique. Il continue en arrière-plan grâce au mode « audio » d'Info.plist (vérifié sur iPhone, même si
/// la documentation d'Apple dit le contraire) et s'arrête si l'app est fermée. Il lit de simples identifiants : pas de
/// jeton ni de requête au catalogue, contrairement à MusicKit. Mood Box ne reçoit aucune donnée du compte Apple.
@objc(AppleMusicPlugin)
public class AppleMusicPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppleMusicPlugin"
    public let jsName = "AppleMusic"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "access", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "control", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "seek", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
    ]

    /// Créé après l'autorisation seulement : y toucher avant déclencherait la demande d'iOS.
    private var player: MPMusicPlayerController?
    /// Numéro de la dernière commande : une nouvelle commande annule les relances de la précédente.
    private var ticket = 0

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

    /// Remplace la file par `ids`, commence à `start` et répond une fois la musique vraiment lancée.
    @objc func play(_ call: CAPPluginCall) {
        guard let ids = call.getArray("ids") as? [String], !ids.isEmpty, let start = call.getString("start") else {
            call.reject("ids"); return
        }
        DispatchQueue.main.async {
            guard SKCloudServiceController.authorizationStatus() == .authorized else { call.reject("denied"); return }
            let player = self.connect()
            self.ticket += 1
            let mine = self.ticket
            let queue = MPMusicPlayerStoreQueueDescriptor(storeIDs: ids)
            queue.startItemID = start
            player.shuffleMode = .off
            player.repeatMode = .none
            // Coupe le titre en cours dès le toucher, sans attendre que le nouveau soit prêt.
            player.stop()
            player.setQueue(with: queue)
            player.prepareToPlay { error in
                DispatchQueue.main.async {
                    // Autre titre choisi ou pause demandée pendant la préparation : la dernière commande l'emporte.
                    guard mine == self.ticket else { call.resolve(self.snapshot()); return }
                    if let error {
                        NSLog("Mood Box, lecture impossible : %@", String(describing: error))
                        call.reject("unavailable")
                        return
                    }
                    self.launch(player, start: start, ticket: mine, tries: 0, call: call)
                }
            }
        }
    }

    /// Juste après un changement de file, `play()` peut rester sans effet : on vérifie et on relance,
    /// pendant 5 secondes au plus. Sinon il faudrait toucher lecture une deuxième fois.
    private func launch(_ player: MPMusicPlayerController, start: String, ticket mine: Int, tries: Int, call: CAPPluginCall) {
        guard mine == ticket else { call.resolve(snapshot()); return }
        let playing = player.playbackState == .playing
        // Apple peut remplacer un titre par une autre édition, d'identifiant différent : on n'attend pas le bon indéfiniment.
        if playing && (player.nowPlayingItem?.playbackStoreID == start || tries >= 4) || tries >= 14 {
            call.resolve(snapshot())
            return
        }
        player.play()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
            self.launch(player, start: start, ticket: mine, tries: tries + 1, call: call)
        }
    }

    @objc func control(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.ticket += 1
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

    @objc func seek(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let player = self.player, let time = call.getDouble("time"), time.isFinite else { call.reject("idle"); return }
            player.currentPlaybackTime = max(0, time)
            call.resolve()
        }
    }

    /// État actuel, pour recaler l'affichage au retour dans l'app.
    @objc func status(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(self.snapshot()) }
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

    private func connect() -> MPMusicPlayerController {
        if let player { return player }
        let made = MPMusicPlayerController.applicationQueuePlayer
        for name in [Notification.Name.MPMusicPlayerControllerNowPlayingItemDidChange, .MPMusicPlayerControllerPlaybackStateDidChange] {
            NotificationCenter.default.addObserver(self, selector: #selector(changed), name: name, object: made)
        }
        made.beginGeneratingPlaybackNotifications()
        player = made
        return made
    }

    @objc private func changed() {
        DispatchQueue.main.async {
            guard self.player != nil else { return }
            self.notifyListeners("state", data: self.snapshot())
        }
    }

    private func snapshot() -> [String: Any] {
        guard let player else { return ["id": "", "title": "", "artist": "", "playing": false, "time": 0, "duration": 0] }
        let item = player.nowPlayingItem, time = player.currentPlaybackTime
        return [
            "id": item?.playbackStoreID ?? "",
            "title": item?.title ?? "",
            "artist": item?.artist ?? "",
            "playing": player.playbackState == .playing,
            "time": time.isFinite ? max(0, time) : 0,
            "duration": item?.playbackDuration ?? 0,
        ]
    }
}

/// Ces plugins vivent dans l'app, pas dans un paquet : il faut les enregistrer à la main.
class MoodBoxViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppleMusicPlugin())
        bridge?.registerPluginInstance(WidgetLinkPlugin.shared)
        bridge?.registerPluginInstance(InstagramStoryPlugin())
        bridge?.registerPluginInstance(AppLogoPlugin())
        bridge?.registerPluginInstance(SpotifyPlugin.shared)
    }
}
