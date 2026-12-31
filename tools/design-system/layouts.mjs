// Génère les fiches Layouts du design system Mood Box (vrais écrans de l’app + cotes).
import fs from 'node:fs';
const OUT = process.argv[2];

const CSS = `
/* Layouts : vrais écrans de l'app (375 × 667) et blocs cotés, montés par univers/ecrans.js */
.mb-lay{display:flex;gap:28px;align-items:flex-start;width:1200px;box-sizing:border-box;padding:24px;background:#F3EEE6;color:#131116;font-family:Inter,system-ui,sans-serif;font-size:14px}
.mb-fig{margin:0;flex:none}
.mb-fig figcaption{height:20px;margin-bottom:8px;font:500 12px/20px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#5E5862}
.mb-ph{position:relative;width:375px;height:667px;border-radius:28px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px rgba(94,88,98,.45);transform:translateZ(0)}
.mb-ph .app{border-radius:0}
.mb-raw i{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:1px dashed #b3aea7;border-radius:4px;color:#5E5862;font:500 11px/1.1 "IBM Plex Mono",monospace;text-align:center;overflow:hidden}
.mb-lay.d{display:block}
.mb-lay.d .mb-ph{zoom:.8;width:1440px;height:900px;border-radius:14px;margin-bottom:28px}
.mb-lay.d .mb-raw i{font-size:13px;border-color:#8f8a83}
.mb-spec{flex:1;min-width:0}
.mb-spec h3{margin:0 0 4px;font:700 20px/1.2 "Space Grotesk",system-ui,sans-serif;letter-spacing:-.02em;color:#131116}
.mb-spec p{margin:0 0 14px;color:#131116;line-height:1.5}
.mb-spec table{width:100%;border-collapse:collapse}
.mb-spec td{padding:6px 0;border-top:1px solid rgba(94,88,98,.25);vertical-align:top;font-size:13px;line-height:1.4;color:#131116}
.mb-spec td:first-child{width:36%;padding-right:10px;font:500 12px/1.5 "IBM Plex Mono",monospace;color:#5E5862}
.mb-spec code{font:12px "IBM Plex Mono",monospace;color:#9A3410}
`;

const fig = (cap, html) => `<figure class="mb-fig"><figcaption>${cap}</figcaption>${html}</figure>`;
const spec = (title, lead, rows) =>
  `<div class="mb-spec"><h3>${title}</h3><p>${lead}</p><table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table></div>`;

const card = (o) => `<!-- @dsCard group="${o.desk ? 'Site app' : 'Layouts'}" width=1200 height=${o.desk ? 1656 + o.rows.length * 31 : o.h ?? 744} subtitle="${o.subtitle}" -->
<meta charset="utf-8">
<link rel="stylesheet" href="../../univers/${o.desk ? 'ordinateur' : 'ecran'}.css">
<link rel="stylesheet" href="../../components/bundle.css">
<div class="mb-lay${o.desk ? ' d' : ''}">${fig('Structure', '<div class="mb-ph mb-raw" id="cotes"></div>') + fig('Interface', '<div class="mb-ph" id="ecran"></div>')}${spec(o.title, o.lead, o.rows)}</div>
<script src="../../univers/ecrans.js"></script>
<script>MoodEcran('${o.id}')</script>
`;

const L = [];

L.push({
  id: 'LayoutAppShell', title: 'Cadre de l’app', subtitle: 'En-tête, zone d’écran, barre d’onglets',
  summary: 'Le cadre commun à tous les écrans : en-tête fixe de 130 px (marque + afficheur LCD), zone d’écran qui défile, barre de 5 onglets de 58 px.',
  lead: 'Trois bandes fixes. Seule la zone du milieu défile ; l’en-tête et la barre d’onglets ne bougent jamais, quel que soit l’univers.',
  rows: [
    ['En-tête <code>.top</code>', '130 px fixe. Padding 6 / 14 / 8. Ligne de marque 24 px : vumètre 20 px, <code>wordmark-header</code>, logo de l’univers 20 px, puis bouton « ? » 22 px à droite.'],
    ['Afficheur <code>.lcd</code>', '86 px, arrondi 10. Énergie du mood + bpm (22 px), nom du mood (24 px, une ligne), oscilloscope 38 px.'],
    ['Au défilement <code>.top.compact</code>', 'Dès 40 px, l’afficheur passe de 86 à 48 px et l’oscilloscope disparaît. Il revient en haut de l’écran.'],
    ['Écran <code>.screen</code>', 'Flexible, défile. Padding 12 / 14 / 16 : 14 px de marge latérale partout.'],
    ['Onglets <code>.tabbar</code>', '58 px + safe-area bas. 5 onglets de 58 px min : icône 20 px, libellé 9 px. Actif = <code>accent</code>.'],
    ['Mini-lecteur <code>.player</code>', '56 px, posé au-dessus des onglets quand un titre joue (appli iPhone, Apple Music).'],
    ['Mobile ≤ 520 px', 'Plein écran, sans coins ; en-tête décalé de <code>safe-area-inset-top</code>.'],
    ['Au-delà de 520 px', 'Plus de cadre de téléphone : l’app occupe la fenêtre. Dès 960 px, voir LayoutDesktopMoods.'],
    ['Univers', 'Changent fonds, LCD et couleurs. Jamais les hauteurs.'],
  ],
});

L.push({
  id: 'LayoutIntro', title: 'Présentation', subtitle: 'Premier lancement, étape 1',
  summary: 'L’écran de bienvenue en plein écran au premier lancement : titre, chiffres, oscilloscope, trois étapes et les boutons d’entrée.',
  lead: 'Plein écran, sans en-tête ni onglets. Le contenu est centré verticalement ; un seul bouton principal, puis deux raccourcis.',
  rows: [
    ['Carte <code>.intro-card</code>', 'Plein écran, padding 60 / 16 / 18, contenu centré. Fermer « × » en haut à droite.'],
    ['Titre <code>.i-title</code>', 'Police d’affichage de l’univers, 72 % de sa taille.'],
    ['Oscilloscope', '96 px. Code et nom du mood qui défilent.'],
    ['Étapes <code>.i-steps</code>', '3 lignes de 54 px, pastille numérotée 34 px.'],
    ['Bandeau', 'Pleine largeur (marges −16), défile ; figé si « Réduire les animations ».'],
    ['Actions <code>.i-cta</code>', 'Un seul <code>.btn.play</code>, 42 px, pleine largeur : « Entrer dans la Mood Box ». Dessous, « Créer un MoodMix » et « Surprise ».'],
  ],
});

L.push({
  id: 'LayoutUniversePicker', title: 'Choix de l’univers', subtitle: 'Premier lancement, étape 2',
  summary: 'La liste des 10 univers proposée juste après la présentation : une ligne de 50 px par univers, lettre sur fond LCD, nom, sous-titre et nuancier.',
  lead: 'Plein écran, aligné en haut. Toucher une ligne mène à l’étape 3, aux couleurs de cet univers.',
  rows: [
    ['Carte <code>.i-pick</code>', 'Plein écran, padding haut 56 (48 + safe-area sur mobile), aligné en haut.'],
    ['Ligne <code>.i-u</code>', '50 px, gap 6. Pastille lettre 38 px sur fond <code>lcd</code>, nom 14 px, sous-titre 11,5 px, nuancier 42 × 22.'],
    ['Survol / focus', 'Contour intérieur 2 px <code>accent</code>.'],
    ['Défilement', '10 lignes = 560 px : la liste défile sur les petits écrans, le titre reste en haut du flux.'],
  ],
});

