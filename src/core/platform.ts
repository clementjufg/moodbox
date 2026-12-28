import type { Mood, Platform, Track } from './types';
import { prefs } from './state';
import { tx } from './i18n';
import { esc } from './utils';

export const PLATFORMS: Record<Platform, string> = { apple: 'Apple Music', spotify: 'Spotify', deezer: 'Deezer' };

type Listenable = Pick<Track, 'title' | 'artist'> & Partial<Track>;

/** Lien d'écoute sur une plateforme : morceau direct si connu, sinon recherche sur cette plateforme. */
export function linkOn(p: Platform, t: Listenable): string {
  const q = encodeURIComponent(t.artist + ' ' + t.title);
  if (p === 'spotify') return t.sp ? 'https://open.spotify.com/track/' + t.sp : 'https://open.spotify.com/search/' + q;
  if (p === 'deezer') return t.dz ? 'https://www.deezer.com/track/' + t.dz : 'https://www.deezer.com/search/' + q;
  return t.am ? 'https://music.apple.com/fr/song/' + t.am : 'https://music.apple.com/fr/search?term=' + q;
}

/** Lien sur la plateforme choisie (Apple Music tant qu'aucune ne l'est : le clic demandera). */
export const link = (t: Listenable): string => linkOn(prefs.platform || 'apple', t);

/** « dans Spotify », ou rien si la plateforme n'est pas encore choisie. */
export const onName = (): string => (prefs.platform ? tx(' dans {0}', PLATFORMS[prefs.platform]) : '');

// Les liens d'écoute portent un numéro qui renvoie au titre : au premier clic, sans plateforme
// choisie, on demande laquelle puis on ouvre le bon lien.
const registry: Listenable[] = [];
const ids = new WeakMap<Listenable, number>();

export function trackOf(id: number): Listenable | undefined {
  return registry[id];
}

/** Attributs d'un lien d'écoute : href, nouvelle fenêtre, numéro du titre. */
export function listenAttrs(t: Listenable): string {
  let id = ids.get(t);
  if (id === undefined) { id = registry.push(t) - 1; ids.set(t, id); }
  return 'href="' + esc(link(t)) + '" target="_blank" rel="noopener" data-listen="' + id + '"' + (t.am ? ' data-am="' + esc(t.am) + '"' : '') + (t.sp ? ' data-sp="' + esc(t.sp) + '"' : '');
}

/** Lien de la playlist du mood sur une plateforme, ou '' si elle n'y existe pas encore. */
export function playlistOn(p: Platform, m: Pick<Mood, 'url' | 'sp'>): string {
  if (p === 'spotify') return m.sp ? 'https://open.spotify.com/playlist/' + m.sp : '';
  if (p === 'apple') return m.url || '';
  return '';
}
