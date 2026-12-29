/**
 * Apple Music dans la page, sur navigateur : même contrat que le lecteur de l'app iPhone (AppleMusicPlugin.swift),
 * donc la barre et le grand lecteur ne changent pas. Rien n'est chargé chez Apple avant le premier titre lancé.
 * Abonnement connecté : titres entiers ; sinon extraits, avec « En entier » pour se connecter.
 */
import { isNative } from './native';
import type { AppleMusic, NativeState } from './player';

interface Item { id: string; attributes?: { name?: string; artistName?: string; durationInMillis?: number } }
interface Kit {
  isAuthorized: boolean; nowPlayingItem?: Item; playbackState: number; currentPlaybackTime: number; currentPlaybackDuration: number;
  queue: { items: Item[] };
  storefrontId: string;
  /** Enchaîne les titres ; absent de la doc d'Apple, et éteint par défaut pour une liste de titres. */
  continuous: boolean;
  api: { music(path: string, q: Record<string, string>): Promise<{ data: { data?: Item[]; meta?: { filters?: { equivalents?: Record<string, { id: string }[]> } } } }> };
  authorize(): Promise<string | void>;
  unauthorize(): Promise<void>;
  setQueue(o: { songs: string[] }): Promise<unknown>;
  changeToMediaAtIndex(i: number): Promise<void>;
  play(): Promise<void>; pause(): void; stop(): Promise<void>;
  skipToNextItem(): Promise<void>; skipToPreviousItem(): Promise<void>;
  seekToTime(t: number): Promise<void>;
  addEventListener(e: string, f: (x: unknown) => void): void;
}
interface MusicKitGlobal {
  configure(o: { developerToken: string; app: { name: string; build: string } }): Promise<Kit>;
  PlaybackStates: Record<string, number>;
}

/** Jeton public signé par tools/jeton-apple.mjs, mis dans la page par vite.config.ts ; absent de l'app et des outils. */
declare const __JETON_APPLE__: string;
const JETON = typeof __JETON_APPLE__ === 'string' ? __JETON_APPLE__ : '';

