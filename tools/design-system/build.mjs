// Régénère depuis le code la bibliothèque par univers du design system « Mood Box · design system ».
//   node tools/design-system/build.mjs <dossier project/ du design system>
// Lit tokens.json dans ce dossier (à relire d'abord dans l'artefact) et n'y remplace que les entrées des univers.
// La publication dans l'artefact reste une étape à part (Claude, sur demande).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { site } from './site.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../..'), OUT = resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('usage : node tools/design-system/build.mjs <dossier project/>'); process.exit(1); }
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const put = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };

const UNI = {
  veille: 'Nuit bleutée, lueurs douces, titres en italique.',
  lounge: 'Hi-fi des années 70 : façade crème, noyer et ambre.',
  velours: 'Coffret de parfum : satin prune, filets champagne, serif italique.',
  club: 'Machine acid façon TB-03 : panneau alu sérigraphié, afficheur rouge.',
  overdrive: 'Tête d’ampli : tolex noir, passepoil doré, titrage gothique.',
  projection: 'Salle de cinéma : velours noir et or des fauteuils.',
  concert: 'Salle de concert : velours rouge, dorures, ivoire des partitions.',
  calendrier: 'Papier blanc et confettis, rouge et vert de fête, écriture ronde.',
  chrome: 'Diner des années 50 : menthe, crème et néons.',
  block: 'Béton, stickers et bombe de peinture.',
};
const USE = { bg: 'Fond de l’écran', card: 'Fond des cartes', ink: 'Texte principal', 'ink-soft': 'Texte secondaire', accent: 'Bouton principal, onglet actif, lecture', 'accent-ink': 'Texte posé sur accent', btn: 'Bouton secondaire', 'btn-ink': 'Texte de bouton secondaire', lcd: 'Fond de l’afficheur', 'lcd-ink': 'Texte de l’afficheur' };

