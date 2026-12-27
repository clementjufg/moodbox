// Fiches « Site web » du design system : la vraie page site/index.html (styles, contenu, script), une section par fiche.
// Appelé par build.mjs. Rien n'est recopié à la main : modifier site/index.html puis relancer suffit.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function site(ROOT, OUT, T, fenetre) {
  const lis = (p) => readFileSync(join(ROOT, p), 'utf8');
  const put = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };
  const change = (s, a, b) => { if (!s.includes(a)) throw new Error('site/index.html a changé, à adapter dans site.mjs : ' + a); return s.replaceAll(a, b); };
  const page = lis('site/index.html');
  const css = page.match(/<style>([\s\S]*?)<\/style>/)[1].trim();
  let corps = page.match(/<body>([\s\S]*?)<script/)[1].trim(), js = page.match(/<script>\n(\{[\s\S]*?)<\/script>\s*<\/body>/)[1];
  corps = change(corps, 'src="/logo.svg"', 'src="../../site/logo.svg"');
  corps = change(corps, 'src="/img/', 'src="../../site/img/');
  corps = corps.replace(/href="\/(support|confidentialite)"/g, 'href="https://moodboxapp.com/$1"');
  js = js.replace(/const APP = .*\n/, "const APP = 'https://moodboxapp.com/app', IMG = '../../site/img/';\n");
  js = change(js, 'e.href=PAGES[', "e.href='https://moodboxapp.com'+PAGES[");
  js = change(change(js, "IMG+l+'-'", "IMG+'fr-'"), "IMG+x+'-'", "IMG+'fr-'"); // seules les images françaises sont jointes
  js = js.replace(/let d; try[\s\S]*?\nlangue\([^\n]*\n/, "langue('fr');\n").replace(/ try\{localStorage[^}]*\}catch\{\}/, '');
  if (/localStorage/.test(js)) throw new Error('site/index.html a changé : langue');
  put('site/site.css', '/* Généré depuis site/index.html par tools/design-system/site.mjs */\n' + css.replace(':root{', ':root:root:root{') + '\n');
  put('site/site.js', lis('site/moods.js') + js);
  copyFileSync(join(ROOT, 'public/logo.svg'), join(OUT, 'site/logo.svg'));
  mkdirSync(join(OUT, 'site/img'), { recursive: true });
  copyFileSync(join(ROOT, 'site/img/appstore-fr.svg'), join(OUT, 'site/img/appstore-fr.svg'));
  const M = [...js.matchAll(/^ \['([\w-]+)','(#\w{6})','(\w+)','([^']+)'/gm)].map((x) => ({ id: x[1], c: x[2], onde: x[3], nom: x[4] }));
  for (const f of [...M.map((m) => m.id), ...[...corps.matchAll(/data-i="([\w-]+)"/g)].map((x) => x[1])]) copyFileSync(join(ROOT, 'site/img/fr-' + f + '.jpg'), join(OUT, 'site/img/fr-' + f + '.jpg'));

  const tete = (sous, h) => '<!-- @dsCard group="Site web" width=1280 height=' + h + ' subtitle="' + sous + '" -->\n<meta charset="utf-8">\n<meta name="theme-color" content="#7C8CFF">\n<link rel="stylesheet" href="../../site/site.css">\n';
  const section = (sous, h, garde, extra = '', apres = '') => tete(sous, h) + '<style>body>header,main>section,body>footer{display:none!important}' + garde.map(([s, d]) => s + '{display:' + d + '!important}').join('') + extra + '</style>\n' + corps + '\n<script src="../../site/site.js"></script>\n' + apres;
  const fiche = (id, preview, resume, lead, regles) => {
    put('components/' + id + '/preview.html', preview);
    put('components/' + id + '/README.md', '# ' + id + '\n\n' + resume + '\n\n' + lead + '\n\n| Zone | Règle |\n| --- | --- |\n' + regles.map(([a, b]) => '| ' + a + ' | ' + b + ' |').join('\n') + '\n\nGénéré depuis `site/index.html`, la page en ligne sur moodboxapp.com.\n');
  };

  /* Structure de la page : la vraie page à 1440 puis 390 px de large, et ses blocs mesurés sur place. */
  put('site/ordinateur.css', '/* Généré : la vitrine à 1440 × 900 */\n' + fenetre(css.replace(':root{', ':root:root:root{'), 1440, 900) + '\n');
  put('site/mobile.css', '/* Généré : la vitrine à 390 × 844 */\n' + fenetre(css.replace(':root{', ':root:root:root{'), 390, 844) + '\n');
  put('site/structure.js', '// Généré par tools/design-system/site.mjs\n' + readFileSync(new URL('./site-structure.js', import.meta.url), 'utf8'));
  const H = 'font:700 20px/1.2 \'Space Grotesk\',sans-serif;margin:0 0 14px';
  const page2 = (id, sous, h, feuille, l, z, coupes, resume, lead, regles) => fiche(id, tete(sous, h).replace('site.css', feuille) +
    '<style>body{padding:28px;font-size:14px}.pl{display:flex;gap:20px;align-items:flex-start}.pl figure{flex:none}.pl figcaption{font:500 12px/20px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#5E5862;margin-bottom:8px}' +
    '.vue,.str{position:relative;overflow:hidden;border-radius:10px;box-shadow:0 0 0 1px rgba(23,22,27,.28);background:#fff}.vue{width:' + l + 'px;zoom:' + z + ';border-radius:' + 10 / z + 'px;font-size:17px}.str{width:' + Math.round(l * z) + 'px}' +
    '.str i{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;font:500 11px/1.1 "IBM Plex Mono",monospace;color:#5E5862;border:1px dashed #a39e97;border-radius:3px;background:#fff}' +
    '.str i.s{align-items:flex-start;justify-content:flex-start;border:0;border-top:1px solid #17161B;border-radius:0;background:#F3EEE6;overflow:visible}.str b{position:relative;z-index:2;padding:3px 6px;background:#17161B;color:#fff;font-weight:500;white-space:nowrap}.str i.s:first-child{border-top:0}' +
    '.regles{border-collapse:collapse;width:100%;margin-top:28px}.regles td{border-top:1px solid rgba(23,22,27,.2);padding:7px 0;vertical-align:top}.regles td:first-child{width:22%;font-weight:600}</style>\n' +
    '<div class="pl">' + coupes.map(() => '<figure><figcaption>Structure</figcaption><div class="str"></div></figure><figure><figcaption>Interface</figcaption><div class="vue"></div></figure>').join('') + '</div>\n' +
    '<table class="regles">' + regles.map(([a, b]) => '<tr><td>' + a.replace(/`/g, '') + '</td><td>' + b.replace(/`/g, '') + '</td></tr>').join('') + '</table>\n<div id="page">' + corps + '</div>\n' +
    '<script src="../../site/structure.js"></script>\n<script>SiteRange(' + JSON.stringify(coupes) + ')</script>\n<script src="../../site/site.js"></script>\n<script>SiteStructure()</script>\n', resume, lead, regles);
  page2('SitePage', 'Structure de la page, ordinateur', 3000, 'ordinateur.css', 1440, 0.42, [''],
    'La vitrine moodboxapp.com sur ordinateur, en entier : structure mesurée à gauche, vraie page à droite.',
    'La page explique l’app et mène à l’App Store. Le jukebox web est à part, sur moodboxapp.com/app : voir le groupe Site app.',
    [['Fenêtre', '1440 × 900 px. Les hauteurs indiquées sont celles de la vraie page.'], ['Ordre', 'Accueil, trois gestes, MoodMix, histoire du jour, univers, services de musique, questions, appel final, pied de page.'], ['Fonds', 'Une couleur pleine par section, bord à bord. Blanc pour les respirations.'], ['Marge `--g`', '5 % de la largeur, 20 px au minimum.'], ['Têtières `.tetiere`', 'Titre et phrase sur deux colonnes, 1,3 / 1, alignés en bas.'], ['Images', 'Un vrai écran de l’app par idée, dans la langue de la page. Coupé par le bas de la section.'], ['Actions', 'Un seul badge App Store par section.']]);
  page2('SitePageMobile', 'Structure de la page, mobile', 3060, 'mobile.css', 390, 0.7, ['', '#hist'],
    'La vitrine sur mobile, en entier : structure mesurée et vraie page, en deux morceaux.',
    'À 860 px et moins, tout passe sur une colonne. Le second morceau est la suite du premier.',
    [['Fenêtre', '390 × 844 px.'], ['Bascule', '860 px : une seule colonne. Le menu disparaît, les langues restent.'], ['Marge `--g`', '20 px.'], ['Accueil', 'Le texte, puis le téléphone, coupé par le bas de la section.'], ['Étapes', 'Les trois couleurs s’empilent.'], ['Univers', 'Lignes de 68 px, moods sur une colonne.']]);

  fiche('SiteHero', section('Accueil : l’humeur change tout', 800, [['body>header', 'flex'], ['#hero', 'grid']], 'body>header{position:absolute}'),
    'L’accueil de la vitrine : une phrase, cinq humeurs, deux façons d’essayer. Toucher une humeur change la couleur, l’onde et l’écran du téléphone.',
    'C’est la seule animation de la page. Le texte ne bouge pas.',
    [['Titre', '46 à 104 px selon la largeur, Space Grotesk 700, approche -0.05em.'], ['Humeurs', 'Cinq boutons de 46 px, bord 2 px. Choisie : fond `site-encre`, texte blanc.'], ['Couleurs', M.map((m) => m.nom + ' `' + m.c + '`').join(', ') + '.'], ['Onde', 'Trait de 15 px à 20 % d’opacité, défile en 16 s. Fixe avec « Réduire les animations ».'], ['Téléphone', '370 px au plus, incliné de 4°, coupé en bas par la section.'], ['Actions', 'Badge App Store, « Essayer dans le navigateur » en lien vers /app.']]);

  fiche('SiteSections', section('Étapes, MoodMix, histoire du jour', 2540, [['#comment', 'block'], ['.duo', 'grid']]),
    'Les sections de présentation : trois étapes côte à côte, puis deux duos texte et écran.',
    'Un titre, une ou deux phrases, un écran. Le téléphone est coupé par le bas de la section.',
    [['Étapes `#etapes`', 'Trois colonnes égales, fonds `#E8C547`, `#4FB8B0`, `#EFA6FF`. Une colonne sous 860 px.'], ['Duo `.duo`', 'Deux colonnes égales : texte à gauche, écran à droite.'], ['MoodMix', 'Fond `#F28C28`, étiquettes de styles sous le texte.'], ['Histoire du jour', 'Fond `#FF4021`, texte `site-encre`.'], ['Texte', '18 px, 32em au plus.']]);

  fiche('SiteUnivers', section('Dix univers qui se déplient', 1604, [['#univers', 'block']], '', "<script>document.querySelectorAll('#univ details')[4].open=true</script>\n"),
    'La liste des dix univers. Un univers se déplie sur place et montre ses 10 moods : nom, description, énergie et tempo.',
    'Jamais de titres de morceaux ici, ni de lien vers le jukebox : on reste sur la page. Un seul univers ouvert à la fois.',
    [['Ligne', '68 à 96 px, fond, encre et police de l’univers. « 10 moods » et +/– à droite.'], ['Moods', 'Colonnes de 300 px au moins, une seule sur mobile. Nom 20 px, description 16 px, énergie et tempo 14 px.'], ['Énergie', 'Cinq carrés de 9 px, de la couleur du texte, avec le mot : « Très calme » à « Intense ».'], ['À corriger', 'Fêtes & saisons : blanc sur `#2a9d8f` ne fait que 3.3:1, trop peu pour les descriptions.']]);

  const nu = (id, cls, html) => '<div id="' + id + '" class="' + cls + '" style="background:none;padding:0;display:block">' + html + '</div>';
  const sw = (c, n) => '<div style="display:flex;gap:12px;align-items:center"><i style="width:52px;height:52px;border-radius:10px;background:' + c + ';box-shadow:inset 0 0 0 1px rgba(23,22,27,.15)"></i><span>' + n + '<br><small style="font-size:14px">' + c + '</small></span></div>';
  fiche('SiteElements', tete('Boutons, liens, textes, couleurs', 900) + '<style>.k{display:grid;grid-template-columns:1fr 1fr;gap:44px 64px;padding:40px}.k h2{' + H + '}.k footer{margin:0;padding:20px 24px;border-radius:14px}</style><div class="k">' +
    '<div><h2>Actions</h2><div class="cta" style="margin:0"><a class="badge"><img src="../../site/img/appstore-fr.svg" width="171" height="54" alt="Télécharger sur l’App Store"></a><a class="lien" href="#">Essayer dans le navigateur</a></div></div>' +
    '<div><h2>Humeurs</h2><div class="moods" style="margin:0"><div><button type="button" aria-pressed="true">Au calme</button><button type="button" aria-pressed="false">Mélancolique</button><button type="button" aria-pressed="false">Tout doux</button></div></div></div>' +
    '<div><h2>Étiquettes de styles</h2>' + nu('mix', '', '<ul style="margin:0"><li class="on">House</li><li>Techno</li><li class="on">Funk</li><li>Blues</li></ul>') + '</div>' +
    '<div><h2>Langues</h2><div class="langs"><button type="button" aria-pressed="true">FR</button><button type="button" aria-pressed="false">EN</button><button type="button" aria-pressed="false">ES</button></div></div>' +
    '<div><h2>Question</h2><details open><summary>C’est gratuit ?</summary><p>Oui, et sans publicité.</p></details><details><summary>Il faut créer un compte ?</summary><p>Non.</p></details></div>' +
    '<div><h2>Pied de page</h2><footer><a class="marque" href="#"><img src="../../site/logo.svg" alt="">mood box</a><a href="#">Instagram</a><a href="#">Aide</a></footer></div>' +
    '<div><h2>Titres et texte</h2><p style="font:700 72px/.94 \'Space Grotesk\';letter-spacing:-.05em">Une humeur</p><p style="font:700 44px/1.02 \'Space Grotesk\';letter-spacing:-.035em;margin-top:18px">Trois gestes</p><p style="font:700 28px/1.1 \'Space Grotesk\';letter-spacing:-.035em;margin-top:18px">Choisis ton univers</p><p style="margin-top:18px">Texte courant en Inter 17 px, interligne 1,5.</p></div>' +
    '<div><h2>Couleurs</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">' + M.map((m) => sw(m.c, m.nom)).join('') + sw('#E8C547', 'Étape 1') + sw('#FF4021', 'Histoire du jour') + sw('#17161B', 'Encre') + '</div></div></div>\n',
    'Les éléments de la vitrine : badge App Store, lien, humeurs, étiquettes, langues, questions, pied de page, textes et couleurs.',
    'La vitrine a ses propres actions : le badge officiel de l’App Store, puis un lien souligné. La règle « mêmes boutons partout » vaut pour l’app et le jukebox web.',
    [['Badge `.badge`', 'Le badge officiel d’Apple, 171 × 54 px, dans la langue de la page. Jamais redessiné ni recoloré, un seul par section.'], ['Lien `.lien`', '44 px de haut, souligné de 2 px.'], ['Humeur', '46 px, pilule, bord 2 px.'], ['Étiquette', '15 px, pilule, bord 2 px. Décorative, jamais cliquable.'], ['Question', '19 px, filet de 2 px, + et –.'], ['Focus', 'Contour de 3 px, décalé de 3 px.']]);

  /* Jetons de la vitrine */
  const garde = (l) => l.filter((t) => !/^(radius-)?site-/.test(t.name));
  T.color.tokens = garde(T.color.tokens).concat([
    { name: 'site-encre', value: '#17161B', usage: 'Vitrine : texte, bouton plein, pied de page.' },
    ...M.map((m) => ({ name: 'site-' + m.id, value: m.c, usage: 'Vitrine : fond de l’accueil pour l’humeur « ' + m.nom + ' ».' })),
    { name: 'site-etape-1', value: '#E8C547', usage: 'Vitrine : fond de la première étape.' },
    { name: 'site-histoire', value: '#FF4021', usage: 'Vitrine : fond de l’histoire du jour.' },
  ]);
  T.radius.tokens = garde(T.radius.tokens).concat({ name: 'radius-site-tel', value: '46px', usage: 'Vitrine : cadre des écrans de l’app.' });
  const g = (name, fontSize, lineHeight, letterSpacing) => ({ name, fontSize, lineHeight, fontWeight: 700, letterSpacing });
  T.type.groups = T.type.groups.filter((x) => x.name !== 'Vitrine').concat({ name: 'Vitrine', family: 'brand', styles: [g('site-h1', '104px', '0.94', '-0.05em'), g('site-h2', '64px', '1.02', '-0.035em'), g('site-h3', '30px', '1.1', '-0.035em'), { name: 'site-texte', family: 'body', fontSize: '17px', lineHeight: '1.5', fontWeight: 400 }] });
}
