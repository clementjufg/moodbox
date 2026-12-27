/**
 * Logos de l'app à débloquer (src/core/vinyles.ts) : l'égaliseur ne change jamais, seulement ses couleurs et sa matière.
 * Sert à l'écran des récompenses et aux icônes d'iOS (tools/logos.mjs).
 */
const HAUTEURS = [2, 4, 5, 3, 2], COULEURS = ['#7C8CFF', '#4FB8B0', '#E8C547', '#FF8A3D', '#E8413C'];

const points = (c: string | string[], s = 0.8, o = 12): string => '<g transform="translate(' + o + ' ' + o + ') scale(' + s + ')">' + HAUTEURS.map((n, i) =>
  Array.from({ length: n }, (_, j) => '<circle cx="' + (24 + i * 18) + '" cy="' + (92 - j * 16) + '" r="6" fill="' + (typeof c === 'string' ? c : c[i]) + '"/>').join('')).join('') + '</g>';
const pastilles = (hs: number[], c: string): string => hs.map((h, i) => Array.from({ length: h }, (_, j) => '<circle cx="' + (26 + i * 17) + '" cy="' + (94 - j * 17) + '" r="7" fill="' + c + '"/>').join('')).join('');
/** Potard entouré des couleurs des cinq énergies : n points, de la plus calme à la plus intense. */
const potard = (n: number, r: number, bouton: string, trait: string): string => Array.from({ length: n }, (_, i) => {
  const a = (135 + i * 270 / (n - 1)) * Math.PI / 180;
  return '<circle cx="' + (60 + 46 * Math.cos(a)).toFixed(1) + '" cy="' + (62 + 46 * Math.sin(a)).toFixed(1) + '" r="' + r + '" fill="' + COULEURS[Math.round(i * 4 / (n - 1))] + '"/>';
}).join('') + '<circle cx="60" cy="62" r="' + (n > 5 ? 33 : 31) + '" fill="' + bouton + '"/><path d="M65.200 51.700L71.100 40" stroke="' + trait + '" stroke-width="6" stroke-linecap="round"/>';
/** Dégradé d'or, aussi celui des vinyles dorés. */
export const degradeOr = (id: string): string => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbe7a1"/><stop offset=".45" stop-color="#d4a437"/><stop offset=".6" stop-color="#f6d97c"/><stop offset="1" stop-color="#8f6416"/></linearGradient>';