L.push({
  id: 'LayoutMoodsGrid', h: 845, title: 'Moods (accueil)', subtitle: 'Cartes du jour, quiz, univers, grille 2 colonnes',
  summary: 'L’écran d’accueil : cartes du jour (histoire, anniversaires, quiz), onglets d’univers qui défilent à l’horizontale, titre de l’univers, grille de 10 moods en 2 colonnes, liens vers MoodMix, Ma sélection et Ma collection.',
  lead: 'Les cartes du jour d’abord, puis les onglets d’univers et 10 cartes en 2 colonnes. Les pochettes sont carrées ; le texte des cartes a une hauteur fixe pour aligner la grille.',
  rows: [
    ['Cartes du jour <code>.hj-duo</code>', 'Histoire à gauche, anniversaires à droite, gouttière 8. Vignette 30 px et libellé 12 px sur une ligne, titre 14 px dessous. Seule, une carte prend toute la largeur : vignette 72 px, titre 17 px. Couleurs propres à chaque carte, les mêmes dans tous les univers.'],
    ['Quiz <code>.qz-card</code>', 'Pleine largeur sous les deux cartes, fond #7c8cff, prochain vinyle à gagner en 44 px. Une fois fait : « Prochain quiz demain », et la carte mène à la collection.'],
    ['Onglets <code>.rows</code>', '46 px, défilent à l’horizontale bord à bord. Pilule <code>pill-h</code> 34 px, actif = <code>accent</code>.'],
    ['Titre <code>.rowtitle</code>', '26 px, 20 px, une ligne : le nom de l’univers.'],
    ['Grille <code>.grid</code>', '2 colonnes égales, gouttière 10 px. 10 cartes par univers.'],
    ['Carte <code>.card</code>', 'Pochette carrée (canvas) + bloc texte fixe 56 px : nom 13 px une ligne, jauge d’énergie + bpm 9,5 px mono (« à venir » si vide). Arrondi <code>rec-radius</code> + 4.'],
    ['Pied <code>.home-more</code>', 'Liens pleine largeur « Créer un MoodMix », « Ma sélection » et « Ma collection » : icône 18 px, titre + sous-titre, chevron. « Ma collection » montre le vinyle choisi, 34 px.'],
    ['Pression', 'Carte à 98 %, sans délai.'],
  ],
});

L.push({
  id: 'LayoutMoodPage', h: 860, title: 'Page d’un mood', subtitle: 'Barre de retour, pochette, actions, titres',
  summary: 'La page détail d’un mood : barre de retour collante, grande pochette 2:1, nom, description, jauge d’énergie, actions Playlist, Au hasard, Favori, Partager et Filtrer, puis la liste des titres.',
  lead: 'Arrive en glissant depuis la droite. La barre de retour reste collée en haut de la zone d’écran pendant le défilement.',
  rows: [
    ['Retour <code>.navbar</code>', '48 px, collée en haut (<code>sticky</code>), fond panneau. Pilule retour 34 px avec le nom de l’écran précédent, titre de l’univers à côté.'],
    ['Pochette <code>.ps-cover</code>', 'Carrée, 70 % de la largeur, la même partout ; le disque, à peine plus petit, en sort à moitié. C’est le vinyle choisi dans la collection, ou un disque noir à l’étiquette du mood tant qu’aucun n’est gagné.'],
    ['Nom <code>.pname</code>', '56 px fixes : 24/28, deux lignes max, police d’affichage de l’univers.'],
    ['Description', '36 px fixes : 13/18, deux lignes max. Puis jauge d’énergie + bpm, 16 px.'],
    ['Actions <code>.pact</code>', 'Boutons de 40 px, gouttière 8. « Playlist » (<code>.btn.play</code>) n’apparaît que si la playlist existe sur l’appli choisie. Sinon « Titre au hasard » prend sa place et sa couleur. Puis trois carrés de 42 px : Favori, Partager, Filtrer.'],
    ['Écouter ici <code>.ici</code>', 'Site seulement. Bouton <code>.btn</code> 40 px et note 12/16 : quel lecteur, et qu’il ne se charge qu’au clic. Avec Apple Music, sur tous les moods ; avec Spotify, si la playlist existe ; avec Deezer, jamais.'],
    ['Titres <code>.tl</code>', 'Lignes de 50 px : numéro 30 px en police LCD, titre 13 px + artiste 11,5 px, cœur 36 px, bouton lecture <code>play</code> 32 px. Toute la ligne lance le titre ; le cœur garde sa propre zone de 44 px.'],
    ['Petits iPhone', 'Sous 385 px de large, gouttière 6 et boutons sans interlettrage pour garder « Playlist » et « Au hasard » entiers.'],
  ],
});

L.push({
  id: 'LayoutMoodMixEvent', title: 'MoodMix · occasion', subtitle: 'Choix de l’évènement',
  summary: 'Première étape de MoodMix : fil des étapes, titre, phrase d’aide, derniers mix, puis 20 occasions rangées en cinq catégories, en grille de 2 colonnes.',
  lead: 'Toucher une occasion passe directement aux questions. Le liseré coloré à gauche reprend la couleur de l’univers dominant.',
  rows: [
    ['Étapes <code>.mx-steps</code>', '28 px, sur les trois écrans : 1 Occasion, 2 Toi, 3 Ton mix. Pastille 18 px ; l’étape en cours en <code>accent</code>, les faites en <code>ink</code>. Dans Club, cases carrées et chiffre d’afficheur.'],
    ['Titre <code>.mx-title</code>', '21 px, deux lignes max (2,5 em fixes). Sous-titre <code>.mx-sub</code> en dessous.'],
    ['Catégorie <code>.mx-cat</code>', 'Libellé mono 11 px majuscules, marge 14 / 8.'],
    ['Grille <code>.mx-grid</code>', '2 colonnes, gouttière 8 (3 colonnes au-delà de 760 px hors cadre).'],
    ['Occasion <code>.mx-ev</code>', '78 px : nom 13 px une ligne, aide 11 px deux lignes. Pas de jauge d’énergie sur mobile. Liseré gauche 5 px <code>--ec</code>.'],
    ['Derniers mix', 'Au-dessus des catégories, seulement s’il y en a.'],
  ],
});

L.push({
  id: 'LayoutMoodMixTiles', title: 'MoodMix · questions 1 et 3', subtitle: 'Énergie, puis tubes ou pépites',
  summary: 'Les questions 1 (énergie) et 3 (tubes ou pépites) de MoodMix : trois tuiles, une seule réponse. La réponse fait avancer.',
  lead: 'Les deux écrans sont construits pareil. Toucher une tuile passe à la suite. À la question 3, la réponse lance le mix.',
  rows: [
    ['Rappel <code>.mx-evline</code>', '24 px : nom de l’occasion et lien « Changer ».'],
    ['Compteur <code>.mx-qcount</code>', '16 px, mono 11 px majuscules, <code>accent</code>.'],
    ['Tuiles <code>.mx-tiles</code>', '2 colonnes, gouttière 8. Tuile 86 px, bord 2 px, arrondi <code>rec-radius</code> + 8. Choisie : bord et fond <code>accent</code>.'],
    ['Question 1', 'Pour régler l’énergie du mix : « Ça reste posé », « Ni trop, ni trop peu », « Ça monte fort ».'],
    ['Question 3', 'Pour doser tubes et pépites. Toujours posée : aucun mix ne part avant la troisième réponse.'],
    ['Retour sur une question', 'La réponse reste choisie et la barre du bas apparaît : « Question suivante », ou « Générer le MoodMix » à la question 3.'],
    ['Attente <code>.mx-gen</code>', 'Après la question 3 : trois ondes et « Mixage en cours… », 1,2 s.'],
  ],
});

L.push({
  id: 'LayoutMoodMixQuestion', title: 'MoodMix · question 2, les styles', subtitle: '51 styles, 7 au plus',
  summary: 'La question 2 de MoodMix : 51 styles de musique en pilules, rangés par famille, 7 au plus, avec une barre d’action collée en bas.',
  lead: 'La seule question à choix multiple. Elle attend « Question suivante ». Sans choix, la Mood Box décide.',
  rows: [
    ['Famille <code>.mx-cat</code>', 'Libellé mono 11 px majuscules, marge 14 / 8.'],
    ['Styles <code>.mx-genres</code>', 'Pilules <code>.rowtab</code> de 34 px, gouttière 8, retour à la ligne. Choisi : <code>accent</code>.'],
    ['Limite', '7 styles. Une fois atteinte, les autres pilules passent à 40 % d’opacité.'],
    ['Barre <code>.mx-gobar</code>', 'Collée en bas de l’écran. Un seul bouton, pleine largeur : « Laisser faire la Mood Box » sans choix, « Question suivante · 2/7 » dès un style.'],
    ['Au toucher', 'L’écran ne remonte pas : la liste garde son défilement.'],
  ],
});

