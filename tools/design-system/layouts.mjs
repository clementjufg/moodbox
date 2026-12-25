// Génère les fiches Layouts du design system Mood Box (wireframes 375×667 + cotes).
import fs from 'node:fs';
const OUT = process.argv[2];

const CSS = `
/* Layouts : maquettes fil de fer des écrans (375 × 667, mesures du code) */
.mb-lay{display:flex;gap:28px;align-items:flex-start;padding:24px;background:var(--surface);color:var(--ink);font-family:Inter,system-ui,sans-serif;font-size:12px}
.mb-ph{position:relative;flex:none;width:375px;height:667px;border-radius:28px;overflow:hidden;display:flex;flex-direction:column;background:var(--surface-raised);box-shadow:0 0 0 1px rgba(94,88,98,.35),0 12px 32px rgba(19,17,22,.18)}
.mb-top{flex:none;height:130px;box-sizing:border-box;padding:6px 14px 8px;background:var(--nuit);color:var(--papier)}
.mb-brand{display:flex;align-items:center;gap:6px;height:30px;font:700 15px/1 "Space Grotesk",system-ui,sans-serif;letter-spacing:-.03em}
.mb-brand i{display:inline-block;width:4px;border-radius:1px}
.mb-brand .q{margin-left:auto;width:22px;height:22px;border-radius:50%;border:1px solid rgba(243,238,230,.5);font:600 11px/20px "IBM Plex Mono",monospace;text-align:center}
.mb-lcd{height:86px;box-sizing:border-box;border-radius:10px;padding:6px 10px;background:#0b0a0d;color:var(--signal);font:500 13px/22px "IBM Plex Mono",monospace;text-transform:uppercase;box-shadow:inset 0 0 0 2px rgba(0,0,0,.6)}
.mb-lcd b{font-size:20px;font-weight:500;margin:0 6px}
.mb-lcd .n{font-size:18px;line-height:24px;white-space:nowrap;overflow:hidden}
.mb-lcd .sc{height:30px;margin-top:4px;border-top:1px dashed rgba(255,106,43,.45)}
.mb-scr{position:relative;flex:1;min-height:0;overflow:hidden;box-sizing:border-box;padding:12px 14px 16px;display:flex;flex-direction:column;gap:0}
.mb-scr.full{padding:56px 16px 18px}
.mb-tabs{flex:none;height:58px;display:flex;justify-content:space-around;align-items:center;background:var(--nuit);color:var(--papier);font:9px/1 Inter,system-ui,sans-serif}
.mb-tabs span{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:58px;opacity:.6}
.mb-tabs span::before{content:"";width:20px;height:20px;border-radius:5px;border:2px solid currentColor;box-sizing:border-box}
.mb-tabs span.on{opacity:1;color:var(--signal)}
.mb-b{flex:none;box-sizing:border-box;border-radius:6px;background:rgba(94,88,98,.14);color:var(--ink-soft);font:500 9.5px/1.2 "IBM Plex Mono",monospace;letter-spacing:.04em;text-transform:uppercase;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden}
.mb-b.cv{background:repeating-linear-gradient(135deg,rgba(94,88,98,.2) 0 6px,rgba(94,88,98,.1) 6px 12px)}
.mb-b.l{justify-content:flex-start;text-align:left;padding:0 10px}
.mb-b.line{text-align:left;background:transparent;border-bottom:1px solid rgba(94,88,98,.3);border-radius:0;justify-content:flex-start;padding:0}
.mb-b.act{background:var(--signal);color:var(--nuit);border-radius:var(--radius-btn);font-weight:600}
.mb-b.sec{background:var(--ink);color:var(--surface);border-radius:var(--radius-btn);font-weight:600}
.mb-b.pill{border-radius:999px;border:1px solid var(--ink);background:transparent;color:var(--ink);padding:0 12px}
.mb-b.pill.on{background:var(--signal);border-color:var(--signal);color:var(--nuit)}
.mb-b.txt{text-align:left;background:transparent;justify-content:flex-start;color:var(--ink);text-transform:none;letter-spacing:0;font:700 20px/1.2 "Space Grotesk",system-ui,sans-serif}
.mb-b.sub{text-align:left;background:transparent;justify-content:flex-start;text-transform:none;letter-spacing:0;font:12px/1.4 Inter,system-ui,sans-serif}
.mb-b.lab{background:transparent;justify-content:flex-start;color:var(--ink-soft)}
.mb-r{display:flex;gap:8px;flex:none}
.mb-r>.mb-b{flex:1}
.mb-g2{display:grid;grid-template-columns:1fr 1fr;flex:none}
.mb-sticky{position:absolute;left:0;right:0;box-sizing:border-box;padding:0 14px;background:var(--surface-raised);display:flex;align-items:center;gap:10px}
.mb-sticky.t{top:0;height:48px;border-bottom:1px solid rgba(94,88,98,.3)}
.mb-sticky.b{bottom:0;padding:12px 14px 16px;border-top:1px solid rgba(94,88,98,.3)}
.mb-fade{position:absolute;left:0;right:0;bottom:0;height:40px;background:linear-gradient(transparent,var(--surface-raised))}
.mb-fig{margin:0;flex:none}
.mb-fig figcaption{height:20px;margin-bottom:8px;font:500 10.5px/20px "IBM Plex Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-soft)}
.mb-ph.raw{background:#fff;box-shadow:0 0 0 1px #b9b4ad}
.mb-ph.raw *{background:transparent!important;color:#6f6a72!important;box-shadow:none!important;border-color:#d6d1ca!important;font-family:"IBM Plex Mono",monospace!important;font-weight:500!important;font-size:9.5px!important;line-height:1.2!important;letter-spacing:.04em!important;text-transform:uppercase!important}
.mb-ph.raw .mb-b,.mb-ph.raw .mb-b span[style*="width"],.mb-ph.raw .mb-r i{outline:1px dashed #b3aea7;outline-offset:-1px;border-radius:4px}
.mb-ph.raw .mb-b .mb-b{outline-style:dotted}
.mb-ph.raw .mb-top{display:flex;flex-direction:column;gap:0;border-bottom:1px solid #d6d1ca}
.mb-ph.raw .mb-tabs{border-top:1px solid #d6d1ca}
.mb-ph.raw .mb-tabs span{opacity:1}
.mb-ph.raw .mb-sticky{border-color:#d6d1ca!important}
.mb-ph.raw .mb-fade{display:none}
.mb-spec{flex:1;min-width:0}
.mb-spec h3{margin:0 0 4px;font:700 18px/1.2 "Space Grotesk",system-ui,sans-serif;letter-spacing:-.02em}
.mb-spec p{margin:0 0 14px;color:var(--ink-body);line-height:1.5}
.mb-spec table{width:100%;border-collapse:collapse}
.mb-spec td{padding:6px 0;border-top:1px solid rgba(94,88,98,.25);vertical-align:top;line-height:1.4}
.mb-spec td:first-child{width:38%;padding-right:10px;font:500 10.5px/1.5 "IBM Plex Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-soft)}
.mb-spec code{font:11px "IBM Plex Mono",monospace;color:var(--signal-ink)}
`;

