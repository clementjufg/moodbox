/**
 * La collection : un vinyle par mood, gagné au quiz ou en lançant sa playlist. Rien ne se perd, rien ne s'achète.
 * Rangée avec les réglages (type « s » du coffre) : elle suit le compte sans changer l'API.
 * Vinyle et version dorée ont chacun leur clé : deux appareils réunis gardent toujours le meilleur des deux.
 */
import { items, ROW_NAMES, RS } from './constants';
import { get, has, put } from './vault';

export const aVinyle = (id: string): boolean => has('s', 'v-' + id);
export const estDore = (id: string): boolean => has('s', 'g-' + id);
export const nbVinyles = (): number => items.filter((m) => aVinyle(m.id)).length;
export const dansSerie = (r: number): number => items.slice(r * RS, r * RS + RS).filter((m) => aVinyle(m.id)).length;

/** Ce qui se débloque : à partir de n vinyles, ou quand la série d'un univers est complète. */
export interface Lot { id: string; nom: string; n?: number; serie?: number }
/** Logos de l'app, iPhone seulement. Leurs dessins : src/ui/logos.ts. */
export const LOGOS: Lot[] = [
  { id: 'origine', nom: 'Origine', n: 0 }, { id: 'papier', nom: 'Papier', n: 5 }, { id: 'signal', nom: 'Signal', n: 15 }, { id: 'sillon', nom: 'Sillon', n: 30 }, { id: 'or', nom: 'Or', n: 100 },
  { id: 'veilleuse', nom: 'Veilleuse', serie: 0 }, { id: 'cuir', nom: 'Cuir', serie: 1 }, { id: 'velours', nom: 'Velours', serie: 2 }, { id: 'neon', nom: 'Néon', serie: 3 }, { id: 'braise', nom: 'Braise', serie: 4 },
  { id: 'projecteur', nom: 'Projecteur', serie: 5 }, { id: 'partition', nom: 'Partition', serie: 6 }, { id: 'guirlande', nom: 'Guirlande', serie: 7 }, { id: 'neon-rose', nom: 'Néon rose', serie: 8 }, { id: 'bitume', nom: 'Bitume', serie: 9 },
];
export const DISQUES: Lot[] = [{ id: 'noir', nom: 'Noir', n: 0 }, { id: 'clair', nom: 'Transparent', n: 10 }, { id: 'duo', nom: 'Bicolore', n: 25 }, { id: 'marbre', nom: 'Marbré', n: 50 }];

export const estOuvert = (l: Lot): boolean => (l.serie === undefined ? nbVinyles() >= l.n! : dansSerie(l.serie) === RS);

/** Design choisi pour les vinyles ; il suit le compte. */
export const disqueChoisi = (): string => { const d = get('s', 'disque'); return DISQUES.some((x) => x.id === d) ? d! : 'noir'; };
export function choisitDisque(id: string): void { const d = DISQUES.find((x) => x.id === id); if (d && estOuvert(d)) put('s', 'disque', id); }

export interface Suite { type: 'logo' | 'disque'; lot: Lot; reste: number }
const lots = (logos: boolean): Omit<Suite, 'reste'>[] => [...(logos ? LOGOS.map((lot) => ({ type: 'logo' as const, lot })) : []), ...DISQUES.map((lot) => ({ type: 'disque' as const, lot }))];

/** Prochain palier ; `logos` : vrai dans l'app iPhone, le site n'a que les designs de vinyles. */
export function prochain(logos: boolean): Suite | null {
  const n = nbVinyles(), l = lots(logos).filter((x) => x.lot.n !== undefined && x.lot.n > n).sort((a, b) => a.lot.n! - b.lot.n!)[0];
  return l ? { ...l, reste: l.lot.n! - n } : null;
}

export interface Gain { mood: number; neuf: boolean; dore: boolean; lots: Omit<Suite, 'reste'>[] }

/** Range le vinyle d'un mood ; dit s'il est nouveau et ce qu'il débloque. */
export function gagne(mood: number, dore = false, logos = false): Gain {
  const id = items[mood].id, neuf = !aVinyle(id), avant = new Set(lots(logos).filter((x) => estOuvert(x.lot)).map((x) => x.type + x.lot.id));
  if (neuf) put('s', 'v-' + id);
  if (dore && !estDore(id)) put('s', 'g-' + id);
  return { mood, neuf, dore, lots: neuf ? lots(logos).filter((x) => estOuvert(x.lot) && !avant.has(x.type + x.lot.id)) : [] };
}

/** Vinyle à gagner : celui d'une des histoires du quiz, sinon le prochain qui manque dans leurs univers, puis ailleurs. Jamais au hasard. */
export function aGagner(moods: number[], dore: boolean): number {
  const series = [...new Set([...moods.map((i) => Math.floor(i / RS)), ...ROW_NAMES.map((_, r) => r)])];
  const ordre = [...moods, ...series.flatMap((r) => Array.from({ length: RS }, (_, j) => r * RS + j))].filter((i) => items[i]);
  return ordre.find((i) => !aVinyle(items[i].id)) ?? (dore ? ordre.find((i) => !estDore(items[i].id)) : undefined) ?? ordre[0];
}
