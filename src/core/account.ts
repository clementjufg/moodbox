import { isNative } from './native';
import { lang, tx } from './i18n';
import { applySettings, resetPrefs } from './state';
import { onVaultEdit, resetVault, saveVault, vault, type Item } from './vault';

// Compte facultatif : connexion par code reçu par e-mail, puis synchronisation du coffre (core/vault).

const API = (import.meta.env.VITE_API_BASE as string | undefined) || 'https://api.moodboxapp.com';
const BATCH = 300;
const DAY = 86_400_000;

export class ApiError extends Error {
  constructor(public code: string) { super(code); }
}

async function call<T>(method: string, path: string, body?: unknown, keepalive = false): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (vault.token) headers.Authorization = 'Bearer ' + vault.token;
  let r: Response;
  try {
    r = await fetch(API + path, { method, headers, keepalive, credentials: isNative() ? 'omit' : 'include', body: body === undefined ? undefined : JSON.stringify(body) });
  } catch { throw new ApiError('offline'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(d.error || 'server');
  return d as T;
}

export const MESSAGES: Record<string, string> = {
  offline: 'Pas de connexion. Réessaie dans un instant.',
  bad_email: 'Cette adresse e-mail n’est pas valide.',
  bad_code: 'Ce code n’est pas le bon.',
  code_expired: 'Ce code n’est plus valable. Demandes-en un nouveau.',
  slow_down: 'Trop de demandes. Réessaie un peu plus tard.',
  mail_failed: 'L’e-mail n’a pas pu partir. Réessaie plus tard.',
  signed_out: 'Ta session est terminée. Reconnecte-toi.',
};
export const messageOf = (e: unknown): string => tx(MESSAGES[(e as ApiError)?.code] || '') || tx('Un problème est survenu. Réessaie plus tard.');

export const signedIn = (): boolean => !!vault.uid;
export const accountEmail = (): string => vault.email || '';

/* ---------- Synchronisation ---------- */

let onRemote: () => void = () => {};
/** Appelé quand des modifications arrivent d'un autre appareil, ou que la session se termine. */
export const onRemoteChange = (cb: () => void): void => { onRemote = cb; };

interface Row { k: string; r: string; d: string | null; t: number; x: 0 | 1 }
interface Reply { id: string; email: string; rev: number; items: Row[] }

let running: Promise<void> | null = null, again = false, timer = 0;

async function pass(keepalive: boolean): Promise<void> {
  const uid = vault.uid;
  // Le serveur oublie les éléments retirés après 90 jours : au-delà, on repart de ce qu'il connaît.
  if (vault.at && Date.now() - vault.at > 80 * DAY) {
    for (const [id, i] of Object.entries(vault.items)) if (!i.p) delete vault.items[id];
    vault.rev = 0;
  }
  let changed = false, more = true;
  while (more) {
    const sent = Object.entries(vault.items).filter(([, i]) => i.p).slice(0, BATCH);
    const changes = sent.map(([id, i]) => ({ k: id[0], r: id.slice(2), d: i.d ?? null, t: i.t, x: i.x || 0 }));
    const res = await call<Reply>('POST', '/sync', { since: vault.rev, changes }, keepalive);
    if (vault.uid !== uid) return; // déconnecté pendant l'envoi
    sent.forEach(([id, i]) => { const cur = vault.items[id]; if (cur && cur.t === i.t) delete cur.p; });
    for (const row of res.items) {
      const id = row.k + ':' + row.r, cur = vault.items[id];
      if (cur?.p && cur.t > row.t) continue; // modifié ici entre-temps : partira au prochain envoi
      if (!cur || cur.t !== row.t || !!cur.x !== !!row.x || (cur.d ?? null) !== row.d) changed = true;
      const it: Item = { t: row.t };
      if (row.d !== null) it.d = row.d;
      if (row.x) it.x = 1;
      vault.items[id] = it;
    }
    vault.rev = res.rev;
    vault.at = Date.now();
    vault.email = res.email;
    saveVault();
    more = sent.length === BATCH;
  }
  if (changed) { applySettings(); onRemote(); }
}

/** Envoie et reçoit les modifications. Sans compte, ne fait rien. */
export function syncNow(keepalive = false): Promise<void> {
  clearTimeout(timer);
  timer = 0;
  if (!signedIn()) return Promise.resolve();
  if (running) { again = true; return running; }
  running = pass(keepalive).catch((e) => {
    if ((e as ApiError).code === 'signed_out') {
      // Session finie : on garde ce qui est sur l'appareil ; owner évite de le mélanger à un autre compte.
      localStorage.setItem('moodbox-owner', vault.uid || '');
      delete vault.uid; delete vault.token;
      saveVault();
      onRemote();
    }
    throw e;
  }).finally(() => { running = null; if (again) { again = false; void syncNow().catch(() => {}); } });
  return running;
}

export function startSync(): void {
  onVaultEdit(() => {
    if (!signedIn()) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => void syncNow().catch(() => {}), 2000);
  });
  void syncNow().catch(() => {});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden ? timer : Date.now() - vault.at > 60_000) void syncNow(document.hidden).catch(() => {});
  });
  addEventListener('online', () => void syncNow().catch(() => {}));
}

/* ---------- Compte ---------- */

export const askCode = (email: string): Promise<unknown> => call('POST', '/auth/start', { email, lang });

/** Vérifie le code, ouvre la session et réunit les favoris de l'appareil avec ceux du compte. */
export async function signIn(email: string, code: string): Promise<void> {
  const r = await call<{ id: string; email: string; token?: string }>('POST', '/auth/verify', { email, code });
  const owner = localStorage.getItem('moodbox-owner');
  if (owner && owner !== r.id) { resetVault(); resetPrefs(); }
  localStorage.removeItem('moodbox-owner');
  Object.assign(vault, { uid: r.id, email: r.email, rev: 0, at: 0 });
  if (r.token) vault.token = r.token;
  for (const i of Object.values(vault.items)) i.p = 1;
  saveVault();
  await syncNow().catch(() => {}); // connecté quand même : nouvel essai automatique plus tard
}

/** Déconnecte et vide l'appareil. Refuse si des modifications n'ont pas pu être envoyées. */
export async function signOut(): Promise<void> {
  await syncNow().catch((e) => { if ((e as ApiError).code !== 'signed_out') throw e; });
  await call('POST', '/auth/logout', {}).catch(() => {});
  resetVault();
  resetPrefs();
}

export async function deleteAccount(): Promise<void> {
  await call('DELETE', '/account');
  resetVault();
  resetPrefs();
}

export const exportAccount = (): Promise<unknown> => call('GET', '/account/export');
