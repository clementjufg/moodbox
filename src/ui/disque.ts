import { items, PALS, RS } from '../core/constants';
import { aVinyle, estDore, PAR_SERIE, SERIES, vinyleChoisi } from '../core/vinyles';
import { degradeOr } from './logos';

/** Fond, motif, étiquette. */
const ENCRES: [string, string, string][] = [
  ['#ff3d1a', '#ffd23f', '#f4f1ea'], ['#1f2b48', '#9cc2ff', '#ff6a33'], ['#ffd23f', '#1b1d1f', '#ff3d1a'], ['#0f3b3a', '#8ef0d0', '#ffd23f'],
  ['#f0a6ff', '#6e1f2e', '#ffd23f'], ['#1b1d1f', '#f28c28', '#ffd23f'], ['#9cc2ff', '#1f2b48', '#ff6a33'], ['#e8413c', '#f3eee6', '#9cc2ff'],
  ['#f3eee6', '#7c8cff', '#ff5a3d'], ['#6b3f22', '#f6dfae', '#ff6a33'], ['#4fb8b0', '#131a33', '#f3eee6'], ['#35264a', '#f0a6ff', '#8ef0d0'],
];

const f = (x: number): number => Math.round(x * 100) / 100;
const pt = (r: number, a: number): string => f(50 + r * Math.cos(a)) + ' ' + f(50 + r * Math.sin(a));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
/** Le motif, dans un carré de 100 découpé en rond. Tout est fixe : un vinyle a toujours le même dessin. */
const MOTIFS: Record<string, (c: string) => string> = {
  uni: () => '',
  duo: (c) => '<path d="M0 0h100v50H0z" fill="' + c + '"/>',
  rayons: (c) => '<path d="' + range(8).map((i) => 'M50 50L' + pt(60, (i * Math.PI) / 4) + 'L' + pt(60, ((i + 0.5) * Math.PI) / 4) + 'z').join('') + '" fill="' + c + '"/>',
  cible: (c) => '<g fill="none" stroke="' + c + '" stroke-width="7"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="27"/></g>',
  eclats: (c) => '<g fill="' + c + '">' + range(26).map((i) => { const a = i * 2.4, r = 20 + ((i * 13) % 29), [x, y] = pt(r, a).split(' '); return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + f(2 + ((i * 7) % 6)) + '" ry="' + f(1.2 + ((i * 5) % 3)) + '" transform="rotate(' + f((a * 180) / Math.PI) + ' ' + x + ' ' + y + ')"/>'; }).join('') + '</g>',
  damier: (c) => '<path d="' + range(64).filter((i) => (i + (i >> 3)) % 2).map((i) => 'M' + (i % 8) * 12.5 + ' ' + (i >> 3) * 12.5 + 'h12.5v12.5h-12.5z').join('') + '" fill="' + c + '"/>',
  spirale: (c) => '<path d="M' + range(91).map((i) => pt(16 + i * 0.4, i * 0.21)).join('L') + '" fill="none" stroke="' + c + '" stroke-width="5"/>',
  marbre: (c) => '<path d="M0 22C22 2 40 38 62 18S92 24 100 10V0H0zM0 62C18 42 34 76 58 54S88 68 100 46V64C82 86 66 64 46 82S14 68 0 84z" fill="' + c + '"/><path d="M0 42C26 28 38 60 64 40S90 46 100 32M0 96C24 80 44 108 70 88S94 94 100 82" fill="none" stroke="' + c + '" stroke-width="3"/>',
  vagues: (c) => '<path d="' + range(6).map((i) => 'M-4 ' + (8 + i * 17) + 'q13.500 -12 27 0t27 0t27 0t27 0').join('') + '" fill="none" stroke="' + c + '" stroke-width="7"/>',
  petales: (c) => '<g fill="' + c + '">' + range(8).map((i) => '<ellipse cx="50" cy="19" rx="8.500" ry="17" transform="rotate(' + i * 45 + ' 50 50)"/>').join('') + '</g>',
};

let n = 0;
/** Un vinyle de la collection ; doré, il gagne une étiquette et un bord en or. encre : d'autres couleurs que les siennes. */
export function disque(v: number, dore = false, classe = 'd', encre?: [string, string, string]): string {
  const id = 'dq' + n++, serie = Math.floor(v / PAR_SERIE), [fond, motif, rond] = encre ?? ENCRES[(serie + (v % PAR_SERIE) * 2) % ENCRES.length];
  return '<svg class="' + classe + '" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="' + id + '"><circle cx="50" cy="50" r="49"/></clipPath>' + (dore ? degradeOr(id + 'o') : '') + '</defs>' +
    '<g clip-path="url(#' + id + ')"><path d="M0 0h100v100H0z" fill="' + fond + '"/>' + MOTIFS[SERIES[serie].id](motif) + '</g>' +
    '<g fill="none" stroke="#131116" stroke-width=".7" opacity=".28">' + [44, 39, 34, 29, 24].map((r) => '<circle cx="50" cy="50" r="' + r + '"/>').join('') + '</g>' +
    '<path d="M50 6a44 44 0 0 1 31 13M50 94a44 44 0 0 1-31-13" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>' +
    // Liseré clair : sans lui, un disque sombre disparaît sur les univers sombres.
    (dore ? '<circle cx="50" cy="50" r="46.500" fill="none" stroke="url(#' + id + 'o)" stroke-width="5"/>' : '<circle cx="50" cy="50" r="48.400" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.200"/>') +
    '<circle cx="50" cy="50" r="17" fill="' + (dore ? 'url(#' + id + 'o)' : rond) + '"/><circle cx="50" cy="50" r="17" fill="none" stroke="#131116" stroke-opacity=".3"/><circle cx="50" cy="50" r="3" fill="#131116"/></svg>';
}

/** Un vinyle gagné, dans sa version ; sinon un rond en pointillés. */
export const vinyle = (v: number, classe?: string): string => (aVinyle(v) ? disque(v, estDore(v), classe) : '<span class="vy-vide"></span>');

const rvb = (c: string): number[] => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const ecart = (a: string, b: string): number => Math.hypot(...rvb(a).map((x, k) => x - rvb(b)[k]));
/** Deux couleurs claires de plus : certains univers ont huit pochettes sombres. */
const EN_PLUS: [string, string, string][] = [['#8ef0d0', '#1f2b48', '#ff3d1a'], ['#f28c28', '#131a33', '#f3eee6']];
/** Couleurs du disque d'un mood : jamais deux fois les mêmes dans un univers, jamais proches de sa pochette. Fixes. */
function encreDe(i: number): [string, string, string] {
  const libres = [...ENCRES, ...EN_PLUS], debut = i - (i % RS);
  for (let k = debut; ; k++) {
    const fond = PALS[(items[k].pal | 0) % PALS.length][0], de = libres.findIndex((e) => ecart(e[0], fond) > 150), [e] = libres.splice(Math.max(0, de), 1);
    if (k === i) return e;
  }
}

/** Pochette d'un mood et son disque : le motif du vinyle choisi dans la collection (uni tant qu'aucun n'est gagné), aux couleurs du mood. */
export function pochette(i: number): string {
  const v = vinyleChoisi();
  return '<div class="ps-cover"><canvas data-cover="' + i + '"></canvas>' + disque(v ?? 0, v !== null && estDore(v), 'd', encreDe(i)) + '</div>';
}