let n = 0;
/** Fond, points, et ce qui passe entre les deux. */
const DESSIN: Record<string, (id: string) => [fond: string, points: string, milieu?: string]> = {
  origine: () => ['#131116', points(COULEURS)],
  papier: () => ['#f3eee6', points(COULEURS)],
  signal: () => ['#ff6a2b', points('#131116')],
  sillon: () => ['#131116', points(COULEURS, 0.5, 30), [56, 49, 42].map((r) => '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#3a363f" stroke-width="2"/>').join('') + '<circle cx="60" cy="60" r="35" fill="#f3eee6"/>'],
  or: (id) => ['#131116', points('url(#' + id + ')'), '<defs>' + degradeOr(id) + '</defs>'],
  veilleuse: (id) => ['#131a33', points(['#7f8fe0', '#a9b8ff', '#ffe9b0', '#a9b8ff', '#7f8fe0']), '<defs><radialGradient id="' + id + '"><stop stop-color="#ffe9b0" stop-opacity=".38"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="54" r="52" fill="url(#' + id + ')"/>'],
  cuir: () => ['#6b3f22', points(['#e39b2e', '#f6dfae', '#f6dfae', '#f6dfae', '#e39b2e']), '<rect x="9" y="9" width="102" height="102" rx="20" fill="none" stroke="#e39b2e" stroke-width="1.6" stroke-dasharray="6 4"/>'],
  velours: () => ['#4a1a28', points('#f1dccb')],
  neon: () => ['#0b0b12', points('#e8ff3b')],
  braise: () => ['#1d1a19', points(['#8e1620', '#b3121c', '#e8413c', '#c9a24a', '#b3121c'])],
  projecteur: () => ['#0e0d10', points(['#f1ece0', '#f5c518', '#f5c518', '#f5c518', '#f1ece0']), '<path d="M60 0L4 120h112z" fill="#f1ece0" opacity=".16"/>'],
  partition: () => ['#fbf6e8', points('#8c1c24'), '<path d="M0 34.400h120M0 47.200h120M0 60h120M0 72.800h120M0 85.600h120" stroke="#b8892e" stroke-width="1" opacity=".7"/>'],
  guirlande: () => ['#1f7a6f', points(['#ffd23f', '#ffffff', '#ff6b6b', '#ffffff', '#ffd23f']), '<path d="M-4 14Q28 38 60 14T124 14" fill="none" stroke="#fff" stroke-width="1.6" opacity=".6"/>'],
  'neon-rose': (id) => ['#1d1240', points(['#57fff0', '#a8b4ff', '#ff4f9a', '#a8b4ff', '#57fff0']), '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d1240"/><stop offset="1" stop-color="#6b1f6e"/></linearGradient></defs><rect width="120" height="120" fill="url(#' + id + ')"/>'],
  bitume: () => ['#c4c4be', points('#141414'), '<path d="M6 86l108-16v18L6 104z" fill="#d7ff1f"/>'],
  // Essais du 28 décembre : ici l'égaliseur change aussi de forme.
  barres: () => ['#f3eee6', HAUTEURS.map((h, i) => '<rect x="' + (18 + i * 17.6) + '" y="' + (98 - h * 15) + '" width="13.600" height="' + h * 15 + '" rx="6.800" fill="' + COULEURS[i] + '"/>').join('')],
  'lettre-m': () => ['#2a3bd6', pastilles([5, 4, 3, 4, 5], '#f3eee6')],
  sourire: () => ['#ffc933', '<circle cx="42" cy="42" r="8" fill="#131116"/><circle cx="78" cy="42" r="8" fill="#131116"/>' + [[27, 66], [39.5, 80], [60, 86], [80.5, 80], [93, 66]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#131116"/>').join('')],
  boite: () => ['#f3eee6', [[36, 50, 0], [48, 36, 1], [60, 24, 2], [72, 36, 3], [84, 50, 4], [48, 52, 1], [60, 40, 2], [72, 52, 3], [60, 56, 2]].map(([x, y, c]) => '<circle cx="' + x + '" cy="' + y + '" r="5.600" fill="' + COULEURS[c] + '"/>').join('') +
    '<path d="M26 64h68v32a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5z" fill="#131116"/><path d="M26 64L15 76M94 64l11 12" stroke="#131116" stroke-width="6" stroke-linecap="round"/>'],
  jukebox: () => ['#131116', [44, 35, 26, 17].map((r, i) => '<path d="M' + (60 - r) + ' 102V62a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0v40" fill="none" stroke="' + [COULEURS[4], COULEURS[3], COULEURS[2], COULEURS[1]][i] + '" stroke-width="6"/>').join('') + '<path d="M51 102V62a9 9 0 0 1 18 0v40z" fill="' + COULEURS[0] + '"/>'],
  cassette: () => ['#e8413c', '<rect x="15" y="30" width="90" height="60" rx="7" fill="#f3eee6"/><rect x="23" y="38" width="74" height="30" rx="3" fill="#131116"/>' + [43, 77].map((x) => '<circle cx="' + x + '" cy="53" r="9.500" fill="#f3eee6"/><circle cx="' + x + '" cy="53" r="4" fill="#131116"/>').join('') + COULEURS.map((c, i) => '<circle cx="' + (36 + i * 12) + '" cy="79" r="4" fill="' + c + '"/>').join('')],
  platine: () => ['#ff8a3d', '<circle cx="92" cy="92" r="80" fill="#131116"/>' + [68, 57, 46].map((r) => '<circle cx="92" cy="92" r="' + r + '" fill="none" stroke="#45404b" stroke-width="2"/>').join('') + '<circle cx="92" cy="92" r="33" fill="#e8c547"/><circle cx="92" cy="92" r="5" fill="#131116"/>'],
  casque: () => ['#4fb8b0', '<path d="M22 72V60a38 38 0 0 1 76 0v12" fill="none" stroke="#131116" stroke-width="8"/><rect x="14" y="62" width="18" height="34" rx="8" fill="#131116"/><rect x="88" y="62" width="18" height="34" rx="8" fill="#131116"/>' + points('#f3eee6', 0.5, 30)],
  potard: () => ['#dcd8cf', Array.from({ length: 11 }, (_, i) => { const a = (135 + i * 27) * Math.PI / 180; return '<circle cx="' + (60 + 46 * Math.cos(a)).toFixed(1) + '" cy="' + (62 + 46 * Math.sin(a)).toFixed(1) + '" r="4.400" fill="' + (i < 7 ? '#ff6a2b' : '#a8a398') + '"/>'; }).join('') + '<circle cx="60" cy="62" r="33" fill="#1b191e"/><path d="M69.500 43.400L77 28.600" transform="translate(-4 8)" stroke="#ff6a2b" stroke-width="6" stroke-linecap="round"/>'],
  'potard-energies': () => ['#f3eee6', potard(11, 4.8, '#131116', '#f3eee6')],
  'potard-cinq': () => ['#f3eee6', potard(5, 8, '#131116', '#f3eee6')],
  'potard-nuit': () => ['#131116', potard(11, 4.8, '#f3eee6', '#131116')],
  onde: () => ['#0f4a36', [1, 3, 5, 2, 4, 2, 1].map((h, i) => { const l = h * 13 + 3; return '<rect x="' + (15 + i * 13.500) + '" y="' + (60 - l / 2) + '" width="9" height="' + l + '" rx="4.500" fill="#f6dfae"/>'; }).join('')],
  pixel: () => ['#9bbc0f', HAUTEURS.map((h, i) => Array.from({ length: h }, (_, j) => '<rect x="' + (20 + i * 17) + '" y="' + (86 - j * 14) + '" width="13" height="11" fill="' + (j === h - 1 ? '#306230' : '#0f380f') + '"/>').join('')).join('')],
  ombre: () => ['#17161a', points('#514d5c')],
};

export function logo(id: string): string {
  const [fond, pts, milieu = ''] = DESSIN[id]('lg' + n++);
  return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="120" fill="' + fond + '"/>' + milieu + pts + '</svg>';
}
