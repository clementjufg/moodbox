/**
 * Ce que Mood Box retient : favoris, écoutes, mixes et réglages.
 * Tout vit sur l'appareil ; avec un compte, core/account envoie et reçoit les modifications.
 */
export type Kind = 'm' | 't' | 'p' | 'x' | 's';

export interface Item {
  /** Date de modification : la plus récente gagne. */
  t: number;
  d?: string | null;
  /** Retiré (gardé pour prévenir les autres appareils). */
  x?: 1;
  /** Pas encore envoyé au compte. */
  p?: 1;
}

export interface Vault {
  uid?: string; email?: string;
  /** Jeton de session, dans l'app seulement (le site utilise un cookie). */
  token?: string;
  rev: number; at: number;
  items: Record<string, Item>;
}

const KEY = 'moodbox-vault';
const empty = (): Vault => ({ rev: 0, at: 0, items: {} });

function read(): Vault {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v.items === 'object' && v.items) return { ...empty(), ...v };
  } catch { /* stockage indisponible ou illisible */ }
  return empty();
}

export let vault = read();

export function saveVault(): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(vault)); return true; } catch { return false; }
}

/** Autre onglet ouvert : reprend ses modifications au lieu de les écraser. */
addEventListener('storage', (e) => { if (e.key === KEY) vault = read(); });

let onEdit: () => void = () => {};
export const onVaultEdit = (cb: () => void): void => { onEdit = cb; };

const live = (k: Kind, r: string): Item | null => { const i = vault.items[k + ':' + r]; return i && !i.x ? i : null; };

export const has = (k: Kind, r: string): boolean => !!live(k, r);
export const get = (k: Kind, r: string): string | null => live(k, r)?.d ?? null;

/** Références d'un type, de la plus récente à la plus ancienne. */
export function refs(k: Kind): string[] {
  return Object.entries(vault.items).filter(([id, i]) => id.startsWith(k + ':') && !i.x).sort((a, b) => b[1].t - a[1].t).map(([id]) => id.slice(2));
}

function write(k: Kind, r: string, d: string | null, gone: boolean): boolean {
  const id = k + ':' + r, prev = vault.items[id];
  vault.items[id] = { t: Math.max(Date.now(), (prev?.t || 0) + 1), ...(d === null ? {} : { d }), ...(gone ? { x: 1 as const } : {}), p: 1 };
  const ok = saveVault();
  onEdit();
  return ok;
}

export const put = (k: Kind, r: string, d: string | null = null): boolean => write(k, r, d, false);
export const drop = (k: Kind, r: string): boolean => write(k, r, null, true);

/** Oublie les plus anciens au-delà de max, sur cet appareil. */
export function trim(k: Kind, max: number): void {
  refs(k).slice(max).forEach((r) => { delete vault.items[k + ':' + r]; });
  saveVault();
}

/** Vide l'appareil (déconnexion, suppression du compte). */
export function resetVault(): void { vault = empty(); saveVault(); }
