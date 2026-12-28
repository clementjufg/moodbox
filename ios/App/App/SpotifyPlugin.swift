import Capacitor
import SpotifyiOS

/// Essai (app de test) : télécommande de l'app Spotify, avec le même contrat qu'AppleMusicPlugin.
///
/// L'outil de Spotify réveille son app, obtient l'accord de la personne et suit la lecture. Il ne sait pas recevoir une liste :
/// elle part en une fois par l'API Web (« uris »), avec le jeton qu'il vient de donner. Premium obligatoire. Le jeton vit
/// une heure, en mémoire seulement.
@objc(SpotifyPlugin)
public class SpotifyPlugin: CAPPlugin, CAPBridgedPlugin, SPTAppRemoteDelegate, SPTAppRemotePlayerStateDelegate {
    static let shared = SpotifyPlugin()
    public let identifier = "SpotifyPlugin"
    public let jsName = "SpotifyRemote"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "access", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "control", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "seek", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
    ]

    private struct Order { let call: CAPPluginCall; let ids: [String]; let start: String; var woken = false; var device: String? }

    private var order: Order?
    private var token: String?
    private var tokenEnd = Date.distantPast
    private var connecting = false
    private var state: SPTAppRemotePlayerState?
    private var stateAt = Date()

    private lazy var remote: SPTAppRemote = {
        let id = Bundle.main.object(forInfoDictionaryKey: "SpotifyClientID") as? String ?? ""
        let made = SPTAppRemote(configuration: SPTConfiguration(clientID: id, redirectURL: URL(string: "moodboxtest://spotify")!), logLevel: .error)
        made.delegate = self
        NotificationCenter.default.addObserver(self, selector: #selector(active), name: UIApplication.didBecomeActiveNotification, object: nil)
        return made
    }()

    private var valid: Bool { token != nil && Date() < tokenEnd }

    // MARK: Appels de la page

    @objc func access(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve(["access": UIApplication.shared.canOpenURL(URL(string: "spotify:")!) ? "ok" : "nosub"])
        }
    }

    @objc func play(_ call: CAPPluginCall) {
        guard let ids = call.getArray("ids") as? [String], !ids.isEmpty, let start = call.getString("start") else {
            call.reject("ids"); return
        }
        DispatchQueue.main.async {
            self.order?.call.reject("remplacé")
            self.order = Order(call: call, ids: ids, start: start)
            if !self.valid { self.wake() } else if self.remote.isConnected { self.send() } else { self.connect() }
        }
    }

    @objc func control(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.remote.isConnected, let api = self.remote.playerAPI else {
                if self.valid { self.connect() }
                call.reject("idle"); return
            }
            switch call.getString("action") {
            case "toggle": if self.state?.isPaused ?? true { api.resume(nil) } else { api.pause(nil) }
            case "pause": api.pause(nil)
            case "next": api.skip(toNext: nil)
            case "previous": api.skip(toPrevious: nil)
            default: call.reject("action"); return
            }
            call.resolve()
        }
    }

    @objc func seek(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.remote.isConnected, let time = call.getDouble("time"), time.isFinite else { call.reject("idle"); return }
            self.remote.playerAPI?.seek(toPosition: Int(max(0, time) * 1000), callback: nil)
            call.resolve()
        }
    }

    @objc func status(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(self.snapshot()) }
    }

    @objc func open(_ call: CAPPluginCall) {
        guard let url = URL(string: call.getString("url") ?? ""), url.scheme == "https", url.host == "open.spotify.com" else {
            call.reject("url"); return
        }
        DispatchQueue.main.async { UIApplication.shared.open(url) { _ in call.resolve() } }
    }

    // MARK: Accord et liaison avec l'app Spotify

    /// Ouvre l'app Spotify : accord la première fois, simple réveil ensuite. Elle revient par `open(_ url:)`.
    private func wake() {
        guard let now = order else { return }
        if now.woken { fail("liaison"); return }
        order?.woken = true
        remote.authorizeAndPlayURI("spotify:track:" + now.start, asRadio: false,
                                   additionalScopes: ["user-modify-playback-state", "user-read-playback-state"]) { ok in
            DispatchQueue.main.async { if !ok { self.fail("app absente") } }
        }
    }

    /// Retour de Spotify. Vrai si l'adresse est pour nous.
    func open(_ url: URL) -> Bool {
        guard url.scheme == "moodboxtest" else { return false }
        let found = remote.authorizationParameters(from: url)
        if let got = found?[SPTAppRemoteAccessTokenKey] {
            token = got
            tokenEnd = Date().addingTimeInterval(55 * 60)
            remote.connectionParameters.accessToken = got
            if remote.isConnected { send() } else { connect() }
        } else {
            NSLog("Mood Box, Spotify refuse : %@", found?[SPTAppRemoteErrorDescriptionKey] ?? "sans raison")
            fail("accord")
        }
        return true
    }

    private func connect() {
        guard !connecting else { return }
        connecting = true
        remote.connect()
    }

    /// iOS coupe la liaison quand Mood Box passe derrière : on la reprend au retour.
    @objc private func active() {
        if valid, !remote.isConnected { connect() }
        guard let waiting = order?.call.callbackId else { return }
        // Revenu sans répondre à Spotify : on ne laisse pas la barre charger sans fin.
        DispatchQueue.main.asyncAfter(deadline: .now() + 10) {
            if self.order?.call.callbackId == waiting { self.fail("sans réponse") }
        }
    }

    public func appRemoteDidEstablishConnection(_ appRemote: SPTAppRemote) {
        connecting = false
        appRemote.playerAPI?.delegate = self
        appRemote.playerAPI?.subscribe(toPlayerState: nil)
        send()
    }

    public func appRemote(_ appRemote: SPTAppRemote, didFailConnectionAttemptWithError error: Error?) {
        connecting = false
        NSLog("Mood Box, liaison Spotify impossible : %@", String(describing: error))
        wake()
    }

    public func appRemote(_ appRemote: SPTAppRemote, didDisconnectWithError error: Error?) { connecting = false }

    // MARK: Envoi de la liste

    private func send() {
        guard let now = order else { return }
        var path = "/me/player/play"
        if let device = now.device { path += "?device_id=" + device }
        request("PUT", path, ["uris": now.ids.map { "spotify:track:" + $0 }, "offset": ["uri": "spotify:track:" + now.start]]) { code, _ in
            guard self.order?.call.callbackId == now.call.callbackId else { return }
            NSLog("Mood Box, liste de %d titres envoyée à Spotify : %d", now.ids.count, code)
            switch code {
            case 200..<300:
                self.order = nil
                now.call.resolve(["id": now.start, "title": "", "artist": "", "playing": true, "time": 0, "duration": 0])
                DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
                    self.remote.playerAPI?.getPlayerState { got, _ in
                        if let got = got as? SPTAppRemotePlayerState { self.playerStateDidChange(got) }
                    }
                }
            case 401: self.token = nil; self.wake()
            case 404 where now.device == nil: self.findPhone()
            default: self.fail("erreur \(code)")
            }
        }
    }

    /// Aucun appareil actif : on désigne l'iPhone lui-même.
    private func findPhone() {
        request("GET", "/me/player/devices", nil) { code, json in
            let all = json?["devices"] as? [[String: Any]] ?? []
            guard let id = all.first(where: { $0["type"] as? String == "Smartphone" })?["id"] as? String else {
                self.fail("aucun appareil \(code)"); return
            }
            self.order?.device = id
            self.send()
        }
    }

    private func request(_ method: String, _ path: String, _ body: [String: Any]?, _ done: @escaping (Int, [String: Any]?) -> Void) {
        var asked = URLRequest(url: URL(string: "https://api.spotify.com/v1" + path)!, timeoutInterval: 8)
        asked.httpMethod = method
        asked.setValue("Bearer " + (token ?? ""), forHTTPHeaderField: "Authorization")
        if let body {
            asked.setValue("application/json", forHTTPHeaderField: "Content-Type")
            asked.httpBody = try? JSONSerialization.data(withJSONObject: body)
        }
        URLSession.shared.dataTask(with: asked) { data, answer, _ in
            let json = data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]
            DispatchQueue.main.async { done((answer as? HTTPURLResponse)?.statusCode ?? 0, json) }
        }.resume()
    }

    private func fail(_ why: String) {
        order?.call.reject(why)
        order = nil
    }

    // MARK: État de la lecture

    public func playerStateDidChange(_ playerState: SPTAppRemotePlayerState) {
        state = playerState
        stateAt = Date()
        notifyListeners("state", data: snapshot())
    }

    private func snapshot() -> [String: Any] {
        guard let state else { return ["id": "", "title": "", "artist": "", "playing": false, "time": 0, "duration": 0] }
        let passed = state.isPaused ? 0 : Date().timeIntervalSince(stateAt)
        return [
            "id": state.track.uri.components(separatedBy: ":").last ?? "",
            "title": state.track.name,
            "artist": state.track.artist.name,
            "playing": !state.isPaused,
            "time": Double(state.playbackPosition) / 1000 + passed,
            "duration": Double(state.track.duration) / 1000,
        ]
    }
}