/** Jeton absent ou périmé : les titres s'ouvrent chez Apple Music, comme avant. */
function valable(): boolean {
  try { return JSON.parse(atob(JETON.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 > Date.now(); } catch { return false; }
}
export const APPLE_WEB: boolean = !!JETON && !isNative() && valable();

const SRC = 'https://js-cdn.music.apple.com/musickit/v3/musickit.js';
const mk = (): MusicKitGlobal | undefined => (window as Window & { MusicKit?: MusicKitGlobal }).MusicKit;
let pret: Promise<Kit> | null = null;

const script = (): Promise<void> => new Promise((ok, ko) => {
  if (mk()) { ok(); return; }
  document.addEventListener('musickitloaded', () => ok(), { once: true });
  const s = document.createElement('script');
  s.src = SRC;
  s.async = true;
  s.onerror = () => { s.remove(); ko(new Error('MusicKit')); };
  document.head.appendChild(s);
});

function kit(): Promise<Kit> {
  return pret ??= (async () => {
    await script();
    return mk()!.configure({ developerToken: JETON, app: { name: 'Mood Box', build: '1' } });
  })().catch((e) => { pret = null; throw e; });
}

/** Un serveur d'Apple refuse parfois une demande valable : on retente avant d'abandonner. */
async function essaie<T>(f: () => Promise<T>): Promise<T> {
  for (let n = 1; ; n++) {
    try { return await f(); } catch (e) { if (n === 4) throw e; await new Promise((ok) => { setTimeout(ok, 150 * n); }); }
  }
}

/** Identifiant du titre dans le pays du compte -> celui de Mood Box (catalogue français). */
const nous = new Map<string, string>();

/** Les identifiants à lire dans le pays du compte, dans l'ordre ; un titre qui n'y existe pas est sauté. */
async function duPays(m: Kit, ids: string[]): Promise<string[]> {
  const songs = '/v1/catalog/' + m.storefrontId + '/songs', la = new Map<string, string>();
  for (const x of (await essaie(() => m.api.music(songs, { ids: ids.join(',') }))).data.data || []) la.set(x.id, x.id);
  const reste = ids.filter((x) => !la.has(x)), lots: string[][] = [];
  while (reste.length) lots.push(reste.splice(0, 25)); // Apple : 25 par demande
  const res = await Promise.all(lots.map((l) => essaie(() => m.api.music(songs, { 'filter[equivalents]': l.join(',') })).catch(() => null)));
  for (const r of res) for (const [k, v] of Object.entries(r?.data.meta?.filters?.equivalents || {})) if (v[0]) la.set(k, v[0].id);
  nous.clear();
  for (const [k, v] of la) nous.set(v, k);
  return ids.map((x) => la.get(x)).filter((x): x is string => !!x);
}

/** Un extrait dure 30 secondes environ alors que le titre entier est bien plus long. */
function etat(m: Kit): NativeState {
  const i = m.nowPlayingItem, d = m.currentPlaybackDuration || 0, entier = (i?.attributes?.durationInMillis || 0) / 1000;
  return {
    id: (i && nous.get(i.id)) || i?.id || '', title: i?.attributes?.name || '', artist: i?.attributes?.artistName || '',
    playing: m.playbackState === mk()!.PlaybackStates.playing, time: m.currentPlaybackTime || 0, duration: d,
    extrait: !m.isAuthorized || (d > 0 && entier > d + 5), connecte: m.isAuthorized,
  };
}

export const appleWeb: AppleMusic = {
  access: async () => ({ access: 'ok' }),
  async play({ ids, start }) {
    const m = await kit();
    const songs = await duPays(m, ids);
    await essaie(() => m.setQueue({ songs }));
    m.continuous = true;
    const k = m.queue.items.findIndex((x) => nous.get(x.id) === start);
    if (k < 0) throw new Error('Titre absent du catalogue');
    await m.changeToMediaAtIndex(k);
    return etat(m);
  },
  async control({ action }) {
    const m = await kit();
    if (action === 'next') await m.skipToNextItem();
    else if (action === 'previous') await (m.currentPlaybackTime > 3 ? m.seekToTime(0) : m.skipToPreviousItem());
    else if (action === 'toggle' && m.playbackState !== mk()!.PlaybackStates.playing) await m.play();
    else m.pause();
  },
  async seek({ time }) { await (await kit()).seekToTime(time); },
  async status() { return etat(await kit()); },
  async open({ url }) { window.open(url, '_blank', 'noopener'); },
  async addListener(_, f) {
    const m = await kit(), S = mk()!.PlaybackStates, dis = () => f(etat(m));
    // Entre deux titres, MusicKit passe par des états d'attente : les montrer ferait clignoter le bouton pause.
    const fixes = [S.playing, S.paused, S.stopped, S.completed];
    m.addEventListener('playbackStateDidChange', () => { if (fixes.includes(m.playbackState)) dis(); });
    m.addEventListener('nowPlayingItemDidChange', () => { if (m.nowPlayingItem) dis(); });
    m.addEventListener('playbackDurationDidChange', dis);
    return { remove: async () => {} };
  },
  /** Ouvre la fenêtre d'Apple ; vrai si le compte est connecté. */
  async connecte() { const m = await kit(); await m.authorize(); return m.isAuthorized; },
};

/** Compte Apple Music gardé par MusicKit dans ce navigateur. */
export function compteApple(): boolean {
  try { return Object.keys(localStorage).some((k) => k.endsWith('.media-user-token')); } catch { return false; }
}

export const deconnecteApple = async (): Promise<void> => { await (await kit()).unauthorize(); };

/** Charge le lecteur d'Apple à l'avance : la fenêtre de connexion doit s'ouvrir au moment même du clic. Vrai si déjà connecté. */
export const prepareApple = async (): Promise<boolean> => (await kit()).isAuthorized;