const LED = ['energy-1', 'energy-2', 'energy-3', 'energy-4', 'energy-5'].map((c, i) => `<i style="height:${[6, 12, 15, 9, 6][i]}px;background:var(--${c})"></i>`).join('');
const top = (code = 'Calme', name = 'Dimanche lent', bpm = '70–90 BPM') =>
  `<div class="mb-top"><div class="mb-brand">${LED}<span style="margin-left:4px">mood box</span><span class="q">?</span></div>` +
  `<div class="mb-lcd"><div>Mood<b>${code}</b><span style="float:right;opacity:.8">${bpm}</span></div><div class="n">${name}</div><div class="sc"></div></div></div>`;
const TABS = ['Moods', 'MoodMix', 'Recherche', 'Surprise', 'Profil'];
const tabs = (on) => `<nav class="mb-tabs">${TABS.map((t) => `<span${t === on ? ' class="on"' : ''}>${t}</span>`).join('')}</nav>`;
const b = (h, txt = '', cls = '', style = '') => `<div class="mb-b ${cls}" style="height:${h}px;${style}">${txt}</div>`;
const gap = (h) => `<div style="flex:none;height:${h}px"></div>`;
const navbar = (back, title) => `<div class="mb-sticky t"><span class="mb-b pill" style="height:34px">‹ ${back}</span><span style="font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-soft)">${title}</span></div>`;
const rawTop = () => `<div class="mb-top">${b(30, 'Marque · 30')}${b(86, 'Afficheur LCD · 86')}</div>`;
const rawTabs = () => `<nav class="mb-tabs">${TABS.map(() => '<span></span>').join('')}</nav>`;
const phone = (inner, { on = 'Moods', header = true, full = false } = {}) => {
  const scr = `<div class="mb-scr${full ? ' full' : ''}">${inner}<div class="mb-fade"></div></div>`;
  return { ui: `<div class="mb-ph">${header ? top() : ''}${scr}${header ? tabs(on) : ''}</div>`,
    raw: `<div class="mb-ph raw" aria-label="Structure sans habillage">${header ? rawTop() : ''}${scr}${header ? rawTabs() : ''}</div>` };
};
const fig = (cap, html) => `<figure class="mb-fig"><figcaption>${cap}</figcaption>${html}</figure>`;
const spec = (title, lead, rows) =>
  `<div class="mb-spec"><h3>${title}</h3><p>${lead}</p><table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table></div>`;

const card = (o) =>
  `<!-- @dsCard group="Layouts" width=1200 height=744 subtitle="${o.subtitle}" -->\n<div class="mb-lay">${fig('Structure', o.phone.raw)}${fig('Interface', o.phone.ui)}${spec(o.title, o.lead, o.rows)}</div>\n`;

const L = [];

L.push({
  id: 'LayoutAppShell', title: 'Cadre de l’app', subtitle: 'En-tête, zone d’écran, barre d’onglets',
  summary: 'Le cadre commun à tous les écrans : en-tête fixe de 130 px (marque + afficheur LCD), zone d’écran qui défile, barre de 5 onglets de 58 px.',
  lead: 'Trois bandes fixes. Seule la zone du milieu défile ; l’en-tête et la barre d’onglets ne bougent jamais, quel que soit l’univers.',
  phone: phone(b(46, 'Zone d’écran · #screen', 'l') + gap(10) + b(300, 'Contenu de l’onglet', 'cv') + gap(10) + b(120, 'défile sous l’en-tête', 'cv')),
  rows: [
    ['En-tête <code>.top</code>', '130 px fixe. Padding 6 / 14 / 8. Ligne de marque 30 px (logo 20 px + <code>wordmark-header</code>, bouton « ? » 22 px).'],
    ['Afficheur <code>.lcd</code>', '86 px, arrondi 10. Énergie du mood + bpm (22 px), nom du mood (24 px, une ligne), oscilloscope 38 px.'],
    ['Écran <code>.screen</code>', 'Flexible, défile. Padding 12 / 14 / 16 : 14 px de marge latérale partout.'],
    ['Onglets <code>.tabbar</code>', '58 px + safe-area bas. 5 onglets de 58 px min : icône 20 px, libellé 9 px. Actif = <code>accent</code>.'],
    ['Mini-lecteur <code>.player</code>', '56 px, posé au-dessus des onglets quand un titre joue (appli iPhone, Apple Music).'],
    ['Mobile ≤ 520 px', 'Plein écran, sans coins ; en-tête décalé de <code>safe-area-inset-top</code>.'],
    ['Univers', 'Changent fonds, LCD et couleurs. Jamais les hauteurs.'],
  ],
});

