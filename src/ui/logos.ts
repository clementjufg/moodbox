/**
 * Logos de l'app à débloquer (src/core/vinyles.ts) : l'égaliseur ne change jamais, seulement ses couleurs et sa matière.
 * Sert à l'écran des récompenses et aux icônes d'iOS (tools/logos.mjs).
 */
const HAUTEURS = [2, 4, 5, 3, 2], COULEURS = ['#7C8CFF', '#4FB8B0', '#E8C547', '#FF8A3D', '#E8413C'];

const points = (c: string | string[], s = 0.8, o = 12): string => '<g transform="translate(' + o + ' ' + o + ') scale(' + s + ')">' + HAUTEURS.map((n, i) =>
  Array.from({ length: n }, (_, j) => '<circle cx="' + (24 + i * 18) + '" cy="' + (92 - j * 16) + '" r="6" fill="' + (typeof c === 'string' ? c : c[i]) + '"/>').join('')).join('') + '</g>';
/** Potard entouré des couleurs des cinq énergies, de la plus calme à la plus intense. */
const potard = (): string => Array.from({ length: 11 }, (_, i) => {
  const a = (135 + i * 27) * Math.PI / 180;
  return '<circle cx="' + (60 + 46 * Math.cos(a)).toFixed(1) + '" cy="' + (62 + 46 * Math.sin(a)).toFixed(1) + '" r="4.8" fill="' + COULEURS[Math.round(i * 0.4)] + '"/>';
}).join('') + '<circle cx="60" cy="62" r="33" fill="#131116"/><path d="M65.200 51.700L71.100 40" stroke="#f3eee6" stroke-width="6" stroke-linecap="round"/>';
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
  'potard-energies': () => ['#f3eee6', potard()],
};

export function logo(id: string): string {
  const [fond, pts, milieu = ''] = DESSIN[id]('lg' + n++);
  return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="120" fill="' + fond + '"/>' + milieu + pts + '</svg>';
}