/* ---------- Variables de chaque univers, lues dans les feuilles de style ---------- */
const css = ['skins', 'club', 'velours'].map((f) => read('src/styles/' + f + '.css')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const vars = (body) => Object.fromEntries([...body.matchAll(/--([\w-]+):((?:url\("[^"]*"\)|"[^"]*"|[^;"])+)/g)].map((x) => [x[1], x[2].trim()]));
const base = vars(css.match(/:root\{([^}]*)\}/)[1]);
const SK = {};
for (const id of Object.keys(UNI)) {
  SK[id] = { ...base };
  for (const x of css.matchAll(new RegExp(':root\\[data-skin="' + id + '"\\]\\{([^}]*)\\}', 'g'))) Object.assign(SK[id], vars(x[1]));
}
const consts = read('src/core/constants.ts');
const NAMES = [...consts.match(/ROW_NAMES = \[([\s\S]*?)\];/)[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1]);
const PALS = [...consts.match(/PALS[^=]*= \[([\s\S]*?)\n\];/)[1].matchAll(/\['(#\w+)', '(#\w+)'\]/g)].map((x) => [x[1], x[2]]);
const ENERGY = ['', 'Très calme', 'Calme', 'Modéré', 'Énergique', 'Intense'];
const moods = JSON.parse(read('src/data/moods.json'));
const fam = (s) => s.split(',')[0].replace(/["']/g, '').trim();
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const lum = (h) => { const x = h.replace('#', ''), f = x.length === 3 ? [...x].map((c) => c + c).join('') : x; const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (s) => /^#([\da-f]{3}|[\da-f]{6})$/i.test(s || '');

/* ---------- Feuille de style et script partagés ---------- */
const order = [...read('src/main.ts').matchAll(/import '\.\/styles\/(\w+\.css)'/g)].map((x) => x[1]).filter((f) => f !== 'launch.css' && f !== 'ordinateur.css');
const inline = (s) => s.replace(/url\("\.\.\/assets\/([\w/-]+\.svg)"\)/g, (_, f) => 'url("data:image/svg+xml,' + encodeURIComponent(read('src/assets/' + f).trim()) + '")');
const app = inline(order.map((f) => read('src/styles/' + f)).join('\n'));
put('univers/app.css', '/* Généré par tools/design-system/build.mjs : ' + order.join(', ') + ' */\n' + app + '\n' + readFileSync(join(HERE, 'univers.css'), 'utf8'));

/* ---------- Vrais écrans de l'app, pour les fiches Layouts ---------- */
/** Une fiche fait 1200 px de large : les règles du téléphone (375 × 667) ou de l'ordinateur (1440 × 900) sont appliquées d'office. */
const fenetre = (s, w, h) => {
  let out = '', i = 0;
  for (const m of s.matchAll(/@media ?([^{]*)\{/g)) {
    if (m.index < i) continue;
    let n = 1, j = m.index + m[0].length;
    while (n) { const c = s[j++]; if (c === '{') n++; else if (c === '}') n--; }
    const corps = s.slice(m.index + m[0].length, j - 1), dims = [...m[1].matchAll(/\((min|max)-(width|height):(\d+)px\)/g)];
    out += s.slice(i, m.index);
    i = j;
    if (!dims.length) { out += s.slice(m.index, j); continue; }
    if (dims.some(([, b, d, v]) => { const x = d === 'width' ? w : h; return b === 'min' ? x < +v : x > +v; })) continue;
    const reste = m[1].replace(/\((min|max)-(width|height):\d+px\)/g, '').replace(/\band\b/g, ' ').trim();
    out += reste ? '@media ' + reste + '{' + corps + '}' : corps;
  }
  return (out + s.slice(i)).replace(/(-?[\d.]+)(vw|[sd]?vh)\b/g, (_, n, u) => +((n * (u === 'vw' ? w : h)) / 100).toFixed(2) + 'px');
};
const cadre = '\nhtml,body{height:auto}body{display:block;padding:0;margin:0}.mb-ph .app{color:var(--ink)}\n';
put('univers/ecran.css', '/* Généré : l’app à 375 × 667 */\n' + fenetre(app, 375, 667) + '\n.uni{display:none}' + cadre);
put('univers/ordinateur.css', '/* Généré : l’app à 1440 × 900 */\n' + fenetre(app + '\n' + inline(read('src/styles/ordinateur.css')), 1440, 900) + cadre);
const JOUR = '-04-05';
const faux = {
  core: 'const n=()=>!!window.MB_NATIF;let q=[],i=0;const s=()=>{const t=q[i]||"";return{id:t,title:"",artist:"",playing:true,time:74,duration:228}};const music={access:async()=>({access:"ok"}),play:async(o)=>{q=o.ids;i=Math.max(0,q.indexOf(o.start));return s()},control:async()=>{},seek:async()=>{},status:async()=>s(),open:async()=>{},addListener:async()=>({remove(){}})};export const Capacitor={isNativePlatform:n,getPlatform:()=>n()?"ios":"web",isPluginAvailable:(p)=>n()&&(p==="AppleMusic"||p==="AppLogo")};export const registerPlugin=(p)=>p==="AppLogo"?{get:async()=>({id:"origine"}),set:async()=>{}}:music;',
  autres: 'const r=async()=>({display:"granted",notifications:[],remove(){}});const p=new Proxy({},{get:(_,k)=>k==="then"?undefined:r});export const StatusBar=p,SplashScreen=p,Haptics=p,LocalNotifications=p,Style={},ImpactStyle={};',
};
faux.apple = 'export let APPLE_WEB=true;window.MB_SANS_WEB=()=>{APPLE_WEB=false};let q=[],i=0;const s=()=>({id:q[i]||"",title:"",artist:"",playing:true,time:11,duration:window.MB_NATIF?228:30,...(window.MB_NATIF?{time:74}:{extrait:true,connecte:false})});export const appleWeb={access:async()=>({access:"ok"}),play:async(o)=>{q=o.ids;i=Math.max(0,q.indexOf(o.start));return s()},control:async()=>{},seek:async()=>{},status:async()=>s(),open:async()=>{},addListener:async()=>({remove(){}}),connecte:async()=>true};export const compteApple=()=>false,deconnecteApple=async()=>{},prepareApple=async()=>false;';
faux.spotify = `async function charge(): Promise<Api> {
  return { createController: (el, _o, f) => {
    const p = document.createElement('div');
    p.textContent = 'Lecteur fourni par Spotify · 80 px';
    p.style.cssText = 'flex:1;height:80px;box-sizing:border-box;display:grid;place-items:center;border:1px dashed currentColor;border-radius:12px;font-size:13px;text-align:center';
    el.replaceWith(p);
    f({ loadEntity() {}, play() {}, destroy() {}, addListener() {} });
  } };
}
`;
const cites = new Set([...(read('src/data/histoires.ts') + read('src/data/anniversaires.ts').split('\n').filter((l) => l.includes(JOUR)).join('\n')).matchAll(/track: (?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g)].map((x) => (x[1] ?? x[2]).replace(/\\/g, '')));
await build({
  entryPoints: [join(HERE, 'ecrans.ts')], bundle: true, minify: true, format: 'iife', charset: 'utf8', target: 'safari15', outfile: join(OUT, 'univers/ecrans.js'),
  define: { __JETON_APPLE__: '""', __CONTENUS__: '{"v":1,"h":"","a":"","q":"","m":{}}', 'import.meta.env.VITE_API_BASE': '"/hors-ligne"', COQUE: JSON.stringify(read('index.html').match(/<div class="app" id="app">[\s\S]*?<\/nav>\s*<\/div>/)[0]) },
  plugins: [{ name: 'app', setup: (b) => {
    b.onResolve({ filter: /^@capacitor\// }, (x) => ({ path: x.path, namespace: 'capacitor' }));
    b.onLoad({ filter: /.*/, namespace: 'capacitor' }, (x) => ({ loader: 'js', contents: x.path.endsWith('/core') ? faux.core : faux.autres }));
    // Les fiches n'embarquent qu'une douzaine de titres par mood : les totaux affichés restent les vrais.
    b.onLoad({ filter: /src\/(app|ui\/intro|ui\/screens)\.ts$/ }, (x) => ({ loader: 'ts', contents: readFileSync(x.path, 'utf8').replaceAll('nombre(totalTracks(items))', 'nombre(10000)').replace("count('#i-n2', tot", "count('#i-n2', 10000").replaceAll("tx('{0} titres', m.tracks.length)", "tx('{0} titres', 100)") }));
    // Lecteurs du site : rien n'est chargé chez Apple ni chez Spotify, un état fixe et une place vide les remplacent.
    b.onLoad({ filter: /core\/apple-web\.ts$/ }, () => ({ loader: 'js', contents: faux.apple }));
    b.onLoad({ filter: /ui\/lecteur-web\.ts$/ }, (f) => {
      const src = readFileSync(f.path, 'utf8'), s = src.replace(/function charge\(\)[\s\S]*?\n\}\n/, faux.spotify);
      if (s === src) throw new Error('lecteur-web.ts : charge() introuvable');
      return { loader: 'ts', contents: s };
    });
    b.onLoad({ filter: /ui\/launch\.ts$/ }, () => ({ loader: 'ts', contents: 'export const openLaunch = (f: () => void): void => f();' }));
    b.onLoad({ filter: /moods\.lang\.json$/ }, () => ({ loader: 'json', contents: '{}' }));
    b.onLoad({ filter: /data\/lang\.ts$/ }, () => ({ loader: 'ts', contents: 'export const DICO = {};' }));
    b.onLoad({ filter: /data\/histoires\.lang\.ts$/ }, (f) => ({ loader: 'ts', contents: readFileSync(f.path, 'utf8').replace(/(export const \w+[^=]*= )\{[\s\S]*\n\};/, '$1{} as any;') }));
    b.onLoad({ filter: /data\/anniversaires\.ts$/ }, (f) => ({ loader: 'ts', contents: readFileSync(f.path, 'utf8').split('\n').filter((l) => !/^\s*\{ nom:/.test(l) || l.includes(JOUR)).join('\n') }));
    b.onLoad({ filter: /moods\.json$/ }, () => ({ loader: 'json', contents: JSON.stringify(moods.map(({ tags, tracks, ...m }) => ({ ...m, tags: [], tracks: tracks.filter((t, i) => i < 12 || cites.has(t.title)).map(({ title, artist, am }) => ({ title, artist, am })) }))) }));
  } }],
});

await build({
  entryPoints: [join(HERE, 'univers.ts')], bundle: true, minify: true, format: 'iife', charset: 'utf8', target: 'safari15', outfile: join(OUT, 'univers/univers.js'),
  plugins: [{ name: 'moods', setup: (b) => {
    b.onLoad({ filter: /moods\.lang\.json$/ }, () => ({ loader: 'json', contents: '{}' })); // fiches en français : ni traductions ni histoires
    b.onLoad({ filter: /data\/lang\.ts$/ }, () => ({ loader: 'ts', contents: 'export const DICO = {};' }));
    b.onLoad({ filter: /moods\.json$/ }, () => ({ loader: 'json', contents: JSON.stringify(moods.map(({ url, tags, sp, tracks, ...m }) => ({ ...m, tags: [], tracks: tracks.slice(0, 2).map(({ title, artist }) => ({ title, artist })) }))) }));
    b.onLoad({ filter: /data\/histoires(\.lang)?\.ts$/ }, (f) => ({ loader: 'ts', contents: readFileSync(f.path, 'utf8').replace(/(export const \w+[^=]*= )([[{])[\s\S]*\n[\]}];/, (_, d, o) => d + (o === '[' ? '[];' : '{};')) }));
  } }],
});

// Le logo du code est à /logo.svg : absent du design system, il est posé dans les scripts.
for (const n of ['ecrans', 'univers']) { const f = join(OUT, 'univers', n + '.js'); writeFileSync(f, readFileSync(f, 'utf8').replaceAll('/logo.svg', 'data:image/svg+xml,' + encodeURIComponent(read('public/logo.svg').trim()))); }

// Obligatoire : sans ce fichier, la page du design system n'exécute aucun script et les fiches Univers et Site web restent vides.
put('components/bundle.js', 'window.MoodBox = window.MoodBox || {};\n');

/* ---------- Logos des univers ---------- */
const LOGO = { veille: 'tasse fumante', lounge: 'vinyle', velours: 'lèvres', club: 'potard', overdrive: 'guitare en V', projection: 'clap', concert: 'piano', calendrier: 'confettis', chrome: 'cassette', block: 'boombox' };
const GL = 'assets/Logos des univers/';
for (const id of Object.keys(UNI)) put(GL + id + '.svg', read('src/assets/univers/' + id + '.svg'));
put(GL + 'README.md', '# Logos des univers\n\nUn petit dessin par univers, à droite de « mood box » dans l’en-tête : 20 px, jamais seul ni à la place du vumètre.\n\n' + Object.keys(UNI).map((id, r) => '- `' + id + '.svg` : ' + LOGO[id] + ', ' + NAMES[r] + '.').join('\n') + '\n\nCopiés depuis `src/assets/univers/` du code. Grille de 64, aplats, trois ou quatre couleurs.\n');

/* ---------- Logos de l'app à débloquer, dessinés par src/ui/logos.ts ---------- */
const { logo } = await import('data:text/javascript;base64,' + Buffer.from((await build({ entryPoints: [join(ROOT, 'src/ui/logos.ts')], format: 'esm', write: false })).outputFiles[0].text).toString('base64'));
const LOGOS = [...read('src/core/vinyles.ts').match(/LOGOS: Lot\[\] = \[([\s\S]*?)\n\];/)[1].matchAll(/id: '([^']+)', nom: '([^']+)', n: (\d+|NB_VINYLES)/g)].map((x) => ({ id: x[1], nom: x[2], n: +x[3] || (x[3] === '0' ? 0 : 60) })), GA = 'assets/Logos à débloquer/';
for (const l of LOGOS) put(GA + l.id + '.svg', logo(l.id).replace(' aria-hidden="true"', '') + '\n');
put(GA + 'README.md', '# Logos à débloquer\n\nSeize icônes pour l’app iPhone, à partir de la 1.4. L’égaliseur garde sa forme : seules ses couleurs et sa matière changent. Seule exception, Potard énergies : un bouton de volume entouré des couleurs des cinq énergies, de la plus calme à la plus intense.\n\nSur l’iPhone, chaque icône garde les mêmes couleurs en mode clair et en mode sombre.\n\n' +
  LOGOS.map((l) => '- `' + l.id + '.svg` : ' + l.nom + ', ' + (l.n === 0 ? 'toujours disponible' : 'à ' + l.n + ' vinyles') + '.').join('\n') +
  '\n\nCe sont des récompenses, pas des variantes de la marque : communication, site et App Store gardent le logo Origine. Dessinés dans `src/ui/logos.ts`, exportés pour iOS par `tools/logos.mjs`.\n');

/* ---------- Vinyles et dessins ---------- */
const galerie = (id, h, sous, fn, readme) => {
  put('components/' + id + '/preview.html', '<!-- @dsCard group="Collection et histoires" width=1200 height=' + h + ' subtitle="' + sous + '" -->\n<meta charset="utf-8">\n<link rel="stylesheet" href="../../univers/ecran.css">\n<style>body{background:#f3eee6;color:#131116;font-family:"IBM Plex Sans",sans-serif;padding:28px 32px}#u section{margin-bottom:34px}#u h2{margin:0 0 16px;font:700 20px/1.2 "Space Grotesk",sans-serif;letter-spacing:-.02em}#u [class^=g]{display:grid;gap:22px 24px}#u .g5{grid-template-columns:repeat(5,1fr)}#u .g6{grid-template-columns:repeat(6,1fr)}#u .g8{grid-template-columns:repeat(8,1fr)}#u b{display:block;margin-top:8px;font-size:14px;line-height:18px}#u small{display:block;font-size:12px;line-height:16px;color:#5e5862}#u .vs{margin-bottom:22px}#u .d{display:block;width:100%}#u .vy-i{width:100%;height:auto;aspect-ratio:1;border-radius:23%;box-shadow:0 0 0 1px rgba(19,17,22,.16)}#u .ds{display:flex;align-items:center;justify-content:center;height:150px;padding:10px;border-radius:8px;overflow:hidden}#u .ds svg{max-width:100%;max-height:130px;overflow:hidden}#u .no{--ink:#131116}</style>\n<div id="u"></div>\n<script src="../../univers/ecrans.js"></script>\n<script>' + fn + '()</script>\n');
  put('components/' + id + '/README.md', readme);
};
galerie('Vinyles', 2890, 'Soixante vinyles, états, logos à débloquer', 'MoodVinyles', '# Vinyles\n\nLes récompenses de la collection : 60 vinyles, sans lien avec les moods. Dix motifs, six couleurs chacun.\n\n| Geste | Gain |\n| --- | --- |\n| Finir le quiz du jour | 1 vinyle par jour, doré sans erreur |\n| Partager une histoire | 1 par jour |\n| Partager un anniversaire | 1 par jour |\n| Partager un mood ou un MoodMix | 1 par jour |\n| Voir le compte Instagram | 1, une seule fois |\n\n- Le nombre de vinyles débloque les seize logos de l’app.\n- Écouter ne rapporte rien. Un like non plus : Meta interdit de l’échanger contre une récompense, ne jamais en demander un.\n- Même ordre pour tout le monde, jamais au hasard.\n- Aplats, un motif, une étiquette. Un liseré clair garde les disques sombres lisibles.\n- À trouver : rond en pointillés, jamais de cadenas.\n- Ne jamais renommer un motif ni changer son rang : ils sont rangés chez les gens.\n- Code : `disque()` dans `src/ui/disque.ts`, `logo()` dans `src/ui/logos.ts`, règles dans `src/core/vinyles.ts`.\n');
galerie('Dessins', 3330, 'Visuels des histoires et du quiz', 'MoodDessins', '# Dessins\n\nLes visuels des histoires du jour et du quiz : des dessins propres à une histoire, et douze passe-partout pour les suivantes.\n\nIci à l’arrêt ; dans l’app, chacun a un seul mouvement.\n\n- Aplats francs, encre #1b1d1f, pas de dégradé.\n- Un passe-partout permet d’ajouter une histoire par le site, sans nouvelle version de l’app. Toujours sur un fond clair : à l’encre, il disparaît sur le noir.\n- Ne jamais renommer un dessin : les histoires déjà en ligne l’appellent par son nom.\n- Dans le quiz, le dessin ne doit pas donner la réponse.\n- Code : `src/ui/dessins.ts` et `src/ui/dessins-communs.ts`.\n');

/* ---------- Une fiche par univers ---------- */
const low = [];
Object.keys(UNI).forEach((id, r) => {
  const s = SK[id], C = 'Univers' + Cap(id), ms = moods.slice(r * 10, r * 10 + 10);
  put('components/' + C + '/preview.html', '<!-- @dsCard group="Univers" width=1200 height=1340 subtitle="' + NAMES[r].replace(/&/g, 'et') + '" -->\n<link rel="stylesheet" href="../../univers/app.css">\n<div id="u"></div>\n<script src="../../univers/univers.js"></script>\n<script>MoodUnivers(' + JSON.stringify(id) + ')</script>\n');
  const pairs = [['ink', 'card'], ['ink-soft', 'card'], ['accent-ink', 'accent'], ['btn-ink', 'btn'], ['lcd-ink', 'lcd']].filter(([a, b]) => hex(s[a]) && hex(s[b])).map(([a, b]) => [a, b, ratio(s[a], s[b])]);
  pairs.filter((p) => p[2] < 4.5).forEach((p) => low.push(id + ' ' + p[0] + '/' + p[1] + ' ' + p[2].toFixed(1)));
  put('components/' + C + '/README.md', `# ${C}\n\n${NAMES[r]} : interface « ${Cap(id)} ». ${UNI[id]}\n\nGénéré depuis le code (\`src/styles/skins.css\`) : la fiche affiche les vrais composants de l’appli.\n\n## Logo\n\n${Cap(LOGO[id])}, 20 px à droite de « mood box » : \`${GL}${id}.svg\`.\n\n## Typographies\n\n| Rôle | Police |\n| --- | --- |\n| Titres | ${fam(s.display)}${s['display-tt'] === 'uppercase' ? ', en capitales' : ''}${s['display-style'] === 'italic' ? ', en italique' : ''} |\n| Texte | ${fam(s.body)} |\n| Afficheur | ${fam(s.lcdfont)} |\n| Boutons | IBM Plex Mono, comme partout |\n\n## Couleurs\n\n| Token | Valeur | Rôle |\n| --- | --- | --- |\n${Object.keys(USE).map((k) => `| \`${id}-${k}\` | ${s[k]} | ${USE[k]} |`).join('\n')}\n\n## Contrastes\n\n| Couple | Rapport |\n| --- | --- |\n${pairs.map(([a, b, n]) => `| ${a} sur ${b} | ${n.toFixed(1)}:1${n < 4.5 ? ', trop faible pour du petit texte' : ''} |`).join('\n')}\n\n## Les 10 moods\n\n| Mood | Énergie | bpm | Fond | Trait |\n| --- | --- | --- | --- | --- |\n${ms.map((m) => { const p = PALS[(m.pal | 0) % PALS.length]; return `| ${m.name} | ${ENERGY[m.energy]} | ${m.bpm} | ${p[0]} | ${p[1]} |`; }).join('\n')}\n\nL’univers change les couleurs, les titres et l’afficheur. Il ne change jamais la forme, la taille ni la police des boutons.\n`);
});

/* ---------- Tokens : couleurs et titres des univers, polices hébergées ---------- */
const T = JSON.parse(readFileSync(join(OUT, 'tokens.json'), 'utf8')), ids = Object.keys(UNI), isU = (n) => ids.some((i) => n.startsWith(i + '-'));
T.color.tokens = T.color.tokens.filter((t) => !isU(t.name)).concat(ids.flatMap((id, r) => Object.keys(USE).filter((k) => /^(#|rgba?\()/.test(SK[id][k] || '')).map((k) => ({ name: id + '-' + k, value: SK[id][k], usage: NAMES[r] + ' : ' + USE[k].toLowerCase() + '.' }))));
T.type.families = Object.fromEntries(Object.entries(T.type.families).filter(([k]) => !k.startsWith('titre-')).concat(ids.map((id) => ['titre-' + id, SK[id].display.replace(/'/g, '"')])));
T.type.groups = T.type.groups.filter((g) => g.name !== 'Titres des univers').concat({ name: 'Titres des univers', family: 'titre-club', styles: ids.map((id, r) => ({ name: 'titre-' + id, family: 'titre-' + id, fontSize: '24px', lineHeight: '28px', fontWeight: +SK[id]['display-weight'] || 400, ...(SK[id]['display-style'] === 'italic' && { fontStyle: 'italic' }), ...(/em$/.test(SK[id]['display-ls']) && { letterSpacing: SK[id]['display-ls'].replace(/^\./, '0.') }), sample: SK[id]['display-tt'] === 'uppercase' ? NAMES[r].toUpperCase() : NAMES[r] })) });
// Polices de l'appli : sous-ensemble latin, qui couvre le français.
const seen = new Set();
T.type.fonts = [...(read('public/fonts/app.css') + read('public/fonts/pages.css')).matchAll(/@font-face\s*\{([^}]*)\}/g)].map((x) => x[1]).filter((b) => /-latin\.woff2/.test(b)).map((b) => {
  const g = (k) => (b.match(new RegExp(k + ':\\s*([^;]+)')) || [])[1]?.trim().replace(/['"]/g, ''), file = b.match(/fonts\/([\w-]+-latin\.woff2)/)[1];
  if (!seen.has(file)) { seen.add(file); mkdirSync(join(OUT, 'fonts'), { recursive: true }); copyFileSync(join(ROOT, 'public/fonts', file), join(OUT, 'fonts', file)); }
  return { family: g('font-family'), file: 'fonts/' + file, weight: g('font-weight'), style: g('font-style') || 'normal' };
}).filter((f, i, all) => all.findIndex((x) => x.family + x.weight + x.style === f.family + f.weight + f.style) === i);
site(ROOT, OUT, T, fenetre);
put('tokens.json', JSON.stringify(T, null, 1) + '\n');
execFileSync(process.execPath, [join(HERE, 'layouts.mjs'), OUT + '/'], { stdio: 'inherit' });
console.log(ids.length + ' univers, ' + T.color.tokens.length + ' couleurs, ' + seen.size + ' polices');
console.log('Contrastes sous 4.5 : ' + (low.join(' ; ') || 'aucun'));
