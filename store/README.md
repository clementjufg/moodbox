# Mood Box sur l'App Store — tout est prêt, voici le jour J

Tout ce qui ne dépend pas du compte Apple est déjà fait : projet iOS (Capacitor, `ios/`), icônes, écran de lancement, fiche App Store, captures, pages Aide et Confidentialité en ligne, réponses aux questionnaires Apple.

## Valeurs à reporter chez Apple

| Champ | Valeur |
| --- | --- |
| Bundle ID | `com.moodboxapp.app` (dans `capacitor.config.ts`, modifiable tant que l'App ID n'est pas créé) |
| Nom | Mood Box Music (« Mood Box » était déjà pris ; le nom sous l'icône reste « Mood Box ») |
| SKU | `moodbox-ios` |
| Langue principale | Français |
| Catégories | Musique, puis Divertissement |
| Appareils | iPhone uniquement, portrait (pas de captures iPad à fournir) |
| Version / build | 1.0 / 1 |
| Prix | Gratuit |
| Chiffrement | Non (`ITSAppUsesNonExemptEncryption = false` déjà dans Info.plist) |
| URLs | voir `fastlane/metadata/fr-FR/*_url.txt` |

## Avant le jour J (sans compte Apple)
1. Installer **Xcode** depuis le Mac App Store (≈ 15 Go), l'ouvrir une fois pour accepter la licence et installer les composants iOS.
2. Adresse de contact : **contact@moodboxapp.com** (redirection Cloudflare Email Routing), affichée sur les pages Aide et Confidentialité.
3. Tester l'app dans le simulateur : `npm run ios` puis Run (▶︎) dans Xcode.

## Jour J (avec le compte Apple Developer)
1. Xcode → Settings → Accounts : ajouter l'identifiant Apple du compte développeur.
2. `npm run ios` → dans Xcode, cible **App** → Signing & Capabilities → cocher *Automatically manage signing*, choisir l'équipe. Xcode crée l'App ID et les certificats.
3. App Store Connect → Mes apps → **+** → Nouvelle app, avec les valeurs du tableau.
4. Xcode : appareil « Any iOS Device (arm64) » → Product → **Archive** → Distribute App → App Store Connect → Upload.
5. App Store Connect, onglet de la version 1.0 :
   - textes : copier `fastlane/metadata/fr-FR/` (ou `fastlane deliver`, voir plus bas) ;
   - captures : menu bleu « En-tête et résultats de recherche » → **Aperçus d'app et captures d'écran**, puis `screenshots/fr-FR-6.3/01…06.png` (1206 × 2622, seule taille obligatoire, reprise pour tous les iPhone) ;
   - **Confidentialité de l'app** : adresse e-mail et contenu utilisateur (détail ci-dessous) ;
   - **Classification par âge** : voir ci-dessous ;
   - **Informations pour la vérification** : coller `review-notes.md` ; le compte est facultatif et se crée avec n'importe quel e-mail, à préciser au vérificateur ;
   - choisir le build envoyé à l'étape 4.
6. Optionnel mais conseillé : TestFlight d'abord sur ton iPhone (onglet TestFlight, ajout de toi comme testeur interne).
7. **Statut de commerçant (règlement européen DSA)** : à déclarer dans App Store Connect, sinon l'app n'est pas distribuée dans l'UE. Un commerçant voit son adresse, son téléphone et son e-mail affichés sur la fiche.
8. **Soumettre pour vérification.** Compter 24–48 h.

## Questionnaire « Confidentialité de l'app »
- Collectez-vous des données ? **Oui**, seulement si la personne crée un compte (facultatif).

| Type Apple | Donnée | Usage | Liée à l'utilisateur | Pistage |
| --- | --- | --- | --- | --- |
| Coordonnées › Adresse e-mail | e-mail du compte | Fonctionnalité de l'app | Oui | Non |
| Contenu utilisateur › Autre | favoris, mixes | Fonctionnalité de l'app | Oui | Non |
| Données d'utilisation › Interaction avec le produit | 30 derniers titres lancés | Fonctionnalité de l'app | Oui | Non |
| Identifiants › Identifiant utilisateur | id du compte | Fonctionnalité de l'app | Oui | Non |

- Suppression du compte (règle 5.1.1 v) : Settings › Compte › Supprimer mon compte.
- « Se connecter avec Apple » (règle 4.8) : non exigé, la connexion est notre propre système par e-mail.
- À refaire si la connexion Spotify arrive.

## Classification par âge (réponses conseillées)
- Thèmes matures ou suggestifs : **Peu fréquent / léger** (univers « Love making », titres de chansons sensuels)
- Grossièretés ou humour cru : **Peu fréquent / léger** (certains titres de chansons)
- Tout le reste : **Aucun**. Accès web non restreint : **Non** (l'app ouvre seulement les services de streaming).
- Résultat obtenu le 2026-12-23 : **16+**, gardé par choix (plus prudent).

## Risque principal à la vérification : règle 4.2 (app trop proche d'un site)
Déjà fait pour le limiter : retour haptique, barre d'état native qui suit l'univers, feuille de partage native, icône et écran de lancement natifs, iPhone seul, portrait. Arguments dans `review-notes.md`.
Si Apple refuse quand même, pistes rapides : widget « mood du jour », raccourcis Siri.

## Envoi automatique des textes (optionnel)
Le dossier `fastlane/metadata` suit le format de `fastlane deliver` :
```
cd store && fastlane deliver --skip_binary_upload --skip_screenshots --app_identifier com.moodboxapp.app
```
(nécessite `brew install fastlane` et une clé API App Store Connect.)

## Régénérer
- Icônes et écran de lancement : `npm run native:assets`.
- Captures : simulateur iPhone 6,9" (heure figée avec `xcrun simctl status_bar <id> override --time 9:41`), `xcrun simctl io <id> screenshot store/screenshots/raw/NN-nom.png`, puis `sh tools/shots/frames.sh` (légende). `tools/shots/shots.sh` donne une version navigateur, sans barre d'état : pas pour l'App Store.
- Après toute modif du site : `npm run ios` (build + copie dans le projet iOS).

## Android (plus tard)
Le projet `android/` est généré avec les mêmes icônes. Il faudra Android Studio et un compte Google Play Console (25 $ une fois). La fiche peut reprendre les textes fr-FR.