L.push({
  id: 'LayoutMoodMixResult', title: 'MoodMix · résultat', subtitle: 'Chiffres, courbe, moods, liste',
  summary: 'Le résultat d’un MoodMix : nom et trois chiffres, courbe d’énergie, répartition par univers, moods utilisés, playlist Spotify la plus proche, quatre actions, puis les 100 titres.',
  lead: 'Le haut résume le mix, la liste des 100 titres suit. L’écran prend les couleurs de l’univers dominant.',
  rows: [
    ['En-tête <code>.mx-rhead</code>', '« Ton MoodMix », le nom, puis trois chiffres <code>.mx-stats</code> : 100 titres, durée, nombre de moods.'],
    ['Courbe <code>.mx-curve</code>', '84 px, arrondi 10. Libellé « Énergie au fil du mix ».'],
    ['Barre <code>.mx-bar</code>', '10 px, segments au prorata des univers, gouttière 2. Légende dessous, 18 px.'],
    ['Moods <code>.mx-comp</code>', 'Une seule rangée de pilules de 28 px, du mood le plus présent au moins présent. Ce qui ne tient pas est masqué. Chacune ouvre son mood.'],
    ['Playlist Spotify <code>.mx-sp</code>', 'Seulement si l’appli choisie est Spotify. « Écouter sur Spotify », <code>.btn.play</code> 40 px pleine largeur, et une note 12/16 centrée qui nomme la playlist ouverte : celle qui partage le plus de titres avec le mix. Sous 7 titres communs, ni bouton ni note.'],
    ['Actions <code>.mx-do</code>', 'Quatre boutons de 40 px sur deux rangées : « Partager ce mix », « Garder », « Autre tirage », « Modifier ». Sans bouton Spotify, « Partager ce mix » passe en <code>accent</code>.'],
    ['Liste <code>.mx-list</code>', 'Lignes de 46 px : numéro, point de la couleur de l’univers, titre, artiste · mood, cœur, lecture 32 px.'],
  ],
});

L.push({
  id: 'LayoutSearch', title: 'Recherche', subtitle: 'Champ, moods puis titres',
  summary: 'L’onglet Recherche : champ de saisie de 40 px, puis deux groupes de résultats, les moods (ligne avec mini-pochette) et les titres.',
  lead: 'Les résultats se mettent à jour à la frappe. Les moods passent avant les titres ; chaque groupe a son libellé.',
  rows: [
    ['Champ <code>.field</code>', '40 px, arrondi 10, IBM Plex Sans 16 px (en dessous, iOS zoome la page), pleine largeur, marge basse 10.'],
    ['Libellé <code>.res-h</code>', 'Mono 10 px majuscules, <code>ink-soft</code>.'],
    ['Mood <code>.mrow</code>', '56 px : mini-pochette 40 px arrondi 6, nom 13 px, univers 12 px. Ouvre la page du mood.'],
    ['Titre <code>.tl</code>', 'Même ligne que sur la page mood (50 px), artiste · mood en sous-titre.'],
    ['Vide', 'Sans saisie : « Tape au moins deux lettres : un mood, un artiste ou un titre. » Sans résultat : « Rien trouvé pour… ».'],
  ],
});

L.push({
  id: 'LayoutSurprise', title: 'Surprise', subtitle: 'Un titre au hasard, carte unique',
  summary: 'L’onglet Surprise : une seule carte avec la pochette du mood, le titre tiré au hasard, l’artiste et les actions Écouter / Relancer.',
  lead: 'Un écran, une carte, une décision. « Un autre » relance le tirage sans quitter l’écran.',
  rows: [
    ['Carte <code>.sp-card</code>', 'Arrondi <code>rec-radius</code> + 8, ombre portée. Pochette carrée et vinyle, à 14 px du bord.'],
    ['Corps <code>.sp-body</code>', '150 px fixes, padding 12 / 14 / 14 : origine 16 px mono, titre 60 px (24/30, deux lignes), artiste 20 px.'],
    ['Actions <code>.sp-actions</code>', 'Grille 2 colonnes, gouttière 8 : « Écouter » sur toute la largeur, puis deux secondaires.'],
    ['Aide <code>.sp-hint</code>', '34 px, 12 px <code>ink-soft</code>.'],
  ],
});

L.push({
  id: 'LayoutSettings', h: 874, title: 'Settings', subtitle: 'Page ouverte depuis le Profil',
  summary: 'La page Settings, ouverte depuis l’onglet Profil : langue, plateforme d’écoute, histoire du jour, anniversaires d’artistes, quiz, interfaces d’univers, puis affichage.',
  lead: 'Sept sections titrées en mono, dans cet ordre : Langue, Écouter sur, L’histoire du jour, Anniversaires d’artistes, Le quiz du jour, Interface, Affichage. L’app suit la langue du téléphone tant qu’aucun drapeau n’a été touché. L’interface suit l’univers exploré par défaut ; en choisir une la fige.',
  rows: [
    ['Section <code>.st-h</code>', 'Mono 10 px majuscules +0.12em, <code>ink-soft</code>, marge 4 / 8.'],
    ['Langue <code>.pf-seg.lg</code>', '3 boutons <code>.btn</code>, drapeau dessiné 21 × 14 (rayon 2, filet noir à 28 %) et nom de la langue dans sa langue. Par défaut celle du téléphone, anglais si l’app ne la connaît pas. Changement immédiat ; prévoir 25 % de place en plus pour l’espagnol.'],
    ['Plateforme <code>.pf-seg</code>', '3 boutons <code>.btn</code> 40 px, gouttière 8 ; le choisi en <code>accent</code>. Sur le site, choisir Apple Music ou Spotify ouvre la feuille de connexion.'],
    ['Compte Apple Music <code>.st-apple</code>', 'Site seulement, si Apple Music est choisi : « Connecter Apple Music », puis « Déconnecter Apple Music ». Marge 10 / 18. Voir LayoutDesktopSettings.'],
    ['Interfaces <code>.skins</code>', '2 colonnes, gouttière 10. « Suit l’univers » d’abord, puis chaque interface. Tuile 86 px : nuancier en haut, nom 30 px mono. Choisie : bord 2 px <code>accent</code>.'],
    ['Interrupteur <code>.toggle</code>', 'Ligne de 52 px, filets haut et bas. <code>.sw-btn</code> 50 × 30, pastille 24.'],
    ['Note <code>.st-note</code>', '12 px <code>ink-soft</code>. En pied : « Tes réglages sont gardés sur cet appareil » (ou « suivent ton compte » une fois connecté), liens Aide · Confidentialité, dans la langue de l’app.'],
  ],
});

L.push({
  id: 'LayoutSettingsNotifs', title: 'Settings · histoires et anniversaires', subtitle: 'Cartes, notifications, heures',
  summary: 'La suite de Settings : réglages de l’histoire du jour et des anniversaires d’artistes, sur l’accueil et en notification.',
  lead: 'Deux sections bâties pareil : afficher sur l’accueil, prévenir, puis l’heure. Les notifications n’existent que dans l’app iPhone.',
  rows: [
    ['Histoires <code>.hj-set</code>', 'Deux interrupteurs : carte sur l’accueil, notification (app iPhone seulement). Refus d’iOS : l’interrupteur reste éteint et une note dit où l’autoriser.'],
    ['Rythme <code>.hj-time</code>', '1, 2 ou 3 histoires par jour (<code>.pf-seg</code>), puis une ligne par histoire : libellé 14 px, champ d’heure natif 112 × 40. Caché si tout est éteint.'],
    ['Anniversaires', '« Afficher sur l’accueil » et « Me prévenir le jour J », puis l’heure de la notification. Une par jour au plus, pour les styles choisis dans le Profil ; sans choix, tous les styles.'],
    ['Quiz', 'Un seul interrupteur : « Afficher sur l’accueil ». Pas de notification.'],
    ['Au toucher', 'La notification d’anniversaire ouvre le mood sur le morceau cité, surligné. Celle de l’histoire ouvre l’histoire.'],
  ],
});