L.push({
  id: 'LayoutIntro', title: 'Présentation', subtitle: 'Premier lancement, étape 1',
  summary: 'L’écran de bienvenue en plein écran au premier lancement : titre, chiffres, oscilloscope, trois étapes et le bouton « Entrer dans la Mood Box ».',
  lead: 'Plein écran, sans en-tête ni onglets. Le contenu est centré verticalement ; un seul bouton principal en bas.',
  phone: phone(
    `<span class="mb-b" style="position:absolute;top:12px;right:14px;width:34px;height:34px;border-radius:50%">×</span>` +
    b(16, 'mood box · le jukebox à humeurs', 'lab') + gap(8) + b(30, 'Une humeur, une playlist.', 'txt') + gap(6) + b(18, '100 moods · 10 000 titres · 10 ambiances', 'sub') + gap(12) +
    b(96, 'Oscilloscope', 'cv') + gap(10) + b(24, 'A B C D E F G H I J', '') + gap(12) +
    b(54, '1 · Entre dans la Mood Box', 'l') + gap(6) + b(54, '2 · Choisis ton univers', 'l') + gap(6) + b(54, '3 · Choisis ton appli de musique', 'l') + gap(14) +
    b(22, 'Bandeau défilant', '', 'margin:0 -16px;border-radius:0') + gap(14) + b(42, 'Entrer dans la Mood Box', 'act'),
    { header: false, full: true }),
  rows: [
    ['Carte <code>.intro-card</code>', 'Plein écran, padding 60 / 16 / 18, contenu centré. Fermer « × » en haut à droite.'],
    ['Titre <code>.i-title</code>', 'Police d’affichage de l’univers, 72 % de sa taille.'],
    ['Oscilloscope', '96 px. Code et nom du mood qui défilent.'],
    ['Étapes <code>.i-steps</code>', '3 lignes de 54 px, pastille numérotée 34 px.'],
    ['Bandeau', 'Pleine largeur (marges −16), défile ; figé si « Réduire les animations ».'],
    ['Action', 'Un seul <code>.btn.play</code>, 42 px, pleine largeur.'],
  ],
});

L.push({
  id: 'LayoutUniversePicker', title: 'Choix de l’univers', subtitle: 'Premier lancement, étape 2',
  summary: 'La liste des 10 univers proposée juste après la présentation : une ligne de 50 px par univers, lettre sur fond LCD, nom, sous-titre et nuancier.',
  lead: 'Plein écran, aligné en haut. Toucher une ligne mène à l’étape 3, aux couleurs de cet univers.',
  phone: phone(
    b(16, 'Mood Box · étape 2', 'lab') + gap(4) + b(30, 'Choisis ton univers.', 'txt') + gap(4) + b(18, 'Chacun a son look. Tu pourras en changer.', 'sub') + gap(12) +
    ['Calme & acoustique', 'Soul, hip-hop & racines', 'Love making', 'Électronique', 'Rock', 'Cinéma, séries & jeux vidéo', 'Concert classique & grand jazz', 'Fêtes & saisons', 'Machine à remonter le temps', 'Urbain'].map((n, i) =>
      `<div class="mb-b l" style="height:50px;gap:12px;padding-left:6px;margin-bottom:6px"><span style="width:38px;height:38px;border-radius:8px;background:#0b0a0d;color:var(--signal);display:grid;place-items:center;font-size:14px">${'ABCDEFGHIJ'[i]}</span><span style="flex:1;text-transform:none;letter-spacing:0;font:600 13px Inter,sans-serif;color:var(--ink)">${n}</span><span style="width:42px;height:22px;border-radius:3px;background:linear-gradient(90deg,var(--energy-${(i % 5) + 1}) 0 33%,var(--nuit) 33% 66%,var(--papier) 66%)"></span></div>`).join(''),
    { header: false, full: true }),
  rows: [
    ['Carte <code>.i-pick</code>', 'Plein écran, padding haut 56 (48 + safe-area sur mobile), aligné en haut.'],
    ['Ligne <code>.i-u</code>', '50 px, gap 6. Pastille lettre 38 px sur fond <code>lcd</code>, nom 14 px, sous-titre 11,5 px, nuancier 42 × 22.'],
    ['Survol / focus', 'Contour intérieur 2 px <code>accent</code>.'],
    ['Défilement', '10 lignes = 560 px : la liste défile sur les petits écrans, le titre reste en haut du flux.'],
  ],
});

L.push({
  id: 'LayoutMoodsGrid', title: 'Moods (accueil)', subtitle: 'Onglets d’univers + grille 2 colonnes',
  summary: 'L’écran d’accueil : barre d’onglets d’univers qui défile à l’horizontale, titre de l’univers, grille de 10 moods en 2 colonnes, liens vers MoodMix et la bibliothèque.',
  lead: 'Une rangée d’onglets d’univers en haut, puis 10 cartes en 2 colonnes. Les pochettes sont carrées ; le texte des cartes a une hauteur fixe pour aligner la grille.',
  phone: phone(
    `<div class="mb-r" style="height:46px;margin:0 -14px;padding:0 14px;overflow:hidden">${['Calme & acoustique', 'Soul, hip-hop', 'Électronique'].map((n, i) => `<span class="mb-b pill${i === 2 ? ' on' : ''}" style="height:34px;flex:none">${n}</span>`).join('')}</div>` +
    b(26, 'Électronique', 'txt') + gap(8) +
    `<div class="mb-g2" style="gap:10px">${[0, 1, 2, 3].map(() => `<div style="display:flex;flex-direction:column;border-radius:10px;overflow:hidden;background:rgba(94,88,98,.08)">${b(166, 'Pochette 1:1', 'cv', 'border-radius:0')}${b(56, 'Nom · ▮▮▮ bpm', 'l', 'border-radius:0;background:transparent')}</div>`).join('')}</div>`),
  rows: [
    ['Onglets <code>.rows</code>', '46 px, défilent à l’horizontale bord à bord. Pilule <code>pill-h</code> 34 px, actif = <code>accent</code>.'],
    ['Titre <code>.rowtitle</code>', '26 px, 20 px, une ligne : le nom de l’univers.'],
    ['Grille <code>.grid</code>', '2 colonnes égales, gouttière 10 px. 10 cartes par univers.'],
    ['Carte <code>.card</code>', 'Pochette carrée (canvas) + bloc texte fixe 56 px : nom 13 px une ligne, jauge d’énergie + bpm 9,5 px mono (« à venir » si vide). Arrondi <code>rec-radius</code> + 4.'],
    ['Pied <code>.home-more</code>', 'Liens pleine largeur « Créer un MoodMix » et « Ma sélection » : icône 18 px, titre + sous-titre, chevron.'],
    ['Pression', 'Carte à 98 %, sans délai.'],
  ],
});

