import Capacitor
import UIKit

/// Change le logo de l'app sur l'écran d'accueil (récompenses de la collection, src/core/vinyles.ts).
/// Les images sont les jeux « Logo-… » du catalogue, écrits par tools/logos.mjs. iOS affiche lui-même un message à chaque changement.
@objc(AppLogoPlugin)
public class AppLogoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppLogoPlugin"
    public let jsName = "AppLogo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)
    ]

    private static let prefix = "Logo-", origin = "origine"

    @objc func get(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let name = UIApplication.shared.alternateIconName
            call.resolve(["id": name.map { String($0.dropFirst(Self.prefix.count)) } ?? Self.origin])
        }
    }

    @objc func set(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { call.reject("Logo manquant"); return }
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else { call.reject("Logo fixe sur cet appareil"); return }
            UIApplication.shared.setAlternateIconName(id == Self.origin ? nil : Self.prefix + id) { error in
                if let error { call.reject(error.localizedDescription) } else { call.resolve() }
            }
        }
    }
}