L.push({
  id: 'LayoutLibrary', title: 'Ma sélection', subtitle: 'Favoris, mixes et écoutes',
  summary: 'L’écran « Ma sélection », ouvert depuis l’accueil ou le Profil : moods favoris, titres favoris, mixes gardés et écoutes récentes.',
  lead: 'Quatre groupes toujours dans le même ordre. Sans compte, tout reste sur l’appareil ; connecté, tout suit sur les autres.',
  rows: [
    ['Retour', 'Même <code>.navbar</code> 48 px que la page mood. Le libellé reprend l’écran d’origine.'],
    ['Moods favoris <code>.mrow</code>', '56 px : mini-pochette 40 px, nom, univers.'],
    ['Titres favoris <code>.tl</code>', 'Lignes de 50 px, sans numéro : titre, puis artiste · mood.'],
    ['Mixes <code>.mix-row</code>', '56 px, croix de suppression à droite.'],
    ['Écoutés récemment', 'En dernier, avec « Effacer » à droite s’il y a un historique.'],
    ['Vide', 'Chaque groupe vide dit quoi faire : « Touche le cœur à côté d’un titre. »'],
  ],
});

L.push({
  id: 'LayoutPlatformPicker', title: 'Choix de l’appli', subtitle: 'Premier lancement, étape 3',
  summary: 'La dernière étape de l’entrée : choisir Apple Music, Spotify ou Deezer, aux couleurs de l’univers choisi.',
  lead: 'Trois boutons de même poids : aucune appli n’est mise en avant. « Plus tard » laisse entrer sans choisir.',
  rows: [
    ['Carte <code>.i-app</code>', 'Plein écran, contenu centré, fond et titre de l’univers choisi.'],
    ['Applis <code>.pf-btn</code>', '48 px, 13 px, gouttière 8. Celle déjà choisie passe en <code>accent</code>.'],
    ['Ensuite', 'Sur le site, Apple Music et Spotify proposent aussitôt de connecter le compte : LayoutAppleConnect, LayoutSpotifyConnect. Rien pour Deezer.'],
    ['Pied <code>.i-next</code>', 'Deux boutons discrets de 42 px : « Changer d’univers », « Plus tard ».'],
  ],
});

L.push({
  id: 'LayoutProfile', title: 'Profil', subtitle: 'Compte, goûts, réseaux, idées',
  summary: 'L’onglet Profil : compte, accès à Ma sélection, à Ma collection et aux Settings, puis goûts, réseaux sociaux et idées. Dans l’app iPhone à partir de la 1.2.',
  lead: 'Rien n’est obligatoire et rien n’est envoyé : le profil reste sur l’appareil. Les réseaux sont de simples liens, sans connexion.',
  rows: [
    ['Lignes <code>.lib-link</code>', '56 px, icône 20 px, titre + sous-titre, chevron. « Ma collection » montre le vinyle choisi, 34 px. « L’app iPhone » n’apparaît que sur le site.'],
    ['Section <code>.pr-sec</code>', 'Titre 17/22 en gras, marge haute 20.'],
    ['Goûts <code>.tastes</code>', 'Pilules <code>pill-h</code> 34 px à choix multiple, gouttière 8 : 62 styles de musique rangés par famille (<code>src/data/styles.ts</code>). Ils passent en premier dans l’histoire du jour et les anniversaires.'],
    ['Réseaux <code>.net</code>', 'Libellé 76 px, champ 40 px, lien « Voir » quand le pseudo est valide.'],
    ['Idées', 'Zone de texte 112 px min, puis bouton 48 px « Envoyer par e-mail ». Le message s’ouvre dans l’appli e-mail.'],
  ],
});

L.push({
  id: 'LayoutProfileTastes', title: 'Profil · styles de musique', subtitle: '62 styles par famille, choix multiple',
  summary: 'La suite du Profil : les 62 styles de musique en pilules, rangés par famille, puis les artistes du moment.',
  lead: 'Mêmes pilules et mêmes familles que dans MoodMix, avec une liste plus longue et sans limite de nombre. Le choix est gardé aussitôt.',
  rows: [
    ['Styles <code>.tastes</code>', 'Pilules <code>.rowtab</code> de 34 px, gouttière 8, retour à la ligne. Choisi : <code>accent</code>.'],
    ['Famille <code>.mx-cat</code>', 'Libellé mono 11 px majuscules, marge 14 / 8.'],
    ['Effet', 'Histoires, anniversaires et questions du quiz de ces styles passent en premier ; les notifications d’anniversaire s’y limitent.'],
    ['Artistes du moment', 'Champ libre de 40 px, 200 caractères.'],
  ],
});

L.push({
  id: 'LayoutPlayer', title: 'Lecteur', subtitle: 'Appli iPhone, Apple Music',
  summary: 'Le grand lecteur, ouvert depuis le mini-lecteur posé au-dessus des onglets : pochette du mood, titre, position, commandes et titres à suivre.',
  lead: 'Seulement dans l’appli iPhone avec Apple Music. Il se ferme en glissant vers le bas, sans couper la musique.',
  rows: [
    ['Mini-lecteur <code>.player</code>', '56 px, au-dessus des onglets : titre 14/19, artiste 12/16, précédent, pause, suivant, fermer (44 px chacun). Filet de progression 2 px en haut.'],
    ['Feuille <code>.ps</code>', '92 % de la hauteur au plus. Monte en 0,44 s, <code>cubic-bezier(.32,.72,0,1)</code>.'],
    ['Pochette <code>.ps-cover</code>', 'Carrée, 70 % de la largeur, celle du mood, jamais celle de l’album ; le disque, à peine plus petit, en sort à moitié. C’est le vinyle choisi dans la collection, ou un disque noir à l’étiquette du mood tant qu’aucun n’est gagné. Ici, il tourne avec la musique (4 s par tour) et s’arrête en pause.'],
    ['Position <code>.ps-time</code>', 'Piste de 4 px, poignée 16 px, zone tactile 44 px. Temps en mono, chiffres tabulaires.'],
    ['Commandes <code>.ps-ctl</code>', 'Trois zones de 56 px, gouttière 24. Lecture 40 px, les autres 28 px.'],
    ['À suivre <code>.ps-next</code>', 'Lignes de 52 px, 30 titres au plus.'],
  ],
});

L.push({
  id: 'LayoutMiniPlayer', title: 'Mini-lecteur', subtitle: 'Appli iPhone, Apple Music',
  summary: 'La barre de lecture posée au-dessus des onglets dès qu’un titre joue dans l’app iPhone.',
  lead: 'Elle monte de derrière les onglets et reste là sur tous les écrans. La toucher ouvre le grand lecteur.',
  rows: [
    ['Barre <code>.player</code>', '56 px. Titre 14/19, artiste 12/16, puis précédent, pause, suivant, fermer : 44 px chacun.'],
    ['Avancement <code>.pl-bar</code>', 'Filet de 2 px en haut de la barre.'],
    ['Message <code>.toast</code>', 'Vinyle gagné en ouvrant le compte Instagram : message sombre 15/20 au-dessus de la barre, annoncé par le lecteur d’écran, puis effacé.'],
    ['Dans la liste', 'Le bouton du titre en cours devient une pause.'],
    ['Mouvement', 'Monte en 0,36 s, redescend en 0,32 s.'],
  ],
});

L.push({
  id: 'LayoutAppleConnect', title: 'Connexion Apple Music', subtitle: 'Site seulement, après le choix de l’appli',
  summary: 'La feuille qui propose de connecter Apple Music sur le site, juste après avoir choisi cette appli.',
  lead: 'Toujours facultative : « Plus tard » laisse écouter des extraits. La feuille ne revient pas si le compte est déjà connecté.',
  rows: [
    ['Feuille <code>.pf-sheet</code>', 'Le modèle commun : titre 22 px, phrase 13 px, action, bouton discret, note.'],
    ['Phrase <code>.pf-sub</code>', 'Dit ce qu’on y gagne et ce qui se passe sans : titres entiers avec l’abonnement, extraits sinon.'],
    ['Action <code>.btn.play</code>', '48 px, « Se connecter ». « Chargement… » tant que le lecteur d’Apple n’est pas prêt. Ouvre une fenêtre d’Apple, dans le clic.'],
    ['Plus tard <code>.pf-cancel</code>', '40 px, discret. Échap, toucher à côté et glisser vers le bas font pareil.'],
    ['Note <code>.pf-note</code>', 'Mood Box ne voit pas le mot de passe. Devient le message d’état, annoncé au lecteur d’écran, si la connexion échoue.'],
    ['Connecté', 'La feuille se ferme seule.'],
    ['Se déconnecter', 'Dans Settings, sous le choix de l’appli.'],
  ],
});

