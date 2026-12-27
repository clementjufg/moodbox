/**
 * Format des contenus que l'app relit sur moodboxapp.com sans nouvelle version : histoires, anniversaires, questions du quiz, moods.
 * Écrits par vite.config.ts, relus par src/core/contenus.ts avec les mêmes contrôles des deux côtés.
 * Rien n'est exécuté : ce ne sont que des textes et des identifiants, et tout ce qui sort du format est écarté.
 */
import type { Anniversaire, Fiche, Trois } from '../data/anniversaires';
import type { Enonce, Question } from '../data/quiz';
import { ROLES } from '../data/roles';
import type { Histoire, HistoireSource, Page } from '../data/histoires';
import type { Texte } from '../data/histoires.lang';
import type { Textes } from './constants';
import type { Lang } from './i18n';
import type { Mood, Track } from './types';

/** À augmenter si le format change : les apps plus anciennes ignorent alors le site et gardent leur contenu. */
export const FORMAT = 1;

/** contenus.json : l'empreinte de chaque contenu, qui est aussi le nom de son fichier (contenus/<empreinte>.json). */
export interface Index { v: number; h: string; a: string; q: string; m: Record<string, string> }
export interface MoodSource { id: string; energy: number; bpm: string; url: string; mots: Record<Lang, Textes>; tracks: Track[] }

/** Ce que cette version de l'app sait afficher. */
export interface Connu { style(s: string): boolean; dessin(s: string): boolean; titre(mood: string, track: string): boolean }

type Objet = Record<string, unknown>;
export const objet = (x: unknown): x is Objet => !!x && typeof x === 'object' && !Array.isArray(x);
const texte = (x: unknown, max: number): x is string => typeof x === 'string' && !!x.trim() && x.length <= max && !/[<>]/.test(x);
const cleOk = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x);
const couleur = (x: unknown): x is string => typeof x === 'string' && /^#[0-9a-f]{6}$/.test(x);
const empreinteOk = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9]{1,12}$/.test(x);
const json = (s: string): unknown => { try { return JSON.parse(s); } catch { return null; } };

export function litIndex(x: unknown): Index | null {
  if (!objet(x) || x.v !== FORMAT || !empreinteOk(x.h) || !empreinteOk(x.a) || !empreinteOk(x.q) || !objet(x.m)) return null;
  return Object.entries(x.m).every(([id, k]) => cleOk(id) && empreinteOk(k)) ? (x as unknown as Index) : null;
}

/* ---------- Histoires ---------- */

const litTexte = (x: unknown, pages: number): Texte | null =>
  objet(x) && texte(x.title, 120) && Array.isArray(x.pages) && x.pages.length === pages && x.pages.every((p) => Array.isArray(p) && p.length === 2 && texte(p[0], 120) && texte(p[1], 500))
    ? { title: x.title, pages: x.pages as [string, string][] } : null;

const pageOk = (p: unknown, c: Connu): p is Page => objet(p) && typeof p.art === 'string' && (p.art === 'cover' || c.dessin(p.art)) && ['bas', 'haut', 'partage'].includes(p.place as string) &&
  couleur(p.bg) && couleur(p.ink) && texte(p.head, 120) && texte(p.text, 500);

function litHistoire(x: unknown, c: Connu): HistoireSource | null {
  if (!objet(x) || !objet(x.h)) return null;
  const { id, style, title, mood, track, vignette, pages, sources } = x.h;
  if (!cleOk(id) || !texte(style, 40) || !c.style(style) || !texte(title, 120) || !cleOk(mood) || !texte(track, 200) || !c.titre(mood, track) || !texte(sources, 300) ||
    !Number.isInteger(vignette) || (vignette as number) < 0 || !Array.isArray(pages) || pages.length < 3 || pages.length > 8 || !pages.every((p) => pageOk(p, c))) return null;
  const en = litTexte(x.en, pages.length - 1), es = litTexte(x.es, pages.length - 1);
  return en && es ? { h: { id, style: style as Histoire['style'], title, mood, track, vignette: vignette as number, sources, pages: pages.map(({ art, place, bg, ink, head, text }: Page) => ({ art, place, bg, ink, head, text })) }, en, es } : null;
}

/** Garde ce qui est lisible, une seule fois par id ; null s'il ne reste rien. Une histoire au dessin inconnu attend la prochaine version. */
function liste<T>(s: string, lit: (x: unknown) => T | null, id: (x: T) => string): T[] | null {
  const x = json(s), vus = new Set<string>();
  if (!Array.isArray(x)) return null;
  const l = x.map(lit).filter((y): y is Awaited<T> & T => y !== null && !vus.has(id(y)) && !!vus.add(id(y)));
  return l.length ? l : null;
}
export const litHistoires = (s: string, c: Connu): HistoireSource[] | null => liste(s, (x) => litHistoire(x, c), (x) => x.h.id);