L.push({
  id: 'LayoutMoodPage', title: 'Page d’un mood', subtitle: 'Barre de retour, pochette, actions, titres',
  summary: 'La page détail d’un mood : barre de retour collante, grande pochette 2:1, nom, description, jauge d’énergie, actions Playlist, Au hasard, Favori, Partager et Filtrer, puis la liste des titres.',
  lead: 'Arrive en glissant depuis la droite. La barre de retour reste collée en haut de la zone d’écran pendant le défilement.',
  phone: phone(
    navbar('Moods', 'Club') + gap(48) + b(174, 'Pochette 16:8', 'cv') + gap(10) + b(28, 'Warehouse', 'txt') + b(28, 'Description, deux lignes au plus', 'sub') + gap(4) +
    b(16, '▮▮▮▮▮ Intense · 125–135 bpm', 'lab') + gap(10) + `<div class="mb-r">${b(40, 'Playlist', 'act')}${b(40, 'Au hasard', 'sec')}${['♡', '↗', '⌕'].map((i) => b(40, i, 'sec', 'flex:none;width:42px')).join('')}</div>` + gap(12) +
    [1, 2, 3].map((n) => `<div class="mb-b line" style="height:50px;gap:8px"><span style="width:30px;text-align:right">${n}</span><span style="flex:1">Titre · artiste</span><span style="width:32px;height:32px;border-radius:50%;background:var(--signal)"></span></div>`).join(''),
    { on: 'Moods' }),
  rows: [
    ['Retour <code>.navbar</code>', '48 px, collée en haut (<code>sticky</code>), fond panneau. Pilule retour 34 px avec le nom de l’écran précédent, titre de l’univers à côté.'],
    ['Pochette <code>.hero</code>', 'Pleine largeur, ratio 16:8, arrondi <code>rec-radius</code> + 6.'],
    ['Nom <code>.pname</code>', '56 px fixes : 24/28, deux lignes max, police d’affichage de l’univers.'],
    ['Description', '36 px fixes : 13/18, deux lignes max. Puis jauge d’énergie + bpm, 16 px.'],
    ['Actions <code>.pact</code>', 'Boutons de 40 px, gouttière 8. « Playlist » (<code>.btn.play</code>) n’apparaît que si la playlist existe sur l’appli choisie. Sinon « Titre au hasard » prend sa place et sa couleur. Puis trois carrés de 42 px : Favori, Partager, Filtrer.'],
    ['Titres <code>.tl</code>', 'Lignes de 50 px : numéro 30 px en police LCD, titre 13 px + artiste 11,5 px, cœur 36 px, bouton lecture <code>play</code> 32 px. Toute la ligne lance le titre ; le cœur garde sa propre zone de 44 px.'],
    ['Petits iPhone', 'Sous 385 px de large, gouttière 6 et boutons sans interlettrage pour garder « Playlist » et « Au hasard » entiers.'],
  ],
});

L.push({
  id: 'LayoutMoodMixEvent', title: 'MoodMix · occasion', subtitle: 'Choix de l’évènement',
  summary: 'Première étape de MoodMix : titre, phrase d’aide, derniers mix, puis les occasions rangées par catégorie en grille de 2 colonnes.',
  lead: 'Toucher une occasion passe directement aux questions. Le liseré coloré à gauche reprend la couleur de l’univers dominant.',
  phone: phone(
    b(26, 'Pour quelle occasion ?', 'txt') + b(36, 'Choisis un moment : la Mood Box te compose un mix de 100 titres.', 'sub') +
    gap(14) + b(14, 'Soirées', 'lab') + gap(8) +
    `<div class="mb-g2" style="gap:8px">${['Apéro', 'Dîner', 'Fête', 'After'].map((n, i) => `<div class="mb-b l" style="height:78px;border-left:5px solid var(--energy-${i + 2});flex-direction:column;align-items:flex-start;justify-content:center;gap:4px"><span style="text-transform:none;font:600 13px Inter,sans-serif;color:var(--ink)">${n}</span><span>2 lignes d’aide</span></div>`).join('')}</div>` +
    gap(14) + b(14, 'Travail', 'lab') + gap(8) +
    `<div class="mb-g2" style="gap:8px">${['Focus', 'Sport'].map((n, i) => `<div class="mb-b l" style="height:78px;border-left:5px solid var(--energy-${i + 1})"><span style="text-transform:none;font:600 13px Inter,sans-serif;color:var(--ink)">${n}</span></div>`).join('')}</div>`,
    { on: 'MoodMix' }),
  rows: [
    ['Titre <code>.mx-title</code>', '21 px, deux lignes max (2,5 em fixes). Sous-titre <code>.mx-sub</code> en dessous.'],
    ['Catégorie <code>.mx-cat</code>', 'Libellé mono 11 px majuscules, marge 14 / 8.'],
    ['Grille <code>.mx-grid</code>', '2 colonnes, gouttière 8 (3 colonnes au-delà de 760 px hors cadre).'],
    ['Occasion <code>.mx-ev</code>', '78 px : nom 13 px une ligne, aide 11 px deux lignes, mini-jauge d’énergie. Liseré gauche 5 px <code>--ec</code>.'],
    ['Derniers mix', 'Au-dessus des catégories, seulement s’il y en a.'],
  ],
});