L.push({
  id: 'LayoutSpotifyConnect', title: 'Connexion Spotify', subtitle: 'Site seulement, après le choix de l’appli',
  summary: 'La feuille qui propose de se connecter à Spotify sur le site, juste après avoir choisi cette appli.',
  lead: 'Même feuille que pour Apple Music, avec une différence : Spotify ne dit pas à la page si un compte est ouvert.',
  rows: [
    ['Action <code>.btn.play</code>', '48 px, « Se connecter ». C’est un lien : la page de connexion de Spotify s’ouvre dans un nouvel onglet.'],
    ['Au retour', 'La note devient « Une fois connecté, reviens dans cet onglet » et « Plus tard » devient « C’est fait ».'],
    ['Jamais', 'Écrire « Connecté » : on ne peut pas le savoir.'],
    ['Sans connexion', 'Le lecteur joue des extraits.'],
    ['Se déconnecter', 'Sur le site de Spotify : pas de bouton dans Settings.'],
  ],
});

L.push({
  id: 'LayoutWebPlayer', title: 'Lecteur du site · Apple Music', subtitle: 'Extrait et bouton « En entier »',
  summary: 'La barre de lecture sur le site avec Apple Music, sans compte connecté : elle joue un extrait et propose le titre entier.',
  lead: 'La même barre que dans l’app iPhone. Connecté avec un abonnement, « Extrait » et « En entier » disparaissent.',
  rows: [
    ['Barre <code>.player</code>', '56 px, posée au-dessus des onglets. La toucher ouvre le grand lecteur, voir LayoutPlayer.'],
    ['Extrait', '« Extrait · artiste » en 12/16, à la place de l’artiste seul. Toujours écrit : personne ne doit croire à une panne.'],
    ['En entier <code>.pl-ent</code>', 'Bouton <code>.btn</code>, seulement si se connecter donnerait le titre entier. Compte connecté sans abonnement : « Extrait » reste, le bouton part.'],
    ['Jusqu’à 480 px', '« En entier » prend la place de « précédent », qui reste dans le grand lecteur.'],
    ['Une seule musique', 'Lancer Apple Music ferme le lecteur Spotify, et inversement.'],
  ],
});

L.push({
  id: 'LayoutSpotifyDock', title: 'Lecteur du site · Spotify', subtitle: 'Lecteur de Spotify, au-dessus des onglets',
  summary: 'Le lecteur de Spotify posé au-dessus des onglets sur le site, après un clic sur « Écouter ici ».',
  lead: 'Il vient de Spotify et garde son apparence : on ne le redessine pas. Ici, sa place est marquée en pointillés.',
  rows: [
    ['Bandeau <code>.spdock</code>', 'Fond panneau, padding 8 / 12, écart 10. 96 px de haut en tout, plus le filet.'],
    ['Lecteur <code>.spdock-in</code>', '80 px de haut, toute la largeur restante, arrondi 12.'],
    ['Fermer', 'Bouton <code>.btn.icon</code> de 42 px, à droite. Arrête la musique.'],
    ['Chargement', 'Rien n’est demandé à Spotify avant le clic : son lecteur peut poser des cookies, et la note le dit.'],
    ['États', '« Ouverture du lecteur Spotify… », puis le lecteur. En cas d’échec, une phrase qui cite les bloqueurs de publicité.'],
    ['Changement d’écran', 'La musique continue : le bandeau est hors de la zone qui défile.'],
  ],
});

L.push({
  id: 'LayoutShareSheet', title: 'Feuille Partager', subtitle: 'Story, lien, réseaux',
  summary: 'La feuille qui monte du bas pour partager un mood, un mix, une histoire, un anniversaire ou un score de quiz : aperçu de la story, trois actions, puis Facebook, X et WhatsApp. Dans l’app à partir de la 1.2.',
  lead: 'La story d’abord : c’est l’action principale. Le lien est copié au même moment, à coller avec le sticker Lien.',
  rows: [
    ['Feuille <code>.pf-sheet</code>', 'Padding 20 / 16 / 16, coins hauts arrondis, monte en 0,44 s. Même base pour toutes les feuilles.'],
    ['Vinyle à gagner <code>.sh-vy</code>', 'Vinyle 40 px et « Partage et gagne un vinyle », sous le titre. Le partage parti, la ligne devient « Vinyle gagné : Rayons n° 3 », avec le total et le prochain logo. Absente si le vinyle du jour est déjà pris, et pour un score de quiz.'],
    ['Ce qui compte', 'Story, lien envoyé, réseau. Copier le lien ou garder l’image ne donne rien.'],
    ['Aperçu <code>.sh-img</code>', '104 px de large, 9:16 : la vraie image de la story.'],
    ['Actions <code>.sh-acts</code>', 'Trois boutons de 48 px, gouttière 12. « Story Instagram » en <code>accent</code>.'],
    ['Réseaux <code>.sh-nets</code>', 'Trois boutons de 40 px, gouttière 8. Ils partagent le lien.'],
    ['Annuler', '40 px, sans fond, toujours en dernier.'],
  ],
});

L.push({
  id: 'LayoutAccountSheet', title: 'Connexion par e-mail', subtitle: 'E-mail, puis code à 6 chiffres',
  summary: 'La feuille de connexion : une adresse e-mail, puis un code à 6 chiffres. Pas de mot de passe.',
  lead: 'Un champ et un bouton par étape. Le compte est facultatif : « Annuler » est toujours là.',
  rows: [
    ['Champ e-mail', '40 px, texte 16 px, clavier e-mail.'],
    ['Champ code <code>.ac-code</code>', '52 px, 24 px centré, interlettrage 0.3em. iOS propose le code reçu.'],
    ['Erreur <code>.ac-err</code>', '16 px réservés : rien ne bouge quand un message apparaît.'],
    ['Action <code>.ac-go</code>', '48 px, pleine largeur, <code>accent</code>.'],
  ],
});

const HJ = ['Dans l’app', 'La carte de l’accueil est dans LayoutMoodsGrid, les réglages dans LayoutSettingsNotifs. 33 histoires, dans <code>src/data/histoires.ts</code>.'];
L.push({
  id: 'LayoutStory', title: 'Histoire du jour · ouverture', subtitle: 'Plein écran, une minute',
  summary: 'La première page de l’histoire du jour : plein écran, pochette vivante, titre de l’anecdote. Une minute de lecture, cinq pages.',
  lead: 'Une anecdote de l’histoire de la musique, à lire en une minute et à finir par un morceau. Les couleurs viennent de l’histoire, pas de l’univers.',
  rows: [
    ['Progression <code>.hj-seg</code>', 'Un trait de 3 px par page, gouttière 5. À venir : 28 % d’opacité.'],
    ['Haut <code>.hj-top</code>', '44 px : « L’histoire du jour · style » à gauche, fermer à droite (zone de 44 px).'],
    ['Titre <code>.hj-title</code>', 'Space Grotesk 700, 39/41 ; 33/35 si l’écran fait moins de 740 px de haut.'],
    ['Navigation', 'Toucher le tiers gauche recule, le reste avance. Glisser de côté aussi. Glisser vers le bas ferme.'],
    ['Rotation', 'Une à trois histoires par jour, à l’heure choisie. D’abord les styles du Profil, jamais deux fois la même tant qu’il en reste.'],
    HJ,
  ],
});

L.push({
  id: 'LayoutStoryPage', title: 'Histoire du jour · page', subtitle: 'Un visuel animé, un texte entier',
  summary: 'Une page de l’histoire du jour : un seul visuel animé, une accroche et un paragraphe affiché d’un bloc.',
  lead: 'Le visuel bouge, le texte jamais. Le texte change de place d’une page à l’autre : en bas, en haut, ou de part et d’autre du visuel.',
  rows: [
    ['Visuel <code>.hj-art</code>', 'Dessin SVG propre à la page (<code>src/ui/dessins.ts</code>), ou l’un des 12 passe-partout : voir Dessins. Un seul mouvement. Il peut déborder de l’écran.'],
    ['Accroche <code>.hj-h</code>', 'Space Grotesk 700, 30/34 (26/30 sur petit écran). Une année seule passe à 112 px (88 sur petit écran).'],
    ['Texte <code>.hj-p</code>', 'IBM Plex Sans 20/29 (18/25 sur petit écran). Tout le paragraphe d’un coup.'],
    ['Place', '<code>bas</code>, <code>haut</code> ou <code>partage</code>. Jamais deux pages de suite à la même place.'],
    ['Couleurs', 'Fond et encre par page, francs et contrastés. Pas de dégradé.'],
    ['Animations réduites', 'Le dessin reste fixe ; l’histoire se lit pareil.'],
    ['Faits', 'Chaque fait est recoupé dans les sources citées en dernière page.'],
  ],
});

