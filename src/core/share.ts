import { items } from './constants';
import { tx } from './i18n';
import type { MixAnswers, MixResult, MixTrack } from '../moodmix/engine';
import { mxResult } from '../moodmix/engine';
import { refOf } from './library';
import { isNative, WEB_URL } from './native';

// Liens partagés :
//   #m/<id du mood>, ou #m/<id du mood>/<rang du titre> pour l'ouvrir sur un morceau
//   #x/<occasion>.<intensité>.<styles>.<découverte>.<titres>
// Les titres d'un mix tiennent en 3 caractères chacun (base 36 de i*100+n) : le même mix,
// dans le même ordre, s'ouvre chez la personne qui reçoit le lien.

const base = (): string => (isNative() ? WEB_URL : location.origin + location.pathname);

/** `n` : indice du titre à montrer. */
export const moodUrl = (i: number, n = -1): string => base() + '#m/' + items[i].id + (n < 0 ? '' : '/' + (n + 1));

export function mixUrl(ev: string, ans: MixAnswers, res: MixResult): string {
  const codes = res.tracks.map((x) => refOf(x.t)).filter((r) => r).map((r) => (r!.i * 100 + r!.n).toString(36).padStart(3, '0')).join('');
  return base() + '#x/' + [ev, ans.int || '0', (ans.univ || []).join('-'), ans.disc || 'mix', codes].join('.');
}

export type Shared = { kind: 'univ'; r: number } | { kind: 'mood'; i: number; titre?: string } | { kind: 'mix'; ev: string; ans: MixAnswers; res: MixResult } | null;

export function parseHash(h: string): Shared {
  const u = h.match(/^#u\/([A-Ja-j])$/);
  if (u) return { kind: 'univ', r: u[1].toUpperCase().charCodeAt(0) - 65 };
  const m = h.match(/^#m\/([\w-]+)(?:\/(\d{1,3}))?$/);
  if (m) {
    const i = items.findIndex((x) => x.id === m[1]);
    return i >= 0 ? { kind: 'mood', i, titre: items[i].tracks[+(m[2] ?? 0) - 1]?.title } : null;
  }
  const x = h.match(/^#x\/([\w-]+)\.(-?\d)\.([0-9a-z-]*)\.(\w+)\.([0-9a-z]+)$/);
  if (!x) return null;
  const tracks: MixTrack[] = [];
  for (let k = 0; k + 3 <= x[5].length && tracks.length < 100; k += 3) {
    const v = parseInt(x[5].slice(k, k + 3), 36), i = Math.floor(v / 100), t = items[i]?.tracks?.[v % 100];
    if (t) tracks.push({ t, i, e: items[i].energy || 3 });
  }
  if (!tracks.length) return null;
  const ans: MixAnswers = { int: x[2], univ: /^\d*$/.test(x[3]) ? x[3].split('') : x[3].split('-'), // avant la 1.2 : des rangs d'univers accolés
    disc: x[4] };
  return { kind: 'mix', ev: x[1], ans, res: mxResult(x[1], ans, tracks) };
}

/** Partage natif si possible, sinon copie du lien. */
export async function shareLink(title: string, url: string): Promise<'shared' | 'copied' | 'cancel' | 'fail'> {
  if (navigator.share) {
    try { await navigator.share({ title, url }); return 'shared'; } catch (e) { if ((e as Error).name === 'AbortError') return 'cancel'; }
  }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'fail'; }
}

export const shareNote = (r: Awaited<ReturnType<typeof shareLink>>): string =>
  r === 'copied' ? tx('Lien copié.') : r === 'fail' ? tx('Partage impossible ici.') : '';
