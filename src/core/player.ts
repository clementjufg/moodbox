import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Track } from './types';
import { prefs } from './state';
import { tx } from './i18n';
import { linkOn } from './platform';
import { APPLE_WEB, appleWeb } from './apple-web';

// Lecture dans l'app iPhone avec l'abonnement Apple Music (ios/App/App/AppleMusicPlugin.swift).
// Sur navigateur, le lecteur vient d'Apple (apple-web.ts). Partout ailleurs, ou sans abonnement, les liens d'écoute gardent leur comportement habituel.

export interface NativeState { id: string; title: string; artist: string; playing: boolean; time: number; duration: number; extrait?: boolean; connecte?: boolean }

export interface AppleMusic {
  access(): Promise<{ access: 'ok' | 'denied' | 'nosub' }>;
  play(o: { ids: string[]; start: string }): Promise<NativeState>;
  control(o: { action: 'toggle' | 'pause' | 'next' | 'previous' }): Promise<void>;
  seek(o: { time: number }): Promise<void>;
  status(): Promise<NativeState>;
  open(o: { url: string }): Promise<void>;
  connecte?(): Promise<boolean>;
  addListener(e: 'state', f: (s: NativeState) => void): Promise<PluginListenerHandle>;
}

const web = Capacitor.getPlatform() === 'web' && APPLE_WEB;
const music = web ? appleWeb : registerPlugin<AppleMusic>('AppleMusic');

type Playable = Pick<Track, 'title' | 'artist'> & Partial<Track>;

export interface Now {
  id: string; title: string; artist: string; playing: boolean; loading: boolean; note: string;
  /** Position relevée à l'instant `at` (performance.now) ; entre deux relevés, progress() la prolonge. */
  time: number; duration: number; at: number;
  /** Navigateur seulement : 'connexion' si se connecter donnerait le titre entier, 'seul' si le compte n'a pas l'abonnement. */
  extrait?: 'connexion' | 'seul';
}

/** Titre en cours ; null tant que rien n'a été lancé depuis Mood Box. */
export let now: Now | null = null;

const MAX_QUEUE = 100;
let access: 'ok' | 'denied' | 'nosub' | null = null;
let listening = false;
let turn = 0;
let queue: Playable[] = [];
let changed: () => void = () => {};

export const onPlayer = (f: () => void): void => { changed = f; };

/** Vrai si ce titre peut être lu dans l'app : iPhone, Apple Music choisi, identifiant connu, abonnement non exclu. */
export function playsHere(t: Playable): boolean {
  return (web || (Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('AppleMusic'))) &&
    prefs.platform === 'apple' && !!t.am && (access === null || access === 'ok');
}

const set = (n: Now | null): void => { now = n; changed(); };

function onState(s: NativeState): void {
  // Entre deux files, iOS annonce brièvement un lecteur vide ou l'ancien titre.
  if (!now || now.loading || !s.id) return;
  set(fromState(s));
}

function fromState(s: NativeState): Now {
  const k = queue.find((t) => t.am === s.id);
  return {
    id: s.id, title: k?.title || s.title, artist: k?.artist || s.artist, playing: s.playing, loading: false, note: '',
    time: s.time, duration: s.duration, at: performance.now(),
    ...(s.extrait ? { extrait: s.connecte ? 'seul' as const : 'connexion' as const } : {}),
  };
}

const still = (t: Playable, o: Partial<Now>): Now =>
  ({ id: t.am!, title: t.title, artist: t.artist, playing: false, loading: false, note: '', time: 0, duration: 0, at: performance.now(), ...o });

/** Position actuelle dans le titre, en secondes. */
export function progress(): number {
  if (!now) return 0;
  const t = now.time + (now.playing ? (performance.now() - now.at) / 1000 : 0);
  return now.duration ? Math.min(now.duration, t) : t;
}

/** Titre en cours et suite de la file. */
export const current = (): Playable | null => (now && queue.find((t) => t.am === now!.id)) || null;
export const upNext = (): Playable[] => {
  const i = now ? queue.findIndex((t) => t.am === now!.id) : -1;
  return i < 0 ? [] : queue.slice(i + 1);
};

/** Passe directement à un titre de la file. */
export function jumpTo(id: string): void {
  const t = queue.find((x) => x.am === id);
  if (t) void playHere(t, queue);
}

export function seek(time: number): void {
  if (!now || now.loading) return;
  set({ ...now, time, at: performance.now() });
  music.seek({ time }).catch(() => {});
}

/** Recale l'affichage au retour dans l'app : la musique a pu avancer écran verrouillé. */
export function refresh(): void {
  if (now && !now.loading && !now.note) music.status().then(onState).catch(() => {});
}

/** Lance t puis la suite de la liste. Sans accès ou sans abonnement, ouvre l'app Musique. */
export async function playHere(t: Playable, list: Playable[]): Promise<void> {
  const mine = ++turn, id = t.am!, prev = now;
  set(still(t, { loading: true }));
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
    const order = [...new Map(list.filter((x) => x.am).map((x) => [x.am!, x])).values()];
    if (!order.some((x) => x.am === id)) order.unshift(t);
    const from = Math.max(0, order.findIndex((x) => x.am === id) - 20);
    queue = order.slice(from, from + MAX_QUEUE);
    const s = await music.play({ ids: queue.map((x) => x.am!), start: id });
    if (mine === turn) set(s.id ? fromState(s) : still(t, { playing: s.playing }));
  } catch {
    if (mine === turn) set(still(t, { note: tx('Ouvrir Apple Music ›') }));
  }
}

export function control(action: 'toggle' | 'next' | 'previous'): void {
  if (now?.note && action === 'toggle') { openNow(); return; }
  if (now?.loading) return; // la lecture démarre déjà : un deuxième toucher la mettrait en pause
  music.control({ action }).catch(() => {});
}

/** Navigateur : connecte le compte Apple Music, puis reprend le titre en entier. */
export async function enEntier(): Promise<void> {
  const t = current();
  if (!t || !music.connecte) return;
  try { if (await music.connecte()) await playHere(t, queue); } catch { /* fenêtre d'Apple refermée : l'extrait continue */ }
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