L.push({
  id: 'LayoutStoryEnd', title: 'Histoire du jour · fin', subtitle: 'Le morceau, le mood, le partage',
  summary: 'La dernière page de l’histoire du jour : le morceau à écouter, le mood où il se trouve, le partage et l’histoire suivante.',
  lead: 'L’histoire mène à la musique : le morceau est la seule action colorée.',
  rows: [
    ['Morceau <code>.hj-row</code>', 'Bloc de 12 px de marge : titre 17/22, artiste 14/18, lecture 44 px. Tout le bloc lance le titre.'],
    ['Boutons <code>.hj-act</code>', '« Voir le mood » et « Partager », 46 px, gouttière 8.'],
    ['Suite <code>.hj-more</code>', '« Lire une autre histoire › », 44 px, sans fond.'],
    ['Sources', '14/20, centrées, toujours affichées.'],
    ['Page sombre <code>.sombre</code>', 'Morceau et boutons passent en clair.'],
    ['Partage', 'Même feuille que LayoutShareSheet, avec le titre de l’histoire sur l’image.'],
  ],
});

L.push({
  id: 'LayoutBirthdays', title: 'Anniversaires du jour', subtitle: 'Feuille ouverte depuis l’accueil',
  summary: 'La feuille des anniversaires : les artistes nés ce jour, leur âge sur l’étiquette d’un vinyle, et un morceau à lancer pour chacun.',
  lead: 'Ouverte depuis la carte jaune de l’accueil. Les jours sans anniversaire, la carte n’apparaît pas.',
  rows: [
    ['Ligne <code>.an-l li</code>', '62 px : vinyle 46 px, nom 15/20, groupe · morceau 13/17, partager, lecture. Le vinyle et le nom ouvrent la fiche de l’artiste ; le bouton lecture lance le morceau.'],
    ['Vinyle <code>.vinyle</code>', 'Bougie allumée, âge écrit sur l’étiquette. Cinq couleurs, dans l’ordre des lignes : #ff5a3d, #ffd23f, #9cc2ff, #8ef0d0, #f0a6ff.'],
    ['Ordre', 'Les styles du Profil d’abord, puis les autres.'],
    ['Carte de l’accueil <code>.hj-card.anniv</code>', 'Fond #ffd23f, encre #1b1d1f, vinyle sans âge. « … fête ses 76 ans, et 4 autres ».'],
    ['Données', 'Artistes vivants seulement (<code>src/data/anniversaires.ts</code>), à revérifier avant chaque version.'],
    ['Fermer', '40 px, sans fond, en dernier. La feuille se glisse aussi vers le bas.'],
  ],
});

L.push({
  id: 'LayoutArtistCard', title: 'Fiche d’un artiste', subtitle: 'Ouverte depuis les anniversaires',
  summary: 'La fiche d’un artiste : son vinyle, ses rôles, son parcours en deux ou trois phrases, des faits datés et ses morceaux dans Mood Box. Dans l’app iPhone à partir de la 1.4.',
  lead: 'Des faits sur la musique, rien sur la vie privée. Une ligne sans information n’apparaît pas : la fiche reste juste, même courte.',
  rows: [
    ['Haut <code>.fi-top</code>', 'Le vinyle de la ligne touchée, avec l’âge, puis le nom et les rôles.'],
    ['Parcours <code>.fi-p</code>', 'Deux ou trois phrases, quand il est écrit. Ici, il ne l’est pas encore.'],
    ['Faits <code>.fi-l</code>', 'Naissance, groupes, débuts, styles. Un groupe sans date de fin s’écrit « à partir de 1997 », jamais « depuis ».'],
    ['Dans Mood Box', '4 titres au plus, avec leur bouton lecture. Le morceau du jour en premier.'],
    ['Sources <code>.fi-s</code>', 'Wikidata, et Wikipédia quand il y a un parcours. Toujours affichées.'],
    ['Superposition', 'S’ouvre par-dessus les anniversaires ; « Retour » y ramène.'],
  ],
});

L.push({
  id: 'LayoutQuiz', title: 'Quiz du jour · question', subtitle: 'Trois questions, une fois par jour',
  summary: 'Une question du quiz du jour : le dessin animé d’une histoire, la question et trois réponses.',
  lead: 'Même format que l’histoire du jour, dans les couleurs de l’histoire d’où vient la question. On peut quitter et reprendre au même endroit.',
  rows: [
    ['Progression <code>.hj-seg</code>', 'Trois traits de 3 px, un par question.'],
    ['Dessin <code>.hj-art</code>', 'Prend la place qui reste, 110 px au moins. Il ne donne jamais la réponse.'],
    ['Réponses <code>.qz-a button</code>', '50 px au moins, gouttière 8, IBM Plex Sans 600 17/22, fond blanc à 72 %.'],
    ['Place gardée <code>.qz-e</code>', '76 px plus la hauteur du bouton : rien ne bouge quand l’explication arrive.'],
    ['Questions', '66 questions, deux par histoire, en trois langues (<code>src/data/quiz.ts</code>). Une seule par histoire et par jour ; les styles du Profil d’abord.'],
    ['Disponible', 'Sur le jukebox web, et dans l’app iPhone à partir de la 1.4.'],
  ],
});

L.push({
  id: 'LayoutQuizAnswer', title: 'Quiz du jour · réponse', subtitle: 'Bonne réponse et explication',
  summary: 'La même question une fois répondue : la bonne réponse, celle choisie, et une phrase d’explication.',
  lead: 'Se tromper apprend quelque chose : l’explication s’affiche dans tous les cas. Pas de rouge ni de vert.',
  rows: [
    ['Bonne réponse <code>.ok</code>', 'Fond encre, texte blanc, coche.'],
    ['Erreur <code>.ko</code>', 'Contour encre de 2 px, croix. La forme et le signe portent le sens, pas la couleur.'],
    ['Autre réponse <code>.nn</code>', 'Fond blanc à 35 %.'],
    ['Explication <code>.qz-e</code>', '15/21, commence par « Bien vu. » ou « Raté. ». Annoncée par le lecteur d’écran.'],
    ['Bouton', '« Question suivante », puis « Voir mon vinyle » à la troisième.'],
  ],
});

L.push({
  id: 'LayoutQuizResult', title: 'Quiz du jour · vinyle gagné', subtitle: 'Score, vinyle, prochain palier',
  summary: 'La fin du quiz : le score, le vinyle gagné, son nom et ce qu’il débloque.',
  lead: 'Finir le quiz donne toujours un vinyle, même sans bonne réponse. Trois sur trois : il est doré et le fond passe en Papier.',
  rows: [
    ['Titre <code>.hj-title</code>', '« Vinyle gagné », « Vinyle doré gagné » ou « Ta collection est complète ».'],
    ['Vinyle <code>.qz-w</code>', 'Le disque monte en tournant, une fois, en 0,9 s. Fixe avec « Réduire les animations ».'],
    ['Avancement', '« 27 vinyles sur 60 », puis ce qui vient d’être débloqué, ou le prochain palier.'],
    ['Boutons <code>.hj-act</code>', '« Ma collection » (« Récompenses » si quelque chose est débloqué) et « Partager ».'],
    ['Choix du vinyle', 'Le prochain qui manque, dans le même ordre pour tout le monde. Jamais tiré au sort.'],
  ],
});

L.push({
  id: 'LayoutCollection', title: 'Ma collection', subtitle: '60 vinyles à gagner',
  summary: 'La collection : 60 vinyles sans lien avec les moods, gagnés au quiz et en partageant.',
  lead: 'Écouter ne rapporte rien. Rien ne se perd, rien ne s’achète, aucune série de jours à tenir.',
  rows: [
    ['Compte <code>.vy-n</code>', '« 27 vinyles sur 60 » à gauche, prochain logo à droite. Barre de 6 px dessous, en <code>accent</code>.'],
    ['Récompenses <code>.vy-link</code>', 'Ligne vers l’écran Récompenses, avec le prochain logo.'],
    ['Façons de gagner <code>.vy-m</code>', 'Lignes de 52 px : quiz, histoire, anniversaire, mood, compte Instagram. Une fois faite : coche et « Gagné aujourd’hui ».'],
    ['Vinyle <code>.vy</code>', '4 colonnes, gouttière 14 / 12. Les gagnés d’abord. Toucher le choisit : contour <code>accent</code> de 2,5 px.'],
    ['À trouver <code>.vy-vide</code>', 'Rond en pointillés.'],
    ['Accès', 'Bas de l’accueil, Profil, et la carte du quiz une fois fait.'],
  ],
});

