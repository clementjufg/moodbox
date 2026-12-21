import type { Platform, Tab } from './types';
import { items, SKINS, type Skin } from './constants';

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
  /** Style de transition (phase de test : l'utilisateur compare). */
  trans: Trans;
  recent: number[];
  last: { tab: Tab; row: number; sel: number } | null;
  /** Plateforme d'écoute ; null = pas encore choisie (demandée au premier titre). */
  platform: Platform | null;
  /** Moods favoris (index). */
  favMoods: number[];
  /** Titres favoris et derniers écoutés (« mood.rang », voir core/library). */
  favTracks: string[];
  played: string[];
}

const PK = 'moodbox-mobile-prefs';

// Phase de test : chaque nouvelle ouverture (lien, nouvel onglet, app relancée) repart comme un
// nouvel utilisateur. Un rafraîchissement garde tout : l'état vit dans sessionStorage.
// Pour revenir à une mémoire durable, remplacer `store` par localStorage.
export const store: Storage | null = (() => { try { return sessionStorage; } catch { return null; } })();
try { localStorage.removeItem(PK); localStorage.removeItem('moodbox-mobile-mixes'); } catch { /* ancien stockage durable */ }
export type Trans = 'none' | 'fade' | 'ios' | 'rise' | 'cover';
export const TRANS: Record<Trans, string> = { ios: 'Glissé iOS', fade: 'Fondu court', rise: 'Feuille', cover: 'Pochette', none: 'Aucune' };

export const prefs: Prefs = { skin: 'auto', anim: true, trans: 'ios', recent: [], last: null, platform: null, favMoods: [], favTracks: [], played: [] };

export function loadPrefs(): void {
  try {
    const p = JSON.parse(store?.getItem(PK) || 'null');
    if (!p) return;
    if (p.skin === 'auto' || p.skin in SKINS) prefs.skin = p.skin;
    prefs.anim = p.anim !== false;
    if (p.trans && p.trans in TRANS) prefs.trans = p.trans;
    if (Array.isArray(p.recent)) prefs.recent = p.recent.filter((i: number) => i >= 0 && i < items.length).slice(0, 8);
    if (p.platform === 'apple' || p.platform === 'spotify' || p.platform === 'deezer') prefs.platform = p.platform;
    const okMood = (i: unknown) => typeof i === 'number' && i >= 0 && i < items.length;
    const okTrack = (k: unknown) => typeof k === 'string' && /^\d+\.\d+$/.test(k) && !!items[+k.split('.')[0]]?.tracks?.[+k.split('.')[1]];
    if (Array.isArray(p.favMoods)) prefs.favMoods = p.favMoods.filter(okMood);
    if (Array.isArray(p.favTracks)) prefs.favTracks = p.favTracks.filter(okTrack).slice(0, 500);
    if (Array.isArray(p.played)) prefs.played = p.played.filter(okTrack).slice(0, 30);
    if (p.last && p.last.sel >= 0 && p.last.sel < items.length) prefs.last = p.last;
  } catch { /* stockage indisponible */ }
}

export function savePrefs(): void {
  try { store?.setItem(PK, JSON.stringify(prefs)); } catch { /* stockage indisponible */ }
}
