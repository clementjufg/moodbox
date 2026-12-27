/**
 * Profil facultatif : goûts, réseaux et mot à l'équipe.
 * Purement déclaratif, gardé sur l'appareil : il n'est ni envoyé ni synchronisé avec le compte.
 */
import { estGout, stylesDe, type Style } from '../data/styles';

export type Net = 'instagram' | 'facebook' | 'x' | 'tiktok';
export const NETS: Record<Net, { name: string; url: string }> = {
  instagram: { name: 'Instagram', url: 'https://www.instagram.com/' },
  facebook: { name: 'Facebook', url: 'https://www.facebook.com/' },
  x: { name: 'X', url: 'https://x.com/' },
  tiktok: { name: 'TikTok', url: 'https://www.tiktok.com/@' },
};

export type TextField = 'name' | 'artists' | 'wish' | Net;
export const LIMITS: Record<TextField, number> = { name: 30, artists: 200, wish: 1000, instagram: 80, facebook: 80, x: 80, tiktok: 80 };

const KEY = 'moodbox-profile', FIELDS = Object.keys(LIMITS) as TextField[];
type Profile = Record<TextField, string> & { tastes: string[] };
const fresh = (): Profile => ({ ...(Object.fromEntries(FIELDS.map((f) => [f, ''])) as Record<TextField, string>), tastes: [] });

export const profile: Profile = fresh();

export function loadProfile(): void {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!p) return;
    for (const f of FIELDS) if (typeof p[f] === 'string') profile[f] = p[f].slice(0, LIMITS[f]);
    if (Array.isArray(p.tastes)) profile.tastes = p.tastes.filter(estGout);
  } catch { /* stockage indisponible */ }
}

const save = (): void => { try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* stockage indisponible */ } };

export const isField = (f: string | undefined): f is TextField => !!f && f in LIMITS;
export function setField(f: TextField, v: string): void { profile[f] = v.slice(0, LIMITS[f]); save(); }

/** Ajoute ou retire un style des goûts ; renvoie son nouvel état. */
export function toggleTaste(style: string): boolean {
  const on = !profile.tastes.includes(style);
  profile.tastes = on ? [...profile.tastes, style] : profile.tastes.filter((t) => t !== style);
  save();
  return on;
}

/** Un contenu de ces styles répond-il aux goûts choisis ? */
export function aime(styles: Style[]): boolean { const s = stylesDe(profile.tastes); return styles.some((x) => s.has(x)); }

export function resetProfile(): void {
  Object.assign(profile, fresh());
  try { localStorage.removeItem(KEY); } catch { /* stockage indisponible */ }
}

/** Pseudo tiré de « @pseudo », « pseudo » ou d'une adresse collée ; vide s'il n'est pas valable. */
export function handleOf(v: string): string {
  const h = v.trim().replace(/^(https?:\/\/)?([\w-]+\.)*(instagram|facebook|x|twitter|tiktok)\.com\//i, '').replace(/[/?#].*$/, '').replace(/^@/, '');
  return /^[\w.-]{1,50}$/.test(h) && !h.endsWith('.php') ? h : '';
}

export const netUrl = (n: Net): string => { const h = handleOf(profile[n]); return h ? NETS[n].url + h : ''; };