/* ---------- Anniversaires ---------- */

const trois = (x: unknown, max: number): x is Trois => Array.isArray(x) && x.length === 3 && x.every((s) => texte(s, max));
const annee = (x: unknown): boolean => x === undefined || (Number.isInteger(x) && (x as number) > 1900 && (x as number) < 2100);

/** Une fiche illisible est laissée de côté : l'anniversaire reste. */
function litFiche(x: unknown): Fiche | undefined {
  if (!objet(x) || !Array.isArray(x.roles) || !Array.isArray(x.groupes) || !annee(x.depuis)) return;
  if (!x.groupes.every((g) => objet(g) && texte(g.nom, 80) && annee(g.de) && annee(g.a))) return;
  return {
    ...(trois(x.lieu, 120) && { lieu: x.lieu }), roles: x.roles.filter((r) => typeof r === 'string' && ROLES.includes(r)).slice(0, 6),
    groupes: x.groupes.slice(0, 8).map(({ nom, de, a }) => ({ nom, ...(de && { de }), ...(a && { a }) })),
    ...(x.depuis ? { depuis: x.depuis as number } : {}), ...(trois(x.parcours, 600) && { parcours: x.parcours }),
  };
}

function litAnniversaire(x: unknown, c: Connu): Anniversaire | null {
  if (!objet(x)) return null;
  const { nom, groupe, ne, styles, mood, track } = x;
  if (!texte(nom, 80) || (groupe !== undefined && !texte(groupe, 80)) || typeof ne !== 'string' || !/^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(ne) ||
    !Array.isArray(styles) || !cleOk(mood) || !texte(track, 200) || !c.titre(mood, track)) return null;
  const st = styles.filter((s): s is Anniversaire['styles'][number] => typeof s === 'string' && c.style(s));
  const fiche = litFiche(x.fiche);
  return st.length ? { nom, ...(groupe === undefined ? {} : { groupe }), ne, styles: st, mood, track, ...(fiche && { fiche }) } : null;
}
export const litAnniversaires = (s: string, c: Connu): Anniversaire[] | null => liste(s, (x) => litAnniversaire(x, c), (x) => x.nom);

/* ---------- Quiz ---------- */

const enonce = (x: unknown): x is Enonce => Array.isArray(x) && x.length === 5 && x.every((s) => texte(s, 240));

function litQuestion(x: unknown, c: Connu): Question | null {
  if (!objet(x)) return null;
  const { id, h, art, r, fr, en, es } = x;
  if (!cleOk(id) || !cleOk(h) || typeof art !== 'string' || !c.dessin(art) || ![0, 1, 2].includes(r as number) || !enonce(fr) || !enonce(en) || !enonce(es)) return null;
  return { id, h, art: art as Question['art'], r: r as Question['r'], fr, en, es };
}
export const litQuestions = (s: string, c: Connu): Question[] | null => liste(s, (x) => litQuestion(x, c), (x) => x.id);

/* ---------- Moods ---------- */

/** Sans les identifiants Spotify : ils ont leur propre fichier (src/core/liens.ts), mis à jour bien plus souvent. */
export const sourceMood = (m: Mood, t: { en: Textes; es: Textes }): MoodSource => ({
  id: m.id, energy: m.energy, bpm: m.bpm, url: m.url, mots: { fr: [m.name, m.desc, ...m.tags], en: t.en, es: t.es },
  tracks: m.tracks.map(({ title, artist, am, dz }) => ({ title, artist, ...(am && { am }), ...(dz && { dz }) })),
});

const numero = (x: unknown): boolean => x === undefined || (typeof x === 'string' && /^\d{1,20}$/.test(x));
const mots = (x: unknown): x is Textes => Array.isArray(x) && x.length >= 3 && x.length <= 12 && x.every((s) => texte(s, 300) && !s.includes('"'));

export function litMood(s: string, id: string): MoodSource | null {
  const x = json(s);
  if (!objet(x) || x.id !== id || ![1, 2, 3, 4, 5].includes(x.energy as number) || typeof x.bpm !== 'string' || !/^[\d\s–-]{0,12}$/.test(x.bpm) ||
    typeof x.url !== 'string' || !/^(https:\/\/music\.apple\.com\/[\w./?=&%-]*)?$/.test(x.url) || !objet(x.mots) || !mots(x.mots.fr) || !mots(x.mots.en) || !mots(x.mots.es) ||
    !Array.isArray(x.tracks) || !x.tracks.length || x.tracks.length > 100) return null; // un lien de mix code le rang sur deux chiffres
  const ok = x.tracks.every((t) => objet(t) && texte(t.title, 200) && texte(t.artist, 200) && numero(t.am) && numero(t.dz));
  return ok ? (x as unknown as MoodSource) : null;
}
