import Capacitor

/// Ouvre ce qui a lancé l'app : le mood touché dans le widget (moodbox://m/<id du mood>) ou l'histoire d'une notification.
@objc(WidgetLinkPlugin)
public class WidgetLinkPlugin: CAPPlugin, CAPBridgedPlugin {
    static let shared = WidgetLinkPlugin()

    public let identifier = "WidgetLinkPlugin"
    public let jsName = "WidgetLink"
    public let pluginMethods: [CAPPluginMethod] = []

    /// Au démarrage à froid, l'événement est gardé jusqu'à ce que la page l'écoute.
    func open(_ url: URL) -> Bool {
        guard url.scheme == "moodbox", url.host == "m" else { return false }
        let id = url.lastPathComponent
        if id.range(of: "^[a-z0-9-]+$", options: .regularExpression) != nil {
            notifyListeners("open", data: ["mood": id], retainUntilConsumed: true)
        }
        return true
    }

    /// Histoire touchée avant que la page existe : Capacitor vide les événements en attente au chargement du plugin.
    private var pending: String?

    /// Histoire de la notification qui a lancé l'app (voir AppDelegate).
    func story(_ id: String) {
        if bridge == nil { pending = id; return }
        notifyListeners("story", data: ["hj": id], retainUntilConsumed: true)
    }

    override public func load() {
        guard let id = pending else { return }
        pending = nil
        story(id)
    }
}
