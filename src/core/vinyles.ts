/**
 * La collection : 60 vinyles à part, sans lien avec les moods. Un quiz terminé ou un partage en donne un ; leur nombre débloque les logos.
 * Rangée avec les réglages (type « s » du coffre) : elle suit le compte sans changer l'API.
 * Vinyle et version dorée ont chacun leur clé : deux appareils réunis gardent toujours le meilleur des deux.
 */
import { tx } from './i18n';
import { jour } from './utils';
import { get, has, put } from './vault';

/** Dix motifs, six pressages chacun. Leurs dessins : src/ui/disque.ts. Ne jamais renommer un id : il est rangé chez les gens. */
export const SERIES = [
  { id: 'uni', nom: 'Uni' }, { id: 'duo', nom: 'Duo' }, { id: 'rayons', nom: 'Rayons' }, { id: 'cible', nom: 'Cible' }, { id: 'eclats', nom: 'Éclats' },
  { id: 'damier', nom: 'Damier' }, { id: 'spirale', nom: 'Spirale' }, { id: 'marbre', nom: 'Marbre' }, { id: 'vagues', nom: 'Vagues' }, { id: 'petales', nom: 'Pétales' },
];
export const PAR_SERIE = 6;
export const NB_VINYLES = SERIES.length * PAR_SERIE;

/** Un vinyle : son rang dans la collection, de 0 à 59. */
const serieDe = (v: number): number => Math.floor(v / PAR_SERIE);
const ref = (v: number): string => SERIES[serieDe(v)].id + '-' + (v % PAR_SERIE + 1);
const TOUS = Array.from({ length: NB_VINYLES }, (_, v) => v);
/** Ordre des gains : un de chaque motif, puis le pressage suivant. Jamais au hasard. */
export const ORDRE = TOUS.map((k) => (k % SERIES.length) * PAR_SERIE + Math.floor(k / SERIES.length));

/** « Rayons n° 3 ». */
export const nomVinyle = (v: number): string => tx('{0} n° {1}', tx(SERIES[serieDe(v)].nom), v % PAR_SERIE + 1);
export const aVinyle = (v: number): boolean => has('s', 'dq-' + ref(v));
export const estDore = (v: number): boolean => has('s', 'or-' + ref(v));
export const nbVinyles = (): number => TOUS.filter(aVinyle).length;

/** Logos de l'app, iPhone seulement ; n : vinyles qu'il faut. Leurs dessins : src/ui/logos.ts. */
export interface Lot { id: string; nom: string; n: number }
export const LOGOS: Lot[] = [
  { id: 'origine', nom: 'Origine', n: 0 }, { id: 'papier', nom: 'Papier', n: 3 }, { id: 'signal', nom: 'Signal', n: 7 }, { id: 'sillon', nom: 'Sillon', n: 11 }, { id: 'veilleuse', nom: 'Veilleuse', n: 15 },
  { id: 'cuir', nom: 'Cuir', n: 19 }, { id: 'velours', nom: 'Velours', n: 23 }, { id: 'neon', nom: 'Néon', n: 27 }, { id: 'braise', nom: 'Braise', n: 31 }, { id: 'projecteur', nom: 'Projecteur', n: 35 },
  { id: 'partition', nom: 'Partition', n: 40 }, { id: 'guirlande', nom: 'Guirlande', n: 45 }, { id: 'neon-rose', nom: 'Néon rose', n: 50 }, { id: 'bitume', nom: 'Bitume', n: 55 }, { id: 'or', nom: 'Or', n: NB_VINYLES },
  // Essais, app de test seulement.
  { id: 'barres', nom: 'Barres', n: 0 },
  { id: 'lettre-m', nom: 'Lettre M', n: 0 },
  { id: 'sourire', nom: 'Sourire', n: 0 },
  { id: 'boite', nom: 'Boîte', n: 0 },
  { id: 'jukebox', nom: 'Jukebox', n: 0 },
  { id: 'cassette', nom: 'Cassette', n: 0 },
  { id: 'platine', nom: 'Platine', n: 0 },
  { id: 'casque', nom: 'Casque', n: 0 },
  { id: 'potard', nom: 'Potard', n: 0 },
  { id: 'potard-energies', nom: 'Potard énergies', n: 0 },
  { id: 'potard-cinq', nom: 'Potard cinq', n: 0 },
  { id: 'potard-nuit', nom: 'Potard nuit', n: 0 },
  { id: 'onde', nom: 'Onde', n: 0 },
  { id: 'pixel', nom: 'Pixel', n: 0 },
  { id: 'ombre', nom: 'Ombre', n: 0 },
];
export const estOuvert = (l: Lot): boolean => l.n >= 0; // essai : tout est ouvert
/** Prochain logo, et les vinyles qui manquent. */
export function prochain(): { lot: Lot; reste: number } | null {
  const n = nbVinyles(), lot = LOGOS.find((l) => l.n > n);
  return lot ? { lot, reste: lot.n - n } : null;
}

/** Vinyle montré dans le lecteur et sur les raccourcis : celui qu'on a choisi, sinon le dernier gagné. */
export function vinyleChoisi(): number | null {
  const c = get('s', 'platine'), pris = ORDRE.filter(aVinyle);
  return pris.find((v) => ref(v) === c) ?? pris.at(-1) ?? null;
}
export function choisitVinyle(v: number): void { if (aVinyle(v)) put('s', 'platine', ref(v)); }

/** Prochain vinyle à gagner ; collection complète : le prochain à dorer, sinon le premier. */
export const suivant = (dore = false): number => ORDRE.find((v) => !aVinyle(v)) ?? (dore ? ORDRE.find((v) => !estDore(v)) : undefined) ?? 0;

export interface Gain { v: number; neuf: boolean; dore: boolean; logos: Lot[] }
export function gagne(dore = false): Gain {
  const v = suivant(dore), neuf = !aVinyle(v), avant = nbVinyles();
  if (neuf) put('s', 'dq-' + ref(v));
  if (dore && !estDore(v)) put('s', 'or-' + ref(v));
  return { v, neuf, dore, logos: neuf ? LOGOS.filter((l) => l.n > avant && l.n <= avant + 1) : [] };
}

/** Un vinyle par jour et par sorte de partage ; la visite du compte Instagram, une seule fois. Un like ne rapporte rien : Meta l'interdit. */
export type Geste = 'histoire' | 'anniv' | 'mood' | 'insta';
export const gesteFait = (g: Geste): boolean => (g === 'insta' ? has('s', 'pa-insta') : get('s', 'pa-' + g) === jour());
export const peutGagner = (g: Geste): boolean => nbVinyles() < NB_VINYLES && !gesteFait(g);
export function gagneGeste(g: Geste): Gain | null {
  if (!peutGagner(g)) return null;
  put('s', 'pa-' + g, jour());
  return gagne();
}