L.push({
  id: 'LayoutMoodMixQuestion', title: 'MoodMix · questions', subtitle: '3 questions, bouton collé en bas',
  summary: 'Les trois questions de MoodMix : rappel de l’occasion, compteur, question, tuiles de réponse en 2 colonnes et barre « Générer le MoodMix » collée en bas.',
  lead: 'Une question par écran. Les réponses simples avancent seules ; la question à choix multiple demande « Question suivante ». Le bouton Générer reste toujours visible.',
  phone: phone(
    navbar('Occasion', 'MoodMix') + gap(48) + b(24, 'Apéro · Changer', 'l', 'background:transparent;padding:0') + gap(6) + b(16, 'Question 2 / 3', 'lab', 'color:var(--signal-ink)') + gap(4) +
    b(28, 'Quels univers ?', 'txt') + b(20, 'Plusieurs choix possibles', 'sub') + gap(10) +
    `<div class="mb-g2" style="gap:8px">${['Lounge', 'Club', 'Soul', 'Pop'].map((n, i) => `<div class="mb-b l" style="height:86px;border:2px solid ${i === 1 ? 'var(--signal)' : 'rgba(94,88,98,.25)'};border-top:6px solid var(--energy-${i + 2});border-radius:12px"><span style="text-transform:none;font:600 14px Inter,sans-serif;color:var(--ink)">${n}</span></div>`).join('')}</div>` +
    `<div class="mb-sticky b">${b(46, 'Générer le MoodMix', 'act', 'flex:1')}</div>`,
    { on: 'MoodMix' }),
  rows: [
    ['Rappel <code>.mx-evline</code>', '24 px : nom de l’occasion + lien « Changer ».'],
    ['Compteur <code>.mx-qcount</code>', '16 px, mono 11 px majuscules, couleur <code>accent</code>.'],
    ['Tuiles <code>.mx-tiles</code>', '2 colonnes, gouttière 8. Tuile 86 px, bord 2 px, arrondi <code>rec-radius</code> + 8. Choisie : bord et fond <code>accent</code>.'],
    ['Choix multiple', 'Bandeau haut 6 px couleur de l’univers. Lien « Question suivante › » aligné à droite, 20 px.'],
    ['Barre <code>.mx-gobar</code>', 'Collée en bas de l’écran, filet haut, padding 12 / 14 / 16. Bouton 46 px pleine largeur, 12 px.'],
  ],
});

L.push({
  id: 'LayoutMoodMixResult', title: 'MoodMix · résultat', subtitle: 'Chiffres, courbe d’énergie, liste',
  summary: 'Le résultat d’un MoodMix : titre et trois chiffres, courbe d’énergie, barre de répartition par univers avec légende, actions, puis les 100 titres.',
  lead: 'Le haut résume le mix en un coup d’œil ; la liste des 100 titres suit. Les actions (playlist, garder ce mix) sont avant la liste.',
  phone: phone(
    navbar('Questions', 'MoodMix') + gap(48) + b(16, 'Ton MoodMix', 'lab', 'color:var(--signal-ink)') + b(28, 'Apéro entre amis', 'txt') + gap(6) +
    `<div class="mb-r">${['100 titres', '≈ 6 h 40', '12 moods'].map((t) => b(36, t, '')).join('')}</div>` + gap(10) +
    b(84, 'Courbe d’énergie', 'cv') + gap(8) +
    `<div class="mb-r" style="height:10px;gap:2px">${[3, 2, 4, 1].map((f, i) => `<i style="flex:${f};border-radius:3px;background:var(--energy-${i + 2})"></i>`).join('')}</div>` + gap(8) + b(18, 'Légende des univers', 'lab') + gap(8) +
    `<div class="mb-r">${b(42, 'Playlist', 'act')}${b(42, 'Garder ce mix', 'sec')}</div>` + gap(10) +
    [1, 2].map((n) => b(48, n + ' · titre · artiste · mood', 'line')).join(''),
    { on: 'MoodMix' }),
  rows: [
    ['En-tête <code>.mx-rhead</code>', 'Libellé + titre à gauche ; 3 chiffres <code>.mx-stats</code> (18 px, chiffres tabulaires) en dessous sur mobile.'],
    ['Courbe <code>.mx-curve</code>', '84 px, arrondi 10, marge 10 / 8. Canvas avec libellé « Énergie au fil du mix ».'],
    ['Barre <code>.mx-bar</code>', '10 px, segments au prorata des univers, gouttière 2. Légende dessous.'],
    ['Actions', 'Même règle que la page mood : <code>.btn.play</code> + <code>.btn</code>, 42 px.'],
    ['Liste <code>.mx-list</code>', 'Lignes de 48 px, filet bas.'],
  ],
});

L.push({
  id: 'LayoutSearch', title: 'Recherche', subtitle: 'Champ, moods puis titres',
  summary: 'L’onglet Recherche : champ de saisie de 40 px, puis deux groupes de résultats, les moods (ligne avec mini-pochette) et les titres.',
  lead: 'Les résultats se mettent à jour à la frappe. Les moods passent avant les titres ; chaque groupe a son libellé.',
  phone: phone(
    b(40, 'Mood, artiste ou titre', 'l', 'background:transparent;border:1px solid rgba(94,88,98,.45);border-radius:10px;text-transform:none;letter-spacing:0;font:14px Inter,sans-serif') + gap(14) +
    b(16, 'Moods', 'lab') + gap(4) +
    [1, 2, 3].map(() => `<div class="mb-b line" style="height:56px;gap:10px"><span class="mb-b cv" style="width:40px;height:40px"></span><span>Nom du mood · univers</span></div>`).join('') + gap(14) +
    b(16, 'Titres', 'lab') + gap(4) + [1, 2].map(() => `<div class="mb-b line" style="height:50px;gap:8px"><span style="flex:1">Titre · artiste · mood</span><span style="width:32px;height:32px;border-radius:50%;background:var(--signal)"></span></div>`).join(''),
    { on: 'Recherche' }),
  rows: [
    ['Champ <code>.field</code>', '40 px, arrondi 10, IBM Plex Sans 16 px (en dessous, iOS zoome la page), pleine largeur, marge basse 10.'],
    ['Libellé <code>.res-h</code>', 'Mono 10 px majuscules, <code>ink-soft</code>.'],
    ['Mood <code>.mrow</code>', '56 px : mini-pochette 40 px arrondi 6, nom 13 px, univers 12 px. Ouvre la page du mood.'],
    ['Titre <code>.tl</code>', 'Même ligne que sur la page mood (50 px), artiste · mood en sous-titre.'],
    ['Vide', 'Sans saisie : rien ou les dernières recherches, jamais de liste factice.'],
  ],
});

