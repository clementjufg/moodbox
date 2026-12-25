# Mood Box · kit réseaux sociaux

Visuels de base : `png/` (rendus depuis `visuals.html` par `sh tools/social/render.sh`).
Banque de 513 visuels : `bank/` · vidéos story : `videos/` · calendrier 30 jours × 5 publications : `calendrier.md` (et `calendrier.csv` pour un tableur ou un outil de planification).
Stories de la banque : fond vif tiré de la pochette et vrai écran du mood. Les écrans (`ecrans/`) se refont avec `sh tools/social/ecrans.sh <id>…`, puis `sh tools/social/bank.sh smood-`.
Planche complète : l'artefact « Mood Box · kit média ».

## Contenu de la banque
| Dossier | Format | Nombre | Usage |
| --- | --- | --- | --- |
| `bank/semaine/` | 4:5 | 7 carrousels × 7 | Ta semaine en moods : un carrousel par jour, de lundi à dimanche |
| `bank/mood-du-jour/` | 4:5 | 100 | Un post par mood : pochette, énergie, tempo, 3 artistes |
| `bank/stories-mood/` | 9:16 | 100 | Le même mood en story (ajouter sticker lien + sticker musique) |
| `bank/univers/` | 4:5 | 10 carrousels × 7 | Un carrousel par univers, aux couleurs de son interface |
| `bank/duels/` | 4:5 | 25 | « Tu choisis lequel ? » (réponses en commentaire) |
| `bank/stories-duel/` | 9:16 | 25 | Le duel en story, place libre pour le sticker sondage |
| `bank/quiz/` | 4:5 | 15 carrousels × 2 | Devine le mood à partir de 3 artistes, réponse au slide 2 |
| `bank/pour-quand/` | 4:5 | 31 | « Pour quand tu ranges l'appart » → un mood |
| `bank/accroches/` | 4:5 | 24 | Accroches en grand (Nuit, Papier, Signal) |
| `bank/stories-question/` | 9:16 | 10 | Sticker question : « Ta chanson du moment ? »… |
| `bank/x/` | 16:9 | 25 duels + 24 accroches | Images pour X |

