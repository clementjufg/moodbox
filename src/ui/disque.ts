import { items, PALS } from '../core/constants';
import { aVinyle, disqueChoisi, estDore } from '../core/vinyles';
import { degradeOr } from './logos';

let n = 0;
const MARBRE = '<rect width="100" height="100" fill="#fff"/><path d="M0 24C22 4 40 40 62 20S92 26 100 12V0H0zM0 60C18 40 34 74 58 52S88 66 100 44V62C82 84 66 62 46 80S14 66 0 82z" fill="#4fb8b0"/><path d="M0 40C26 26 38 58 64 38S90 44 100 30M0 92C24 76 44 104 70 84S94 90 100 78" fill="none" stroke="#1f2b48" stroke-width="5"/>';
const COULEUR: Record<string, string> = { noir: '#1b1d1f', clair: '#9cc2ff', duo: '#ff3d1a' };

/** Un vinyle dans l'un des designs (src/core/vinyles.ts) ou doré ; `etiquette` : la couleur du rond central. */
export function disque(etiquette: string, design: string, classe = 'd'): string {
  const id = 'dq' + n++, noir = design === 'noir';
  const def = design === 'dore' ? degradeOr(id) : design === 'marbre' ? '<pattern id="' + id + '" width="100" height="100" patternUnits="userSpaceOnUse">' + MARBRE + '</pattern>' : '';
  return '<svg class="' + classe + '" viewBox="0 0 100 100" aria-hidden="true">' + (def && '<defs>' + def + '</defs>') + '<circle cx="50" cy="50" r="49" fill="' + (COULEUR[design] ?? 'url(#' + id + ')') + '"' + (design === 'clair' ? ' fill-opacity=".8"' : '') + '/>' +
    (design === 'duo' ? '<path d="M1 50a49 49 0 0 1 98 0z" fill="#ffd23f"/>' : '') +
    // Liseré clair : sans lui, un disque noir disparaît sur les univers sombres.
    '<circle cx="50" cy="50" r="48.400" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.200"/>' +
    '<g fill="none" stroke="' + (noir ? '#6a6e71' : '#1b1d1f') + '" stroke-width=".8" opacity="' + (noir ? 1 : 0.35) + '">' + [44, 39, 34, 29].map((r) => '<circle cx="50" cy="50" r="' + r + '"/>').join('') + '</g>' +
    '<path d="M50 6a44 44 0 0 1 31 13M50 94a44 44 0 0 1-31-13" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>' +
    '<circle cx="50" cy="50" r="18" fill="' + etiquette + '"/><circle cx="50" cy="50" r="3" fill="#1b1d1f"/></svg>';
}

/** Couleur de l'étiquette : la plus claire des deux de la pochette. */
const etiquette = (i: number): string => { const p = PALS[items[i].pal % PALS.length]; return /^#[012]/.test(p[0]) ? p[1] : p[0]; };

/** Le vinyle d'un mood, dans le design choisi ; doré s'il a été gagné sans erreur. */
export const vinyleDe = (i: number, classe?: string): string => disque(etiquette(i), estDore(items[i].id) ? 'dore' : disqueChoisi(), classe);

/** Pochette et disque qui dépasse ; une pochette vide si le vinyle manque. */
export const pochette = (i: number): string => { const a = aVinyle(items[i].id); return '<span class="vy-b"><span class="vy-p">' + (a ? '<canvas data-cover="' + i + '"></canvas>' : '') + '</span>' + (a ? vinyleDe(i) : '') + '</span>'; };