L.push({
  id: 'LayoutSurprise', title: 'Surprise', subtitle: 'Un titre au hasard, carte unique',
  summary: 'L’onglet Surprise : une seule carte avec la pochette du mood, le titre tiré au hasard, l’artiste et les actions Écouter / Relancer.',
  lead: 'Un écran, une carte, une décision. « Un autre » relance le tirage sans quitter l’écran.',
  phone: phone(
    `<div style="border-radius:16px;overflow:hidden;background:rgba(94,88,98,.08);display:flex;flex-direction:column">${b(193, 'Pochette 16:9', 'cv', 'border-radius:0')}<div style="padding:12px 14px 14px;height:150px;box-sizing:border-box;display:flex;flex-direction:column">${b(16, 'Tiré du mood Warehouse', 'lab')}${gap(6)}${b(60, 'Titre du morceau, 2 lignes', 'txt', 'font-size:22px')}${b(20, 'Artiste', 'sub', 'font-size:15px')}</div></div>` +
    gap(12) + `<div class="mb-g2" style="gap:8px">${b(42, 'Écouter', 'act', 'grid-column:1/-1')}${b(42, 'Un autre', 'sec')}${b(42, 'Voir le mood', 'sec')}</div>` + gap(8) + b(34, 'Un morceau tiré au hasard parmi les 10 000.', 'sub'),
    { on: 'Surprise' }),
  rows: [
    ['Carte <code>.sp-card</code>', 'Arrondi <code>rec-radius</code> + 8, ombre portée. Pochette 16:9 sans arrondi propre.'],
    ['Corps <code>.sp-body</code>', '150 px fixes, padding 12 / 14 / 14 : origine 16 px mono, titre 60 px (24/30, deux lignes), artiste 20 px.'],
    ['Actions <code>.sp-actions</code>', 'Grille 2 colonnes, gouttière 8 : « Écouter » sur toute la largeur, puis deux secondaires.'],
    ['Aide <code>.sp-hint</code>', '34 px, 12 px <code>ink-soft</code>.'],
  ],
});

/** Drapeaux de src/ui/screens.ts. */
const LANGUES = [
  ['Français', '<path fill="#fff" d="M0 0h24v16H0z"/><path fill="#23408f" d="M0 0h8v16H0z"/><path fill="#e1343f" d="M16 0h8v16h-8z"/>'],
  ['English', '<path fill="#23356f" d="M0 0h24v16H0z"/><path stroke="#fff" stroke-width="3.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#d0283a" stroke-width="1.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#fff" stroke-width="5.4" d="M12 0v16M0 8h24"/><path stroke="#d0283a" stroke-width="3.2" d="M12 0v16M0 8h24"/>'],
  ['Español', '<path fill="#c8202f" d="M0 0h24v16H0z"/><path fill="#ffc72e" d="M0 4h24v8H0z"/>'],
];

L.push({
  id: 'LayoutSettings', title: 'Settings', subtitle: 'Page ouverte depuis le Profil',
  summary: 'La page Settings, ouverte depuis l’onglet Profil : barre de retour, choix de la langue, puis de la plateforme d’écoute, réglages de l’histoire du jour, grille des 10 interfaces d’univers en 2 colonnes, puis les interrupteurs d’affichage.',
  lead: 'Cinq sections titrées en mono. L’app suit la langue du téléphone tant qu’aucun drapeau n’a été touché. L’interface suit l’univers exploré par défaut ; en choisir une la fige.',
  phone: phone(
    navbar('Profil', 'Settings') + gap(48) + b(28, 'Settings', 'txt') + gap(6) + b(16, 'Langue', 'lab') + gap(6) +
    `<div class="mb-r">${LANGUES.map(([n, d], i) => b(40, `<svg viewBox="0 0 24 16" width="21" height="14" style="border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.28);margin-right:6px;flex:none">${d}</svg>${n}`, i === 0 ? 'act' : 'sec')).join('')}</div>` + gap(14) + b(16, 'Écouter sur', 'lab') + gap(6) +
    `<div class="mb-r">${['Apple Music', 'Spotify', 'Deezer'].map((n, i) => b(40, n, i === 1 ? 'act' : 'sec')).join('')}</div>` + gap(14) +
    b(16, 'L’histoire du jour', 'lab') + gap(4) + `<div class="mb-b line" style="height:52px;justify-content:space-between;border-top:1px solid rgba(94,88,98,.3)"><span style="text-transform:none;font:14px Inter,sans-serif;color:var(--ink)">Afficher sur l’accueil</span><span style="width:50px;height:30px;border-radius:15px;background:var(--signal)"></span></div>` + `<div class="mb-b line" style="height:52px;justify-content:space-between;border-top:1px solid rgba(94,88,98,.3)"><span style="text-transform:none;font:14px Inter,sans-serif;color:var(--ink)">Recevoir une notification</span><span style="width:50px;height:30px;border-radius:15px;background:var(--signal)"></span></div>` + gap(8) + b(20, 'Histoires par jour', 'txt', 'font-size:14px') + gap(6) +
    `<div class="mb-r">${['1', '2', '3'].map((n, i) => b(40, n, i === 0 ? 'act' : 'sec')).join('')}</div>` + gap(12) +
    `<div style="display:flex;gap:12px">${b(40, 'Nouvelle histoire à', 'txt', 'flex:1;font-size:14px')}${b(40, '09:00', '', 'width:112px;flex:none')}</div>` + gap(14) +
    b(16, 'Interface', 'lab') + b(18, 'Par défaut, l’interface suit l’univers que tu explores.', 'sub') + gap(6) +
    `<div class="mb-g2" style="gap:10px">${['Suit l’univers', 'Veille', 'Lounge', 'Velours'].map((n, i) => `<div style="height:86px;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;border:2px solid ${i === 0 ? 'var(--signal)' : 'transparent'};background:rgba(94,88,98,.08)"><div style="flex:1;display:flex">${[1, 2, 3].map((k) => `<i style="flex:1;background:var(--energy-${((i + k) % 5) + 1})"></i>`).join('')}</div>${b(30, n, 'l', 'border-radius:0;background:transparent')}</div>`).join('')}</div>` + gap(14) +
    b(16, 'Affichage', 'lab') + gap(4) + `<div class="mb-b line" style="height:52px;justify-content:space-between;border-top:1px solid rgba(94,88,98,.3)"><span style="text-transform:none;font:14px Inter,sans-serif;color:var(--ink)">Oscilloscope animé</span><span style="width:50px;height:30px;border-radius:15px;background:var(--signal)"></span></div>`,
    { on: 'Profil' }),
  rows: [
    ['Section <code>.st-h</code>', 'Mono 10 px majuscules +0.12em, <code>ink-soft</code>, marge 4 / 8.'],
    ['Langue <code>.pf-seg.lg</code>', '3 boutons <code>.btn</code>, drapeau dessiné 21 × 14 (rayon 2, filet noir à 28 %) et nom de la langue dans sa langue. Par défaut celle du téléphone, anglais si l’app ne la connaît pas. Changement immédiat ; prévoir 25 % de place en plus pour l’espagnol.'],
    ['Plateforme <code>.pf-seg</code>', '3 boutons <code>.btn</code> 40 px, gouttière 8 ; le choisi en <code>accent</code>.'],
    ['Histoires <code>.hj-set</code>', 'Deux interrupteurs : carte sur l’accueil, notification (app iPhone seulement). Refus d’iOS : l’interrupteur reste éteint et une note dit où l’autoriser.'],
    ['Rythme <code>.hj-time</code>', '1, 2 ou 3 histoires par jour (<code>.pf-seg</code>), puis une ligne par histoire : libellé 14 px, champ d’heure natif 112 × 40. Caché si tout est éteint.'],
    ['Interfaces <code>.skins</code>', '2 colonnes, gouttière 10. « Suit l’univers » d’abord, puis chaque interface. Tuile 86 px : nuancier en haut, nom 30 px mono. Choisie : bord 2 px <code>accent</code>.'],
    ['Interrupteur <code>.toggle</code>', 'Ligne de 52 px, filets haut et bas. <code>.sw-btn</code> 50 × 30, pastille 24.'],
    ['Note <code>.st-note</code>', '12 px <code>ink-soft</code>. En pied : « Tes réglages sont gardés sur cet appareil » (ou « suivent ton compte » une fois connecté), liens Aide · Confidentialité.'],
  ],
});

