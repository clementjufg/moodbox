/**
 * Réglages et rotation des histoires du jour, gardés sur l'appareil.
 * Une nouvelle histoire à chaque heure choisie : d'abord celles pas encore vues (tes styles en premier),
 * chacun dans un ordre propre à l'appareil, puis la plus anciennement vue. Le même calcul sert à la carte d'accueil et aux notifications programmées.
 */
import { HISTOIRES, type Histoire } from '../data/histoires';
import { empreinte } from './cle';
import { aime } from './profile';

const KEY = 'moodbox-histoires', MAX = 3;
export interface Reglages {
  /** Carte sur l'accueil. */
  show: boolean;
  /** Nombre d'histoires par jour, 1 à 3. */
  n: number;
  /** Heures, en minutes depuis minuit ; seules les n premières servent, dans l'ordre. */
  at: number[];
  notif: boolean;
  /** Anniversaires d'artistes : carte sur l'accueil, notification, et son heure en minutes. */
  annivShow: boolean;
  anniv: boolean;
  annivAt: number;
  /** Carte du quiz sur l'accueil. */
  quizShow: boolean;
}
interface Etat { id: string; /** Moment de la dernière rotation. */ t: number; /** De la plus anciennement à la plus récemment vue. */ vues: string[] }

const frais = (): Reglages => ({ show: true, n: 1, at: [540, 780, 1140], notif: false, annivShow: true, anniv: false, annivAt: 600, quizShow: true });
export const hj: Reglages = frais();
/** Tiré une fois par appareil : deux personnes aux mêmes goûts ne lisent pas la même histoire le même jour. */
const tirage = (): string => Math.random().toString(36).slice(2, 10);
let graine = tirage(), etat: Etat | null = null, onChange = (): void => {};

/** Appelé quand la suite des histoires change : les notifications sont à reprogrammer. */
export const onHistoires = (f: () => void): void => { onChange = f; };

const save = (): void => { try { localStorage.setItem(KEY, JSON.stringify({ ...hj, etat, graine })); } catch { /* stockage indisponible */ } };
const connue = (id: unknown): id is string => HISTOIRES.some((h) => h.id === id);
const minute = (m: unknown): m is number => Number.isInteger(m) && (m as number) >= 0 && (m as number) < 1440;
export const histoire = (id: string): Histoire | undefined => HISTOIRES.find((h) => h.id === id);

export function loadHistoires(): void {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!p) return;
    if (typeof p.graine === 'string' && p.graine) graine = p.graine;
    hj.show = p.show !== false;
    hj.notif = p.notif === true;
    hj.annivShow = p.annivShow !== false;
    hj.anniv = p.anniv === true;
    hj.quizShow = p.quizShow !== false;
    if (minute(p.annivAt)) hj.annivAt = p.annivAt;
    if (Number.isInteger(p.n) && p.n >= 1 && p.n <= MAX) hj.n = p.n;
    if (Array.isArray(p.at) && p.at.length === MAX && p.at.every(minute)) hj.at = p.at;
    if (connue(p.etat?.id) && Number.isFinite(p.etat.t) && Array.isArray(p.etat.vues)) etat = { id: p.etat.id, t: Math.min(p.etat.t, Date.now()), vues: p.etat.vues.filter(connue) };
    if (p.graine !== graine) save(); // réglages d'avant le tirage
  } catch { /* stockage indisponible */ }
}

/** La liste des histoires vient de changer : oublie celles qui n'existent plus. */
export function histoiresChangees(): void {
  if (etat) {
    const vues = etat.vues.filter(connue), id = connue(etat.id) ? etat.id : suivante(vues);
    etat = { ...etat, id, vues: connue(etat.id) ? vues : voir(vues, id) };
    save();
  }
  onChange();
}

/** Heures utiles, triées et sans doublon. */
export const heures = (): number[] => [...new Set(hj.at.slice(0, hj.n))].sort((a, b) => a - b);

/** Les prochains rendez-vous après `from`, au plus `max`, jusqu'à `to` compris. */
export function rendezVous(from: number, max: number, to = Infinity): number[] {
  const out: number[] = [], d = new Date(from), hs = heures();
  for (let j = 0; out.length < max; j++) {
    for (const m of hs) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + j, 0, m).getTime();
      if (t > to) return out;
      if (t > from && out.length < max) out.push(t);
    }
  }
  return out;
}

const aimee = (h: Histoire): boolean => aime([h.style]);
const voir = (vues: string[], id: string): string[] => [...vues.filter((v) => v !== id), id];

/** Prochaine histoire : jamais vue et aimée, jamais vue, puis la plus ancienne. Parmi les jamais vues, l'ordre dépend de l'appareil. */
function suivante(vues: string[]): string {
  const rang = (h: Histoire): string => empreinte(graine + h.id), neuves = HISTOIRES.filter((h) => !vues.includes(h.id)).sort((a, b) => (rang(a) < rang(b) ? -1 : 1));
  return (neuves.find(aimee) ?? neuves[0])?.id ?? vues.find((v) => v !== vues[vues.length - 1]) ?? HISTOIRES[0].id;
}

/** Histoire du moment ; avance d'un cran par rendez-vous passé depuis la dernière fois. */
export function histoireDuJour(now = Date.now()): Histoire {
  if (!etat) { const id = suivante([]); etat = { id, t: now, vues: [id] }; save(); }
  const passes = rendezVous(etat.t, 60, now);
  if (passes.length) {
    for (const t of passes) { const id = suivante(etat.vues); etat = { id, t, vues: voir(etat.vues, id) }; }
    save();
  }
  return histoire(etat.id)!;
}

/** Ce que montreront les prochains rendez-vous si rien ne change. */
export function programme(max: number, now = Date.now()): { t: number; h: Histoire }[] {
  histoireDuJour(now);
  let vues = etat!.vues;
  return rendezVous(now, max).map((t) => { const id = suivante(vues); vues = voir(vues, id); return { t, h: histoire(id)! }; });
}

/** Une histoire ouverte passe en fin de file. */
export function lue(id: string): void {
  histoireDuJour();
  etat!.vues = voir(etat!.vues, id);
  save();
  onChange();
}

/** Les styles du Profil ont changé : l'histoire du moment suit, s'il y en a une dans ces styles. */
export function stylesChanges(): void {
  const h = histoireDuJour(), aimees = HISTOIRES.filter(aimee);
  if (aimees.length && !aimee(h)) {
    const vues = etat!.vues.filter((v) => v !== h.id), rang = (x: Histoire) => vues.indexOf(x.id);
    const id = aimees.sort((a, b) => rang(a) - rang(b))[0].id;
    etat = { ...etat!, id, vues: voir(vues, id) };
    save();
  }
  onChange();
}

/** Change un réglage ; l'histoire du moment reste jusqu'au prochain rendez-vous. */
export function regle(p: Partial<Reglages>): void {
  histoireDuJour();
  Object.assign(hj, p);
  etat!.t = Date.now();
  save();
  onChange();
}

/** Remet les heures affichées dans l'ordre, une fois la saisie finie */
export function trieHeures(): void {
  hj.at = [...hj.at.slice(0, hj.n).sort((a, b) => a - b), ...hj.at.slice(hj.n)];
  save();
}

export function resetHistoires(): void {
  Object.assign(hj, frais());
  etat = null;
  graine = tirage();
  try { localStorage.removeItem(KEY); } catch { /* stockage indisponible */ }
  onChange();
}
