import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Track } from './types';
import { prefs } from './state';
import { linkOn } from './platform';

// Lecture dans l'app iPhone avec l'abonnement Apple Music (ios/App/App/AppleMusicPlugin.swift).
// Partout ailleurs, ou sans abonnement, les liens d'écoute gardent leur comportement habituel.

interface NativeState { id: string; title: string; artist: string; playing: boolean }

interface AppleMusic {
  access(): Promise<{ access: 'ok' | 'denied' | 'nosub' }>;
  play(o: { ids: string[]; start: string }): Promise<void>;
  control(o: { action: 'toggle' | 'pause' | 'next' | 'previous' }): Promise<void>;
  open(o: { url: string }): Promise<void>;
  addListener(e: 'state', f: (s: NativeState) => void): Promise<PluginListenerHandle>;
}

const music = registerPlugin<AppleMusic>('AppleMusic');

type Playable = Pick<Track, 'title' | 'artist'> & Partial<Track>;

export interface Now { id: string; title: string; artist: string; playing: boolean; loading: boolean; note: string }

/** Titre en cours ; null tant que rien n'a été lancé depuis Mood Box. */
export let now: Now | null = null;

const MAX_QUEUE = 100;
let access: 'ok' | 'denied' | 'nosub' | null = null;
let listening = false;
let turn = 0;
let known = new Map<string, Playable>();
let changed: () => void = () => {};

export const onPlayer = (f: () => void): void => { changed = f; };

/** Vrai si ce titre peut être lu dans l'app : iPhone, Apple Music choisi, identifiant connu, abonnement non exclu. */
export function playsHere(t: Playable): boolean {
  return Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('AppleMusic') &&
    prefs.platform === 'apple' && !!t.am && (access === null || access === 'ok');
}

const set = (n: Now | null): void => { now = n; changed(); };

function onState(s: NativeState): void {
  // Entre deux files, iOS annonce brièvement un lecteur vide ou l'ancien titre.
  if (!now || now.loading || !s.id) return;
  const k = known.get(s.id);
  set({ id: s.id, title: k?.title || s.title, artist: k?.artist || s.artist, playing: s.playing, loading: false, note: '' });
}

/** Lance t puis la suite de la liste. Sans accès ou sans abonnement, ouvre l'app Musique. */
export async function playHere(t: Playable, list: Playable[]): Promise<void> {
  const mine = ++turn, id = t.am!, prev = now;
  set({ id, title: t.title, artist: t.artist, playing: false, loading: true, note: '' });
  try {
    if (access !== 'ok') access = (await music.access()).access;
    if (mine !== turn) return;
    if (access !== 'ok') {
      set(prev);
      await music.open({ url: linkOn('apple', t) });
      return;
    }
    if (!listening) { listening = true; await music.addListener('state', onState); }
    // La file garde l'ordre de la liste, avec quelques titres avant pour que « précédent » fonctionne.
    const order = [...new Set(list.map((x) => x.am).filter((x): x is string => !!x))];
    if (!order.includes(id)) order.unshift(id);
    const from = Math.max(0, order.indexOf(id) - 20);
    const queue = order.slice(from, from + MAX_QUEUE);
    known = new Map([t, ...list].map((x) => [x.am || '', x]));
    await music.play({ ids: queue, start: id });
    if (mine === turn) set({ id, title: t.title, artist: t.artist, playing: true, loading: false, note: '' });
  } catch {
    if (mine === turn) set({ id, title: t.title, artist: t.artist, playing: false, loading: false, note: 'Ouvrir Apple Music ›' });
  }
}

export function control(action: 'toggle' | 'next' | 'previous'): void {
  if (now?.note && action === 'toggle') { openNow(); return; }
  music.control({ action }).catch(() => {});
}

/** Met en pause et range le lecteur. */
export function closePlayer(): void {
  turn++;
  music.control({ action: 'pause' }).catch(() => {});
  set(null);
}

/** Ouvre le titre en cours dans l'app Musique. */
export function openNow(): void {
  if (now) music.open({ url: linkOn('apple', { title: now.title, artist: now.artist, am: now.id }) }).catch(() => {});
}
