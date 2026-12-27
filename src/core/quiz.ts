/**
 * Le quiz du jour : trois questions tirées des histoires, une fois par jour. Le quiz fait suit le compte, le reste est gardé sur l'appareil.
 * Une question sur l'histoire du moment, puis des questions jamais posées (tes styles d'abord), dans un ordre propre à l'appareil.
 */
import { QUESTIONS, type Enonce, type Question } from '../data/quiz';
import type { Histoire } from '../data/histoires';
import { items } from './constants';
import { empreinte } from './cle';
import { histoire, histoireDuJour } from './histoires';
import { lang } from './i18n';
import { aime } from './profile';
import { aGagner, gagne, type Gain } from './vinyles';
import { get, put } from './vault';

const KEY = 'moodbox-quiz';
export const NB = 3;
interface Etat { graine: string; /** Questions posées, de la plus ancienne à la plus récente. */ vues: string[]; j: string; q: string[]; r: number[] }

const frais = (): Etat => ({ graine: Math.random().toString(36).slice(2, 10), vues: [], j: '', q: [], r: [] });
const textes = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string');

let etat = lit();
function lit(): Etat {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (p && typeof p.graine === 'string' && typeof p.j === 'string' && textes(p.vues) && textes(p.q) && Array.isArray(p.r) && p.r.every((n: unknown) => n === 0 || n === 1 || n === 2)) return p;
  } catch { /* stockage indisponible ou illisible */ }
  return frais();
}
const save = (): void => { try { localStorage.setItem(KEY, JSON.stringify(etat)); } catch { /* stockage indisponible */ } };

export const enonce = (q: Question): Enonce => q[lang];
const moodDe = (h: Histoire): number => items.findIndex((m) => m.id === h.mood);

const jour = (d = new Date()): string => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/** Vrai si le quiz d'aujourd'hui est fait, ici ou sur un autre appareil du compte. */
export const quizFait = (): boolean => get('s', 'quiz') === jour();

/** Les trois questions du jour ; les mêmes jusqu'à minuit, même si on quitte en route. */
export function questionsDuJour(): Question[] {
  const j = jour();
  if (etat.j === j) {
    const l = etat.q.map((id) => QUESTIONS.find((q) => q.id === id)).filter((q): q is Question => !!q && !!histoire(q.h));
    if (l.length === NB) return l;
  }
  const rang = (q: Question): string => empreinte(etat.graine + q.id), age = (q: Question): number => etat.vues.lastIndexOf(q.id);
  const dujour = histoireDuJour().id, gout = (q: Question): number => (aime([histoire(q.h)!.style]) ? 0 : 1);
  const ordre = QUESTIONS.filter((q) => { const h = histoire(q.h); return h && moodDe(h) >= 0; })
    .sort((a, b) => age(a) - age(b) || gout(a) - gout(b) || (rang(a) < rang(b) ? -1 : 1));
  const l: Question[] = [], prend = (q?: Question) => { if (q && l.length < NB && !l.some((x) => x.h === q.h)) l.push(q); };
  prend(ordre.find((q) => q.h === dujour && age(q) < 0));
  ordre.forEach(prend);
  etat = { ...etat, j, q: l.map((q) => q.id), r: [] };
  save();
  return l;
}

/** Réponses déjà données aujourd'hui : fermer le quiz n'efface pas une erreur. */
export const reponses = (): readonly number[] => { questionsDuJour(); return etat.r; };
export function repond(i: number): void { if (etat.r.length < etat.q.length) { etat.r = [...etat.r, i]; save(); } }

export interface Resultat extends Gain { bonnes: number }

/** Fin du quiz : range le vinyle, doré sans aucune erreur. */
export function termine(logos: boolean): Resultat {
  const l = questionsDuJour(), bonnes = l.filter((q, i) => q.r === etat.r[i]).length, dore = bonnes === l.length;
  const g = gagne(aGagner(l.map((q) => moodDe(histoire(q.h)!)), dore), dore, logos);
  put('s', 'quiz', etat.j);
  const ids = etat.q;
  etat = { ...etat, vues: [...etat.vues.filter((v) => !ids.includes(v)), ...ids] };
  save();
  return { ...g, bonnes };
}

/** Déconnexion ou suppression du compte. */
export function resetQuiz(): void { etat = frais(); try { localStorage.removeItem(KEY); } catch { /* stockage indisponible */ } }