L.push({
  id: 'LayoutRewards', title: 'Récompenses', subtitle: 'Logos de l’app à débloquer',
  summary: 'Ce que la collection débloque : 16 logos de l’app, avec le nombre de vinyles qu’il faut.',
  lead: 'Tout est visible dès le départ, à 40 % d’opacité tant que c’est fermé. La condition est toujours écrite.',
  rows: [
    ['Prochain palier <code>.vy-next</code>', 'Bandeau #ffd23f, vignette 48 px : « Logo Sillon dans 3 vinyles ».'],
    ['Logos', '4 colonnes, coins à 23 %. De 3 à 60 vinyles, un nouveau logo tous les 4 environ. Seul l’iPhone peut les poser ; iOS affiche un message à chaque changement.'],
    ['Choisi', 'Contour de 2,5 px <code>accent</code>, décalé de 3 px.'],
    ['Alignement', 'Images alignées en haut : la condition peut prendre deux ou trois lignes.'],
  ],
});

L.push({
  id: 'LayoutBirthdayShare', title: 'Partager un anniversaire', subtitle: 'Story avec l’âge et le morceau',
  summary: 'La feuille Partager ouverte depuis un anniversaire : la story montre le vinyle à bougie, l’âge, l’artiste et le morceau.',
  lead: 'La même feuille que pour un mood. Une phrase de plus explique comment ajouter le son.',
  rows: [
    ['Vinyle à gagner <code>.sh-vy</code>', 'Un par jour pour les anniversaires, à part de celui des moods et des histoires.'],
    ['Story', 'Image 9:16 : vinyle à bougie, âge, nom de l’artiste, morceau, marque Mood Box.'],
    ['Lien', 'Ouvre le mood sur le morceau, surligné.'],
    ['Son', 'Instagram ne laisse pas l’app poser la musique : la note nomme le morceau à chercher avec le sticker Musique.'],
    ['Superposition', 'S’ouvre par-dessus les anniversaires ; « Annuler » y ramène.'],
  ],
});

