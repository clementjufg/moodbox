import type { Platform, Tab } from './types';
import { items, SKINS, type Skin } from './constants';
import { get, put } from './vault';
import { isLang, phoneLang, setLang, type Lang } from './i18n';
import { resetHistoires } from './histoires';
import { resetProfile } from './profile';
import { resetQuiz } from './quiz';

export interface SurprisePick { i: number; n: number }

export interface Snapshot {
  tab: Tab; row: number; sel: number; q: string; tq: string; sp: SurprisePick | null; scroll: number;
}

/** État de navigation de l'app. */
export const st = {
  row: 3,
  sel: 30,
  tab: 'moods' as Tab,
  /** Recherche globale. */
  q: '',
  /** Filtre de la playlist ouverte. */
  tq: '',
  /** Champ de filtre de la playlist déplié. */
  tqOpen: false,
  sp: null as SurprisePick | null,
  hist: [] as Snapshot[],
};

export interface Prefs {
  skin: 'auto' | Skin;
  anim: boolean;
  recent: number[];
  last: { tab: Tab; row: number; sel: number } | null;
  /** Plateforme d'écoute ; null = pas encore choisie (demandée au premier titre). */
  platform: Platform | null;
  /** Dernier titre lancé (mood i, rang n), pour « Reprendre ». */
  reprise: { i: number; n: number } | null;
  /** Mood au centre de chaque univers, sur l'accueil du téléphone. */
  bac: number[];
  /** Langue choisie d'un drapeau ; null = celle du téléphone. */
  lang: Lang | null;
}

const PK = 'moodbox-mobile-prefs';

const store: Storage | null = (() => { try { return localStorage; } catch { return null; } })();
const fresh = (): Prefs => ({ skin: 'auto', anim: true, recent: [], last: null, platform: null, reprise: null, bac: [], lang: null });
export const prefs: Prefs = fresh();

const isPlatform = (p: unknown): p is Platform => p === 'apple' || p === 'spotify' || p === 'deezer';
const isSkin = (p: unknown): p is Prefs['skin'] => p === 'auto' || (typeof p === 'string' && p in SKINS);

/** Met l'app dans la langue choisie, sinon dans celle du téléphone. */
export const suitTelephone = (): void => setLang(prefs.lang ?? phoneLang());

export function loadPrefs(): void {
  try {
    const p = JSON.parse(store?.getItem(PK) || 'null');
    if (!p) return;
    if (isSkin(p.skin)) prefs.skin = p.skin;
    prefs.anim = p.anim !== false;
    if (Array.isArray(p.recent)) prefs.recent = p.recent.filter((i: number) => i >= 0 && i < items.length).slice(0, 8);
    if (isPlatform(p.platform)) prefs.platform = p.platform;
    if (isLang(p.lang)) prefs.lang = p.lang;
    if (items[p.reprise?.i]?.tracks[p.reprise.n]) prefs.reprise = { i: p.reprise.i, n: p.reprise.n };
    if (Array.isArray(p.bac)) p.bac.slice(0, 10).forEach((i: unknown, r: number) => { if (Number.isInteger(i) && items[i as number]) prefs.bac[r] = i as number; });
    if (p.last && p.last.sel >= 0 && p.last.sel < items.length) prefs.last = p.last;
  } catch { /* stockage indisponible */ } finally { suitTelephone(); }
}

export function savePrefs(): void {
  try { store?.setItem(PK, JSON.stringify(prefs)); } catch { /* stockage indisponible */ }
}

/** Remet les réglages de départ et efface le profil (déconnexion, suppression du compte) : l'appli de musique sera redemandée. */
export function resetPrefs(): void {
  Object.assign(prefs, fresh());
  savePrefs();
  resetProfile();
  resetHistoires();
  resetQuiz();
  suitTelephone();
}

/** Change un réglage qui suit le compte. */
export function setPref<K extends 'skin' | 'anim' | 'platform' | 'lang'>(k: K, v: Prefs[K]): void {
  prefs[k] = v;
  savePrefs();
  put('s', k, String(v));
  if (k === 'lang') suitTelephone();
}

/** Reprend les réglages reçus du compte. */
export function applySettings(): void {
  const skin = get('s', 'skin'), platform = get('s', 'platform'), anim = get('s', 'anim'), choisie = get('s', 'lang');
  if (isSkin(skin)) prefs.skin = skin;
  if (isPlatform(platform)) prefs.platform = platform;
  if (anim) prefs.anim = anim !== 'false';
  if (isLang(choisie)) prefs.lang = choisie;
  savePrefs();
  suitTelephone();
}
