import Capacitor

/// Ouvre le mood touché dans le widget : moodbox://m/<id du mood>.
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
}