L.push({
  id: 'LayoutLibrary', title: 'Ma sélection', subtitle: 'Favoris, mixes et écoutes',
  summary: 'L’écran « Ma sélection », ouvert depuis l’accueil ou le Profil : moods favoris, titres favoris, mixes gardés et écoutes récentes.',
  lead: 'Quatre groupes toujours dans le même ordre. Sans compte, tout reste sur l’appareil ; connecté, tout suit sur les autres.',
  phone: phone(
    navbar('Moods', 'Ma sélection') + gap(48) + b(56, 'Ma sélection', 'txt', 'align-items:flex-start') + b(36, 'Gardée sur cet appareil seulement.', 'sub') + gap(6) + b(56, 'Se connecter par e-mail', 'l') + gap(12) +
    b(16, 'Moods favoris', 'lab') + b(56, 'Mini-pochette · nom · univers', 'line') + gap(10) + b(16, 'Titres favoris', 'lab') + b(50, 'Titre · artiste · mood', 'line') + gap(10) + b(16, 'Mixes', 'lab') + b(56, 'Nom du mix', 'line'),
    { on: 'Moods' }),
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
  phone: phone(gap(190) + b(16, 'Électronique · étape 3', 'lab') + gap(4) + b(30, 'Tu écoutes sur…', 'txt') + gap(4) + b(34, 'C’est ton abonnement qui lance les titres. Modifiable à tout moment dans Profil.', 'sub') + gap(12) +
    ['Apple Music', 'Spotify', 'Deezer'].map((n) => b(48, n, 'sec') + gap(8)).join('') + gap(6) + `<div class="mb-r">${b(42, 'Changer d’univers')}${b(42, 'Plus tard')}</div>`, { header: false, full: true }),
  rows: [
    ['Carte <code>.i-app</code>', 'Plein écran, contenu centré, fond et titre de l’univers choisi.'],
    ['Applis <code>.pf-btn</code>', '48 px, 13 px, gouttière 8. Celle déjà choisie passe en <code>accent</code>.'],
    ['Pied <code>.i-next</code>', 'Deux boutons discrets de 42 px : « Changer d’univers », « Plus tard ».'],
  ],
});

L.push({
  id: 'LayoutProfile', title: 'Profil', subtitle: 'Compte, goûts, réseaux, idées',
  summary: 'L’onglet Profil : compte, accès à Ma sélection et aux Settings, puis goûts, réseaux sociaux et idées. Prévu pour la version qui suit la 1.2.',
  lead: 'Rien n’est obligatoire et rien n’est envoyé : le profil reste sur l’appareil. Les réseaux sont de simples liens, sans connexion.',
  phone: phone(b(28, 'Profil', 'txt') + gap(10) + b(16, 'Compte', 'lab') + ['Se connecter par e-mail', 'Ma sélection', 'Settings'].map((n) => b(56, n + ' ›', 'line') + gap(6)).join('') + gap(8) + b(22, 'Tes goûts', 'txt', 'font-size:17px') + gap(8) + b(40, 'Pseudo', 'l', 'border:1px solid rgba(94,88,98,.45);background:transparent') + gap(12) +
    `<div class="mb-r">${['Funk', 'Hip-hop', 'Jazz'].map((n, i) => `<span class="mb-b pill${i === 2 ? ' on' : ''}" style="height:34px;flex:none">${n}</span>`).join('')}</div>`, { on: 'Profil' }),
  rows: [
    ['Lignes <code>.lib-link</code>', '56 px, icône 20 px, titre + sous-titre, chevron.'],
    ['Section <code>.pr-sec</code>', 'Titre 17/22 en gras, marge haute 20.'],
    ['Goûts <code>.tastes</code>', 'Pilules <code>pill-h</code> 34 px à choix multiple, gouttière 8 : 24 styles de musique (<code>src/data/styles.ts</code>). Ils choisissent l’histoire du jour.'],
    ['Réseaux <code>.net</code>', 'Libellé 76 px, champ 40 px, lien « Voir » quand le pseudo est valide.'],
    ['Idées', 'Zone de texte 112 px min, puis bouton 48 px « Envoyer par e-mail ». Le message s’ouvre dans l’appli e-mail.'],
  ],
});

