import { items } from './constants';
import { prefs, savePrefs } from './state';
import type { Track } from './types';
import { esc } from './utils';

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

/** Titre des données qui correspond à un titre copié (mix gardé), dans le mood i. */
export function findTrack(i: number, t: Titled): Track | null {
  return (items[i]?.tracks || []).find((x) => x.title === t.title && x.artist === t.artist) || null;
}

export const keyOf = (r: TrackRef): string => r.i + '.' + r.n;

export function parseKey(k: string): (TrackRef & { t: Track }) | null {
  const [i, n] = k.split('.').map(Number);
  const t = items[i]?.tracks?.[n];
  return t ? { i, n, t } : null;
}

/* ---------- Favoris ---------- */

/** Favoris désactivés pendant la phase de test : l'état repart de zéro à chaque ouverture. */
export const FAVS = false;

export const isFavMood = (i: number): boolean => prefs.favMoods.includes(i);
export const isFavTrack = (k: string): boolean => prefs.favTracks.includes(k);

/** Bascule un favori (« m:12 » ou « t:12.3 ») ; renvoie le nouvel état. */
export function toggleFav(id: string): boolean {
  const [kind, v] = id.split(':');
  if (kind === 'm') {
    const i = +v, on = !isFavMood(i);
    prefs.favMoods = on ? [i, ...prefs.favMoods] : prefs.favMoods.filter((x) => x !== i);
    savePrefs();
    return on;
  }
  const on = !isFavTrack(v);
  prefs.favTracks = on ? [v, ...prefs.favTracks].slice(0, 500) : prefs.favTracks.filter((x) => x !== v);
  savePrefs();
  return on;
}

/** Mémorise un titre écouté (30 derniers, sans doublon). */
export function pushPlayed(t: object): void {
  const r = refOf(t);
  if (!r) return;
  const k = keyOf(r);
  prefs.played = [k, ...prefs.played.filter((x) => x !== k)].slice(0, 30);
  savePrefs();
}

const HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>';

export const favLabel = (on: boolean, name: string): string => (on ? 'Retirer ' : 'Ajouter ') + name + (on ? ' des favoris' : ' aux favoris');

/** Bouton cœur d'un titre (rien si le titre n'est pas dans les données). */
export function favTrackBtn(t: Titled): string {
  if (!FAVS) return '';
  const r = refOf(t);
  if (!r) return '';
  const k = keyOf(r), on = isFavTrack(k);
  return '<button type="button" class="fav" data-fav="t:' + k + '" data-fav-name="' + esc(t.title) + '" aria-pressed="' + on + '" aria-label="' +
    esc(favLabel(on, t.title)) + '">' + HEART + '</button>';
}

export const HEART_ICON = HEART;