// ---- site app (moodboxapp.com/app) : 1440 × 900, réduit à 80 %
const COL860 = ['Colonne', 'Contenu centré sur 860 px au plus, marges de 32 px au moins. Le reste de l’écran est vide, exprès.'];
const D = (id, title, subtitle, summary, lead, rows) => L.push({ id: 'LayoutDesktop' + id, desk: true, title: 'Site app · ' + title, subtitle, summary, lead, rows });
D('Intro', 'Présentation', 'Premier passage, étape 1', 'La présentation du jukebox web au premier passage, sur ordinateur.', 'Même contenu que sur mobile, dans une colonne centrée. Ni afficheur, ni menu : on entre d’abord.', [
  ['Carte <code>.intro-card</code>', '560 px au plus, centrée.'],
  ['Fermer <code>.i-x</code>', 'En haut à droite de la fenêtre.'],
  ['Actions <code>.i-cta</code>', 'Mêmes boutons que sur mobile, 42 px.'],
]);
D('UniversePicker', 'Choix de l’univers', 'Étape 2, dix univers sur deux colonnes', 'Le choix de l’univers sur ordinateur : les dix univers visibles d’un coup.', 'Deux colonnes au lieu d’une : rien ne défile.', [
  ['Carte <code>.i-pick</code>', '820 px au plus, centrée dans la fenêtre.'],
  ['Liste <code>.i-univ</code>', '2 colonnes, gouttière 10. Lignes identiques au mobile.'],
]);
D('PlatformPicker', 'Choix de l’appli', 'Étape 3', 'Le choix de l’appli de musique sur ordinateur.', 'Trois boutons de même poids, dans la même colonne que la présentation.', [
  ['Carte <code>.i-app</code>', '560 px au plus, centrée.'],
  ['Applis <code>.pf-btn</code>', 'Pleine largeur de la carte, 48 px.'],
]);
D('Moods', 'Moods', 'Accueil, console à deux colonnes', 'L’accueil du jukebox web (moodboxapp.com/app) : afficheur sur toute la largeur, menu et dix univers à gauche, dix moods d’un coup à droite.', 'Pas de cadre de téléphone. Les univers restent visibles ; un clic change l’univers et revient aux moods, même depuis un autre écran.', [
  ['En-tête <code>.top</code>', '124 px, ne se réduit pas au défilement. Marque à gauche, afficheur 92 px à droite.'],
  ['Colonne de gauche', '248 px. Menu <code>.tab</code> en lignes de 42 px, puis univers <code>.uni</code> en lignes de 38 px.'],
  ['Cartes du jour <code>.hj-duo</code>', '2 colonnes, gouttière 16. Vignette 56 px, titre 17 px.'],
  ['Grille <code>.grid</code>', '5 colonnes, gouttière 22 / 18. 4 colonnes entre 960 et 1199 px. Largeur utile : 1400 px au plus.'],
  ['Pochette <code>.cv</code>', 'Carrée, comme sur téléphone.'],
  ['Tablette, 521 à 959 px', 'Navigation du mobile, sur toute la largeur ; grille à colonnes de 170 px au moins.'],
  ['Changement d’écran', 'Fondu court. Pas de glissé façon iPhone.'],
]);
D('MoodPage', 'Page d’un mood', 'Fiche fixe, titres qui défilent', 'La page d’un mood sur ordinateur : la fiche reste en place à gauche, les 100 titres défilent à droite.', 'Le retour, la pochette et les actions sont toujours visibles, quel que soit le défilement.', [
  ['Fiche <code>.pl-tete</code>', '320 à 400 px, collante. 300 px entre 960 et 1199 px. Écart de 44 px avec les titres.'],
  ['Retour <code>.navbar</code>', '34 px, collant au-dessus de la fiche.'],
  ['Pochette <code>.ps-cover</code>', 'Carrée avec son vinyle, dans la colonne de la fiche.'],
  ['Écouter ici <code>.ici</code>', 'Sous les actions, dans la fiche fixe : toujours visible.'],
  ['Titres <code>.tl li</code>', '56 px au lieu de 50. Titre 15 px, artiste 13 px. Survol : fond léger.'],
  ['Filtre <code>.tq-wrap</code>', 'S’ouvre au-dessus des titres, champ de 40 px.'],
  ['Boutons', 'Les mêmes que sur mobile : 40 px, mêmes polices, mêmes arrondis.'],
]);
D('MoodMixEvent', 'MoodMix, occasion', 'Étape 1, trois colonnes', 'Le choix de l’occasion sur ordinateur.', 'Mêmes étapes que sur mobile, dans une colonne lisible.', [
  COL860,
  ['Grille <code>.mx-grid</code>', '3 colonnes, gouttière 12.'],
  ['Occasion <code>.mx-ev</code>', '84 px au lieu de 78. Nom 15 px, aide 12 px.'],
]);
D('MoodMixTiles', 'MoodMix, questions 1 et 3', 'Trois réponses sur une ligne', 'Les questions 1 et 3 de MoodMix sur ordinateur.', 'Les trois réponses tiennent sur une ligne. Un clic passe à la suite.', [
  COL860,
  ['Réponses <code>.mx-tiles</code>', '3 colonnes, gouttière 12.'],
  ['Question 3', 'Même écran que la question 1. Toujours posée avant le mix.'],
]);
D('MoodMixQuestion', 'MoodMix, question 2', '51 styles, 7 au plus', 'Le choix des styles sur ordinateur.', 'Les familles se suivent ; la barre d’action reste collée en bas.', [
  COL860,
  ['Styles <code>.mx-genres</code>', 'Pilules de 34 px, gouttière 8, retour à la ligne.'],
  ['Barre <code>.mx-gobar</code>', 'Collée en bas de la zone d’écran, largeur de la colonne. Bouton de 46 px.'],
]);
D('MoodMixResult', 'MoodMix, résultat', 'Le mix de 100 titres', 'Le mix généré, sur ordinateur.', 'Le résumé d’abord, la liste des 100 titres ensuite. L’écran prend les couleurs de l’univers dominant.', [
  COL860,
  ['Courbe <code>.mx-curve</code>', '84 px, sur toute la colonne.'],
  ['Playlist Spotify <code>.mx-sp</code>', 'Bouton de 40 px sur toute la colonne, note dessous. Mêmes règles que sur mobile.'],
  ['Actions <code>.mx-do</code>', 'Quatre boutons de 40 px, deux par rangée.'],
]);
D('Search', 'Recherche', 'Moods, puis titres', 'La recherche sur ordinateur.', 'Les résultats se mettent à jour à la frappe, moods avant titres.', [
  COL860,
  ['Champ <code>.field</code>', '40 px, largeur de la colonne.'],
  ['Titre <code>.tl li</code>', '56 px, comme sur la page d’un mood.'],
]);
D('Surprise', 'Surprise', 'Carte à gauche, actions à droite', 'Le titre tiré au hasard, sur ordinateur.', 'Deux colonnes : la carte à gauche, les actions en face. Tout tient sans défiler.', [
  ['Bloc <code>.sp</code>', '1100 px au plus, centré. Colonnes 1,5 / 1, la seconde de 280 px au moins, écart 36.'],
  ['Actions <code>.sp-actions</code>', 'Mêmes boutons de 40 px, à mi-hauteur de la carte.'],
  ['Aide <code>.sp-hint</code>', '14 px, sous les actions.'],
]);
D('Profile', 'Profil', 'Compte, goûts, réseaux, idées', 'Le Profil sur ordinateur.', 'Même ordre que sur mobile. La ligne « L’app iPhone » mène à l’App Store.', [
  COL860,
  ['Lignes <code>.lib-link</code>', '56 px, largeur de la colonne.'],
  ['Styles <code>.tastes</code>', '62 pilules de 34 px par famille, gouttière 8.'],
]);
D('Settings', 'Settings', 'Langue, musique, interface', 'Les réglages sur ordinateur.', 'Les notifications n’existent que dans l’app iPhone : elles n’apparaissent pas ici.', [
  COL860,
  ['Choix <code>.pf-seg</code>', '3 boutons de 40 px, gouttière 8.'],
  ['Compte <code>.st-apple</code>', 'Avec Apple Music seulement : « Connecter Apple Music », ou « Déconnecter » si le compte est lié.'],
  ['Interfaces <code>.skins</code>', '5 colonnes au lieu de 2.'],
]);
D('Library', 'Ma sélection', 'Moods, titres, mixes gardés', 'Ma sélection sur ordinateur.', 'Quatre groupes, toujours dans le même ordre.', [
  COL860,
  ['Mood <code>.mrow</code>', '56 px, comme sur mobile.'],
  ['Titre <code>.tl li</code>', '56 px au lieu de 50.'],
]);
D('AppleConnect', 'Connexion à l’appli', 'Fenêtre centrée, Apple Music ou Spotify', 'La feuille de connexion à Apple Music, en fenêtre sur ordinateur. Celle de Spotify a la même forme.', 'Proposée juste après le choix de l’appli, jamais obligatoire.', [
  ['Fenêtre <code>.pf-sheet</code>', '460 px au plus, centrée, comme toutes les fenêtres.'],
  ['Action <code>.btn.play</code>', '48 px. Apple ouvre une petite fenêtre, Spotify un nouvel onglet.'],
  ['Règles', 'Les mêmes que sur mobile : LayoutAppleConnect et LayoutSpotifyConnect.'],
]);
D('WebPlayer', 'Lecteur Apple Music', 'Barre en bas de la fenêtre', 'La barre de lecture Apple Music sur ordinateur, ici sur un extrait.', 'Tous les boutons tiennent : « En entier » s’ajoute sans rien remplacer.', [
  ['Barre <code>.player</code>', '68 px au lieu de 56, padding latéral 20.'],
  ['Boutons', '« En entier », précédent, pause, suivant, fermer.'],
  ['Grand lecteur', 'S’ouvre en fenêtre centrée en cliquant sur le titre.'],
]);
D('SpotifyDock', 'Lecteur Spotify', 'Lecteur de Spotify en bas de la fenêtre', 'Le lecteur de Spotify sur ordinateur, à la place de la barre de lecture.', 'Il garde l’apparence voulue par Spotify. Sa place est marquée en pointillés.', [
  ['Lecteur <code>.spdock-in</code>', '80 px de haut, sur la largeur restante.'],
  ['Fermer', '42 px, tout à droite.'],
]);
D('ShareSheet', 'Fenêtre Partager', 'Modèle de toutes les fenêtres', 'La feuille Partager devient une fenêtre au centre de l’écran.', 'Même modèle pour les anniversaires, la connexion et le choix de l’appli.', [
  ['Fenêtre <code>.pf-sheet</code>', 'Centrée, 460 px au plus, quatre coins arrondis. Défile si elle dépasse la hauteur.'],
  ['Entrée', 'Monte de 24 px en fondu, au lieu de glisser du bas.'],
  ['Vinyle à gagner <code>.sh-vy</code>', 'Comme sur mobile. Quand le navigateur ne sait que copier le lien, seuls les réseaux donnent le vinyle.'],
  ['Actions', 'Selon le navigateur : « Story Instagram » demande le partage de fichiers.'],
]);
D('Story', 'Histoire du jour', 'Format vertical, au centre', 'L’histoire du jour sur ordinateur : la même page verticale, posée au centre.', 'Le format ne s’étire pas : le texte et les visuels sont dessinés pour la hauteur.', [
  ['Cadre <code>.hj-ov</code>', '440 × 860 px au plus, centré.'],
  ['Autour', 'L’app assombrie à 62 %.'],
  ['Navigation', 'Un clic sur le tiers gauche recule, le reste avance.'],
]);
D('QuizAnswer', 'Quiz du jour', 'Format vertical, au centre', 'Le quiz du jour sur ordinateur : la même page verticale que l’histoire du jour.', 'Même cadre et mêmes tailles que sur mobile. Tab circule entre les réponses, Échap ferme.', [
  ['Cadre <code>.hj-ov</code>', '440 × 860 px au plus, centré, l’app assombrie autour.'],
  ['Réponses <code>.qz-a button</code>', '50 px, comme sur mobile.'],
]);
D('Collection', 'Ma collection', 'Six vinyles par rangée', 'La collection de vinyles sur ordinateur.', 'Même contenu que sur mobile, dans une colonne de 860 px.', [
  COL860,
  ['Grille <code>.vy-g</code>', '6 colonnes, gouttière 20.'],
]);
D('Rewards', 'Récompenses', 'Les logos, à poser sur iPhone', 'Les récompenses sur le jukebox web.', 'Les logos se débloquent ici aussi ; changer d’icône n’existe que sur iPhone, avec le même compte.', [
  COL860,
  ['Logos <code>.vy-l</code>', '5 colonnes, gouttière 22 / 24. Nom 14/18, condition 12/16.'],
]);

// ---- écriture
const bundle = fs.readFileSync(OUT + 'components/bundle.css', 'utf8').replace(/\n\/\* Layouts :[\s\S]*$/, '').replaceAll('var(--mono)', 'var(--font-mono)');
fs.writeFileSync(OUT + 'components/bundle.css', bundle.trimEnd() + '\n' + CSS.trim() + '\n');
for (const l of L) {
  fs.mkdirSync(OUT + 'components/' + l.id, { recursive: true });
  fs.writeFileSync(OUT + 'components/' + l.id + '/preview.html', card(l));
  fs.writeFileSync(OUT + 'components/' + l.id + '/README.md',
    `# ${l.id}\n\n${l.summary}\n\n${l.lead}\n\n| Zone | Règle |\n| --- | --- |\n${l.rows.map(([k, v]) => `| ${k.replace(/<\/?code>/g, '`')} | ${v.replace(/<\/?code>/g, '`')} |`).join('\n')}\n\nMesures relevées dans \`src/styles/\` (${l.desk ? 'fenêtre de 1440 × 900 px' : 'cadre mobile 375 px'}). Les univers changent couleurs, polices d'affichage et pochettes, jamais ces hauteurs.\n`);
}
console.log(L.map((l) => l.id).join(' '));
