/**
 * Liens Spotify mis à jour sans nouvelle version de l'app : elle lit moodboxapp.com/liens.json
 * (produit par vite.config.ts à chaque mise en ligne) deux fois par jour au plus.
 * Hors ligne, ou si le fichier est illisible, l'app garde les liens qu'elle a déjà.
 */
import { items } from './constants';
import { cle } from './cle';
import { isNative, WEB_URL } from './native';

const KEY = 'moodbox-liens', DELAI = 12 * 3600e3;

/** m : playlist de chaque mood ; t : morceau de chaque titre, par empreinte. */
export interface Liens { m: Record<string, string>; t: Record<string, string> }

const objet = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const valable = (x: unknown): x is Liens => objet(x) && objet(x.m) && objet(x.t);
/** Identifiant Spotify : tout le reste est ignoré, il finit dans une adresse. */
const id = (x: unknown): x is string => typeof x === 'string' && /^[A-Za-z0-9]{22}$/.test(x);

/** Complète ou corrige les liens connus ; n'en retire jamais. Rend le nombre de changements. */
export function appliquer(l: Liens): number {
  let n = 0;
  const pose = (o: { sp?: string }, v: unknown): void => { if (id(v) && o.sp !== v) { o.sp = v; n++; } };
  for (const m of items) {
    pose(m, l.m[m.id]);
    for (const t of m.tracks) pose(t, l.t[cle(t.artist, t.title)]);
  }
  return n;
}

let vu = 0, enCours = false;

/** Au démarrage : les liens reçus la dernière fois, avant le premier affichage. */
export function loadLiens(): void {
  if (!isNative()) return;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!objet(s) || !valable(s.l)) return;
    appliquer(s.l);
    if (typeof s.t === 'number' && s.t <= Date.now()) vu = s.t;
  } catch { /* stockage indisponible ou illisible */ }
}

/** Demande les nouveaux liens au site, sans rien envoyer ni bloquer l'affichage. */
export async function majLiens(): Promise<void> {
  if (!isNative() || enCours || Date.now() - vu < DELAI) return;
  enCours = true;
  try {
    const r = await fetch(WEB_URL + 'liens.json', { credentials: 'omit' });
    const l: unknown = r.ok ? await r.json() : null;
    if (!valable(l)) return;
    appliquer(l);
    vu = Date.now();
    localStorage.setItem(KEY, JSON.stringify({ t: vu, l }));
  } catch { /* hors ligne : on réessaiera au prochain retour dans l'app */ } finally { enCours = false; }
}
