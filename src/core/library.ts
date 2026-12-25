import { items } from './constants';
import { tx } from './i18n';
import type { Track } from './types';
import { esc } from './utils';
import { drop, has, put, refs, trim } from './vault';

/** Position d'un titre dans les données : mood i, rang n. */
export interface TrackRef { i: number; n: number }

type Titled = Pick<Track, 'title' | 'artist'>;

let where: WeakMap<object, TrackRef> | null = null;

/** Retrouve la position d'un titre des données (objet d'origine). */
export function refOf(t: object): TrackRef | null {
  if (!where) {
    const w = new WeakMap<object, TrackRef>();
    items.forEach((m, i) => (m.tracks || []).forEach((x, n) => w.set(x, { i, n })));
    where = w;
  }
  return where.get(t) || null;
}

/* ---------- Identifiant stable ---------- */

// Un titre est reconnu par son nom et son artiste, pas par son rang : un favori survit aux
// changements de catalogue, et le même titre dans deux moods n'a qu'un seul cœur.
const norm = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Identifiant de 53 bits (cyrb53) en base 36. Ne pas modifier : il est enregistré dans les comptes. */
export function tid(t: Titled): string {
  const s = norm(t.title) + '|' + norm(t.artist);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

type Found = TrackRef & { t: Track };
let byId: Map<string, Found> | null = null;

/** Titre du catalogue pour un identifiant ; dans le mood i de préférence. */
export function trackById(id: string, i?: number): Found | null {
  if (i !== undefined) {
    const n = (items[i]?.tracks || []).findIndex((t) => tid(t) === id);
    if (n >= 0) return { i, n, t: items[i].tracks[n] };
  }
  if (!byId) {
    const m = new Map<string, Found>();
    items.forEach((x, mi) => (x.tracks || []).forEach((t, n) => { const k = tid(t); if (!m.has(k)) m.set(k, { i: mi, n, t }); }));
    byId = m;
  }
  return byId.get(id) || null;
}

/* ---------- Favoris et écoutes ---------- */

export const MAX_FAV_TRACKS = 1000;
const MAX_PLAYED = 30;

export const isFavMood = (i: number): boolean => has('m', items[i].id);
export const isFavTrack = (id: string): boolean => has('t', id);

export const favMoods = (): number[] => refs('m').map((id) => items.findIndex((m) => m.id === id)).filter((i) => i >= 0);
export const favTracks = (): Found[] => refs('t').map((id) => trackById(id)).filter((x): x is Found => !!x);
export const played = (): Found[] => refs('p').map((id) => trackById(id)).filter((x): x is Found => !!x);

/** Bascule un favori (« m:<id du mood> » ou « t:<id du titre> ») ; renvoie le nouvel état. */
export function toggleFav(id: string): boolean {
  const k = id[0] === 'm' ? 'm' : 't', r = id.slice(2), on = !has(k, r);
  if (on && k === 't' && refs('t').length >= MAX_FAV_TRACKS) return false;
  if (on) put(k, r); else drop(k, r);
  return on;
}

/** Mémorise un titre écouté (30 derniers, sans doublon). */
export function pushPlayed(t: Titled): void {
  put('p', tid(t));
  trim('p', MAX_PLAYED);
}

export const clearPlayed = (): void => refs('p').forEach((r) => drop('p', r));

const HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>';

export const favLabel = (on: boolean, name: string): string => (on ? tx('Retirer {0} des favoris', name) : tx('Ajouter {0} aux favoris', name));

/** Bouton cœur d'un titre (rien si le titre n'est pas dans les données). */
export function favTrackBtn(t: Titled): string {
  if (!refOf(t)) return '';
  const k = tid(t), on = isFavTrack(k);
  return '<button type="button" class="fav" data-fav="t:' + k + '" data-fav-name="' + esc(t.title) + '" aria-pressed="' + on + '" aria-label="' +
    esc(favLabel(on, t.title)) + '">' + HEART + '</button>';
}

export const HEART_ICON = HEART;
