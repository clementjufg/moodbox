/**
 * Contenus mis à jour sans nouvelle version de l'app : deux fois par jour au plus, elle lit moodboxapp.com/contenus.json
 * et ne télécharge que ce qui a changé. Hors ligne, ou si un fichier est abîmé, elle garde ce qu'elle a.
 * Histoires, anniversaires et questions du quiz changent tout de suite ; les moods au prochain démarrage, pour ne pas bouger sous le doigt.
 */
import { DESSINS } from '../ui/dessins';
import { ANNIVERSAIRES } from '../data/anniversaires';
import { remplaceHistoires, sourcesHistoires } from '../data/histoires';
import { QUESTIONS } from '../data/quiz';
import { STYLES } from '../data/styles';
import { cle, empreinte } from './cle';
import { items, remplaceMots } from './constants';
import { type Connu, type Index, litAnniversaires, litHistoires, litIndex, litMood, litQuestions, type MoodSource, objet } from './contenus-format';
import { isNative, WEB_URL } from './native';

/** Empreintes du contenu livré dans cette version, posées à la construction (vite.config.ts). */
declare const __CONTENUS__: Index;

const KEY = 'moodbox-contenus', DELAI = 12 * 3600e3, MAX = 1e6;

interface Bloc { k: string; s: string }
/** b : version de l'app qui a rangé ces contenus ; une app mise à jour repart des siens. */
interface Garde { b: string; t: number; h?: Bloc; a?: Bloc; q?: Bloc; m: Record<string, Bloc> }

const livre = (): string => empreinte(JSON.stringify(__CONTENUS__));
let garde: Garde = { b: '', t: 0, m: {} };
/** Histoires, anniversaires et questions livrés avec l'app, pour y revenir si le site y revient. */
let origine = { h: '', a: '', q: '' };

const connu: Connu = {
  style: (s) => (STYLES as readonly string[]).includes(s),
  dessin: (s) => Object.prototype.hasOwnProperty.call(DESSINS, s),
  titre: (mood, track) => !!items.find((m) => m.id === mood)?.tracks.some((t) => t.title === track),
};

function poseMood(x: MoodSource): void {
  const i = items.findIndex((m) => m.id === x.id), m = items[i];
  if (!m) return;
  const sp = new Map(m.tracks.map((t) => [cle(t.artist, t.title), t.sp]));
  m.energy = x.energy; m.bpm = x.bpm; m.url = x.url;
  m.tracks = x.tracks.map((t) => { const s = sp.get(cle(t.artist, t.title)); return s ? { ...t, sp: s } : t; });
  remplaceMots(i, x.mots);
}
function poseHistoires(s: string): boolean { const l = litHistoires(s, connu); if (l) remplaceHistoires(l); return !!l; }
function poseAnniversaires(s: string): boolean { const l = litAnniversaires(s, connu); if (l) ANNIVERSAIRES.splice(0, ANNIVERSAIRES.length, ...l); return !!l; }
function poseQuestions(s: string): boolean { const l = litQuestions(s, connu); if (l) QUESTIONS.splice(0, QUESTIONS.length, ...l); return !!l; }

const bloc = (x: unknown): x is Bloc => objet(x) && typeof x.k === 'string' && typeof x.s === 'string' && empreinte(x.s) === x.k;

/** Au démarrage, avant tout le reste : les contenus reçus la dernière fois. */
export function loadContenus(): void {
  if (!isNative()) return;
  origine = { h: JSON.stringify(sourcesHistoires()), a: JSON.stringify(ANNIVERSAIRES), q: JSON.stringify(QUESTIONS) };
  garde = { b: livre(), t: 0, m: {} };
  try {
    const g = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!objet(g) || g.b !== garde.b || !objet(g.m)) return;
    // Les moods d'abord : histoires et anniversaires citent leurs titres.
    for (const [id, x] of Object.entries(g.m)) { const m = bloc(x) && litMood(x.s, id); if (m) { poseMood(m); garde.m[id] = x; } }
    if (bloc(g.h) && poseHistoires(g.h.s)) garde.h = g.h;
    if (bloc(g.a) && poseAnniversaires(g.a.s)) garde.a = g.a;
    if (bloc(g.q) && poseQuestions(g.q.s)) garde.q = g.q;
    if (typeof g.t === 'number' && g.t <= Date.now()) garde.t = g.t;
  } catch { /* stockage indisponible ou illisible */ }
}

async function lit(chemin: string): Promise<string> {
  const r = await fetch(WEB_URL + chemin, { credentials: 'omit' });
  if (!r.ok) throw new Error(String(r.status));
  const s = await r.text();
  if (s.length > MAX) throw new Error('trop gros');
  return s;
}
/** Contenu dont l'empreinte est k ; un fichier coupé ou modifié est refusé. */
async function contenu(k: string): Promise<Bloc> {
  const s = await lit('contenus/' + k + '.json');
  if (empreinte(s) !== k) throw new Error('empreinte');
  return { k, s };
}

let enCours = false;

/** Demande les nouveautés au site, sans rien envoyer ni bloquer l'affichage. Vrai si les histoires, les anniversaires ou les questions ont changé. */
export async function majContenus(): Promise<boolean> {
  if (!isNative() || enCours || Date.now() - garde.t < DELAI) return false;
  enCours = true;
  let change = false;
  try {
    const x = litIndex(JSON.parse(await lit('contenus.json')));
    if (!x) return false;
    const ici = __CONTENUS__, m: Garde['m'] = {};
    for (const id of Object.keys(ici.m)) {
      const k = x.m[id];
      if (!k || k === ici.m[id]) continue;
      const b = garde.m[id]?.k === k ? garde.m[id] : await contenu(k);
      if (litMood(b.s, id)) m[id] = b;
    }
    garde.m = m;
    for (const [q, pose] of [['h', poseHistoires], ['a', poseAnniversaires], ['q', poseQuestions]] as const) {
      if ((garde[q]?.k ?? ici[q]) === x[q]) continue;
      const b = x[q] === ici[q] ? undefined : await contenu(x[q]);
      if (pose(b?.s ?? origine[q])) { garde[q] = b; change = true; }
    }
    garde.t = Date.now();
  } catch { /* hors ligne ou mise en ligne en cours : on réessaiera au prochain retour dans l'app */ } finally {
    enCours = false;
    try { localStorage.setItem(KEY, JSON.stringify(garde)); } catch { /* stockage plein : l'app garde ses contenus */ }
  }
  return change;
}