## Vidéos (`videos/`, MP4 1080 × 1920, 9–21 s, sans son)
| Fichier | Ce qu'on voit |
| --- | --- |
| `comment-ca-marche.mp4` | Présentation → univers Électronique → mood Acid à fond → choix Apple Music / Spotify / Deezer |
| `10-univers.mp4` | Les 10 univers défilent, l'interface change à chaque fois |
| `moodmix.mp4` | Occasion, intensité, univers, découverte → mix de 100 titres |
| `surprise.mp4` | Quatre tirages « Un autre » d'affilée |
| `recherche.mp4` | On tape « jazz », on ouvre un mood |
| `un-mood.mp4` | La liste des 100 titres de Warehouse 4 h du mat' |
Sans son exprès : ajouter un son tendance dans Instagram ou TikTok (la bibliothèque de l'appli gère les droits). Utilisables en story, en reel et sur TikTok.

## Rythme à 5 publications par jour
| Heure | Où | Quoi |
| --- | --- | --- |
| 08:30 | Story | Mood du jour |
| 12:30 | Post ou carrousel | Semaine en moods (semaine 1), puis Pour quand / Mood / Duel / Quiz / Accroche |
| 13:00 | X | Duel en sondage ou accroche + lien |
| 18:30 | Story | Sondage, question ou vidéo |
| 21:00 | Reel ou carrousel | Vidéo, carrousel univers, accroche |
Le détail jour par jour, avec les légendes, est dans `calendrier.md`. Après J30 : il reste 88 posts et 70 stories « mood du jour », 24 situations, 22 duels, 12 quiz ; relancer la semaine en moods un mois sur deux.

## Régénérer
- Visuels de base : `sh tools/social/render.sh`
- Banque : `npm run dev` puis `sh tools/social/bank.sh` (contenus dans `store/social/bank-data.mjs`, mise en page dans `bank.ts`)
- Vidéos : `npm run dev` puis `sh tools/social/videos.sh [nom]` (scénarios dans `tools/social/scenes/`)
- Calendrier : `node tools/social/calendar.mjs`

## Noms de compte (disponibilité à vérifier à l'inscription)
| Ordre | Instagram | X (15 caractères max) |
| --- | --- | --- |
| 1 | `@moodbox.app` | `@moodboxapp` |
| 2 | `@moodboxapp` | `@moodbox_app` |
| 3 | `@lamoodbox` | `@lamoodbox` |
| 4 | `@moodbox.fr` | `@moodbox_fr` |
Nom affiché : **Mood Box**. Garder le même handle partout si possible (`moodboxapp` marche sur les deux).

## Bios
**Instagram (150 car.)**
> Le jukebox à humeurs. Une humeur, une playlist.
> 100 moods · 10 000 titres choisis à la main
> Apple Music · Spotify · Deezer ↓

**X (160 car.)**
> Le jukebox à humeurs. Une humeur, une playlist : 100 moods, 10 000 titres choisis à la main, 10 univers. Sans compte, sans pub.

Lien : https://moodboxapp.com/ (puis le lien App Store à la sortie).
Photo de profil : `png/avatar.png`. Bannière X : `png/banner-x.png`.

## Accroches
- Une humeur, une playlist.
- Dis-nous comment tu te sens, on s'occupe du son.
- 10 000 titres. Choisis à la main.
- Pas d'algorithme qui tourne en rond.
- Ton humeur a enfin sa bande-son.
- Chaque humeur a son décor.
- Du premier café au dernier verre.
- Le bon tempo, tout de suite.
- Quel mood ce soir ?
- Le jukebox qui te demande comment ça va.

## Publications prêtes
| Visuel | Format | Légende |
| --- | --- | --- |
| `post-lancement` | 4:5 | Une humeur, une playlist. Mood Box, c'est 100 moods de 100 titres choisis à la main, rangés dans 10 univers. Tu choisis ton humeur, la musique s'ouvre dans Apple Music, Spotify ou Deezer. Lien en bio. |
| `post-humeur` | 4:5 | Très calme, posé, entraînant, dansant ou intense ? Chaque mood affiche son énergie et son tempo. Dis-nous en commentaire où tu en es aujourd'hui. |
| `post-main` | 1:1 | 10 000 titres, et pas un seul choisi par un algorithme. 100 moods, 100 titres chacun, jamais deux fois le même artiste à la suite. |
| `post-univers` | 4:5 | 10 univers, 10 looks. Mood Box change d'interface selon ta musique : lounge feutré, machine de club, velours… |
| Carrousel `ca-1…5` | 4:5 | Chaque humeur a son décor. Électronique, Love making, Calme & acoustique… et 7 autres à découvrir. Lequel te ressemble ? |
| Carrousels `bank/semaine/` | 4:5 | Ton lundi… ton dimanche en 5 moods. Légendes dans `calendrier.md`. |
| `story-lancement` | 9:16 | + sticker lien vers le site |
| `story-sondage` | 9:16 | + sticker sondage « Insomnie / Afterwork / Fête à la maison » dans l'espace vide |
| `story-moodmix` | 9:16 | + sticker lien, « Compose ton mix » |

Hashtags (3 à 5 max) : #playlist #musique #moodbox #humeurdujour #nouvellemusique

## Posts X
1. Une humeur, une playlist. Mood Box : 100 moods, 10 000 titres choisis à la main, dans Apple Music, Spotify ou Deezer. [lien]
2. Le jukebox qui te demande comment ça va. Très calme → intense, choisis ton niveau, on choisit la musique.
3. Ton dimanche en 5 moods : 9 h Réveil en douceur, 11 h Dimanche lent, 15 h Pluie dehors, 19 h Coucher de soleil, 22 h Fête à la maison. [lien]
4. Pas d'algorithme qui tourne en rond. 100 titres par mood, triés à la main, jamais le même artiste deux fois de suite.
5. Quel mood ce soir ? Insomnie, Afterwork ou Fête à la maison. (sondage)

## Plan de lancement (2 semaines)
| Jour | Instagram | X |
| --- | --- | --- |
| J-7 | `post-lancement` (teaser « bientôt ») + bio + avatar | bannière, bio, post 2 |
| J-5 | carrousel `ca` | post 4 |
| J-3 | `post-humeur` + `story-sondage` | sondage (post 5) |
| J0 sortie | `story-lancement` + post « disponible » avec lien App Store | post 1 épinglé |
| J+2 | `post-main` | post 3 |
| J+4 | `story-moodmix` | lien MoodMix |
| J+6 | carrousel `bank/semaine/jour-dimanche` | — |
Puis enchaîner sur `calendrier.md` (5 publications par jour).
Ensuite : un mood mis en avant chaque semaine (`#m/<id>` en lien), un sondage story par semaine.

## Règles
- Toujours le logo en couleur, nom en minuscules « mood box ».
- Fond Nuit par défaut ; Signal (orange) pour un post par semaine maximum, texte Nuit dessus.
- Tutoiement, phrases courtes, pas de jargon. Ne pas promettre « gratuit » côté écoute : les services peuvent demander un abonnement.