L.push({
  id: 'LayoutPlayer', title: 'Lecteur', subtitle: 'Appli iPhone, Apple Music',
  summary: 'Le grand lecteur, ouvert depuis le mini-lecteur posé au-dessus des onglets : pochette du mood, titre, position, commandes et titres à suivre.',
  lead: 'Seulement dans l’appli iPhone avec Apple Music. Il se ferme en glissant vers le bas, sans couper la musique.',
  phone: phone(`<div style="position:absolute;inset:0;background:rgba(19,17,22,.35)"></div><div style="position:absolute;left:0;right:0;bottom:0;padding:0 16px 16px;background:var(--surface-raised);border-radius:18px 18px 0 0;display:flex;flex-direction:column">` +
    b(32, 'Réduire', '', 'background:transparent') + b(150, 'Pochette 16:9', 'cv') + gap(10) + b(26, 'Titre du morceau', 'txt') + b(20, 'Artiste', 'sub') + gap(6) + b(4, '', 'act') + gap(10) +
    `<div class="mb-r" style="justify-content:center;gap:24px">${['◀◀', '❚❚', '▶▶'].map((i) => b(44, i, '', 'flex:none;width:56px')).join('')}</div>` + gap(10) + `<div class="mb-r">${b(40, 'Voir le mood', 'sec')}${b(40, 'Apple Music', 'sec')}</div></div>`),
  rows: [
    ['Mini-lecteur <code>.player</code>', '56 px, au-dessus des onglets : titre 14/19, artiste 12/16, précédent, pause, suivant, fermer (44 px chacun). Filet de progression 2 px en haut.'],
    ['Feuille <code>.ps</code>', '92 % de la hauteur au plus. Monte en 0,44 s, <code>cubic-bezier(.32,.72,0,1)</code>.'],
    ['Pochette <code>.ps-cover</code>', '16:9, celle du mood, jamais celle de l’album.'],
    ['Position <code>.ps-time</code>', 'Piste de 4 px, poignée 16 px, zone tactile 44 px. Temps en mono, chiffres tabulaires.'],
    ['Commandes <code>.ps-ctl</code>', 'Trois zones de 56 px, gouttière 24. Lecture 40 px, les autres 28 px.'],
    ['À suivre <code>.ps-next</code>', 'Lignes de 52 px, 30 titres au plus.'],
  ],
});

L.push({
  id: 'LayoutShareSheet', title: 'Feuille Partager', subtitle: 'Story, lien, réseaux',
  summary: 'La feuille qui monte du bas pour partager un mood, un titre ou un mix : aperçu de la story, trois actions, puis Facebook, X et WhatsApp. Prévue pour la version qui suit la 1.2.',
  lead: 'La story d’abord : c’est l’action principale. Le lien est copié au même moment, à coller avec le sticker Lien.',
  phone: phone(`<div style="position:absolute;inset:0;background:rgba(19,17,22,.35)"></div><div style="position:absolute;left:0;right:0;bottom:0;padding:20px 16px 16px;background:var(--surface-raised);border-radius:18px 18px 0 0;display:flex;flex-direction:column">` +
    b(28, 'Partager ce mood', 'txt') + b(20, 'Nom du mood', 'sub') + gap(12) + `<div style="display:flex;gap:16px;align-items:center">${b(185, 'Story 9:16', 'cv', 'width:104px')}<div style="flex:1;display:grid;gap:12px">${b(48, 'Story Instagram', 'act')}${b(48, 'Envoyer le lien', 'sec')}${b(48, 'Garder l’image', 'sec')}</div></div>` + gap(14) +
    `<div class="mb-r">${['Facebook', 'X', 'WhatsApp'].map((n) => b(40, n, 'sec')).join('')}</div>` + gap(12) + b(40, 'Annuler', '', 'background:transparent') + '</div>'),
  rows: [
    ['Feuille <code>.pf-sheet</code>', 'Padding 20 / 16 / 16, coins hauts arrondis, monte en 0,44 s. Même base pour toutes les feuilles.'],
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
  phone: phone(`<div style="position:absolute;inset:0;background:rgba(19,17,22,.35)"></div><div style="position:absolute;left:0;right:0;bottom:0;padding:20px 16px 16px;background:var(--surface-raised);border-radius:18px 18px 0 0;display:flex;flex-direction:column">` +
    b(28, 'Retrouve tes favoris partout', 'txt') + b(36, 'Entre ton e-mail, on t’envoie un code. Pas de mot de passe.', 'sub') + gap(12) + b(40, 'ton@email.fr', 'l', 'border:1px solid rgba(94,88,98,.45);background:transparent;text-transform:none') + gap(6) + b(16, 'Message d’erreur', 'lab') + gap(8) + b(48, 'Recevoir le code', 'act') + gap(8) + b(40, 'Annuler', '', 'background:transparent') + '</div>', { on: 'Profil' }),
  rows: [
    ['Champ e-mail', '40 px, texte 16 px, clavier e-mail.'],
    ['Champ code <code>.ac-code</code>', '52 px, 24 px centré, interlettrage 0.3em. iOS propose le code reçu.'],
    ['Erreur <code>.ac-err</code>', '16 px réservés : rien ne bouge quand un message apparaît.'],
    ['Action <code>.ac-go</code>', '48 px, pleine largeur, <code>accent</code>.'],
  ],
});

// ---- écriture
const bundle = fs.readFileSync(OUT + 'components/bundle.css', 'utf8').replace(/\n\/\* Layouts :[\s\S]*$/, '');
fs.writeFileSync(OUT + 'components/bundle.css', bundle.trimEnd() + '\n' + CSS.trim() + '\n');
for (const l of L) {
  fs.mkdirSync(OUT + 'components/' + l.id, { recursive: true });
  fs.writeFileSync(OUT + 'components/' + l.id + '/preview.html', card(l));
  fs.writeFileSync(OUT + 'components/' + l.id + '/README.md',
    `# ${l.id}\n\n${l.summary}\n\n${l.lead}\n\n| Zone | Règle |\n| --- | --- |\n${l.rows.map(([k, v]) => `| ${k.replace(/<\/?code>/g, '`')} | ${v.replace(/<\/?code>/g, '`')} |`).join('\n')}\n\nMesures relevées dans \`src/styles/\` (cadre mobile 375 px). Les univers changent couleurs, polices d'affichage et pochettes, jamais ces hauteurs.\n`);
}
console.log(L.map((l) => l.id).join(' '));
