import type { Mood, Track } from '../core/types';
import { shuffle } from '../core/utils';
import { tx } from '../core/i18n';
import { genre } from './genres';

export type Curve = 'flat' | 'rise' | 'fall' | 'peak';

export interface MixEvent {
  id: string;
  name: string;
  desc: string;
  /** Énergie cible (1–5). */
  e: number;
  /** Profil d'énergie au fil du mix. */
  curve: Curve;
  /** Poids de chaque mood (par id) pour cet évènement. */
  w: Record<string, number>;
}

export interface MixQuestion {
  id: 'int' | 'univ' | 'disc';
  q: string;
  opts: [string, string][];
}

/** univ : styles choisis (voir genres.ts), ou rangs d'univers dans les mix d'avant la 1.2. */
export interface MixAnswers { int: string; univ: string[]; disc: string }

export interface MixTrack { t: Pick<Track, 'title' | 'artist'> & Partial<Track>; i: number; e: number; k?: number }

export interface MixResult {
  ev: MixEvent;
  target: number;
  tracks: MixTrack[];
  comp: { i: number; n: number }[];
  label: string;
  /** Mood dominant (donne l'interface du résultat). */
  dom: number;
}

export const MX_EVENTS: MixEvent[] = [
 {id:'anniversaire',name:'Soirée d’anniversaire',desc:'Des tubes pour souffler les bougies et danser',e:4,curve:'peak',w:{'fete-maison':5,'pop-sucree':3,'nostalgie-80s':3,'variete':3,'apero-soleil':3,'funk':2,'coup-de-boost':2,'oldies':2,'french-touch':2,'hip-hop-golden':1,'power-ballads':1,'salsa':1,'annees-2000':2,'annees-90':2,'tubes-ete':2}},
 {id:'apero',name:'Apéro entre amis',desc:'Groove léger, ça discute et ça trinque',e:3,curve:'flat',w:{'apero-soleil':4,'coucher-soleil':3,'funk':2,'soul-motown':2,'bossa-nova':2,'french-touch':2,'city-pop':2,'neo-soul':2,'afterwork':2,'reggae-roots':1,'indie-britpop':1,'annees-70':1}},
 {id:'diner',name:'Dîner romantique',desc:'Lumière tamisée et voix chaudes',e:2,curve:'flat',w:{'neo-soul':4,'sous-les-draps':2,'jazz-club':3,'bossa-nova':3,'soul-motown':3,'chanson-francaise':2,'grand-ecran':2,'coucher-soleil':2,'power-ballads':1,'ailleurs':1,'jazz-modal':1,'saint-valentin':1}},
 {id:'dansante',name:'Soirée dansante',desc:'Le salon devient une piste',e:5,curve:'peak',w:{'fete-maison':4,'coup-de-boost':4,'french-touch':3,'funk':3,'salsa':2,'pop-sucree':2,'rave-90s':2,'afterwork':2,'nostalgie-80s':2,'hip-hop-golden':1,'uk-garage':1,'nouvel-an':3,'annees-2000':2,'tubes-ete':2}},
 {id:'mariage',name:'Mariage',desc:'Toutes les générations sur la piste',e:4,curve:'peak',w:{'fete-maison':4,'oldies':3,'soul-motown':3,'variete':3,'power-ballads':2,'pop-sucree':2,'nostalgie-80s':2,'salsa':2,'funk':2,'apero-soleil':2,'chanson-francaise':1,'annees-80':2,'annees-2000':2,'annees-70':1}},
 {id:'reveillon',name:'Réveillon du Nouvel An',desc:'Monter en puissance jusqu’à minuit',e:5,curve:'peak',w:{'fete-maison':4,'coup-de-boost':3,'pop-sucree':3,'nostalgie-80s':3,'french-touch':2,'rave-90s':2,'variete':2,'funk':2,'oldies':1,'nouvel-an':4,'annees-2000':2}},
 {id:'warmup',name:'Pré-soirée',desc:'Chauffer la salle avant de sortir',e:4,curve:'rise',w:{'hip-hop-golden':2,'pop-sucree':2,'french-touch':3,'coup-de-boost':3,'uk-garage':2,'afterwork':2,'funk':2,'indie-britpop':2,'fete-maison':2,'rnb-2000':2,'annees-2010':1}},
 {id:'after',name:'Fin de soirée',desc:'Redescendre en douceur',e:2,curve:'fall',w:{'afterwork':2,'deep-work':2,'coucher-soleil':3,'neo-soul':2,'cosmique':2,'route-de-nuit':2,'pluie':2,'uk-garage':1,'dimanche-lent':1}},
 {id:'rock',name:'Soirée rock',desc:'Guitares, refrains à hurler et ballades',e:5,curve:'peak',w:{'hard-rock-70s':4,'grunge-90s':3,'indie-britpop':3,'british-invasion':2,'punk-77':2,'stoner':2,'headbang':1,'power-ballads':2,'trip-psyche':1,'defouloir':1}},
 {id:'barbecue',name:'Barbecue au jardin',desc:'Soleil, grillades et bonne humeur',e:3,curve:'flat',w:{'apero-soleil':3,'reggae-roots':3,'summer-of-love':2,'funk':2,'oldies':2,'indie-britpop':2,'coucher-soleil':2,'salsa':1,'soul-motown':1,'british-invasion':1,'stoner':1,'annees-70':1}},
 {id:'plage',name:'Plage & pique-nique',desc:'Serviette, sable et coucher de soleil',e:3,curve:'flat',w:{'coucher-soleil':3,'bossa-nova':3,'reggae-roots':3,'apero-soleil':2,'summer-of-love':2,'city-pop':2,'ailleurs':2,'salsa':1,'tubes-ete':2}},
 {id:'roadtrip',name:'Road trip',desc:'Fenêtres ouvertes, kilomètres qui défilent',e:4,curve:'flat',w:{'hard-rock-70s':3,'route-de-nuit':3,'stoner':2,'indie-britpop':2,'summer-of-love':2,'british-invasion':2,'power-ballads':2,'nostalgie-80s':2,'grunge-90s':1,'coup-de-boost':1,'city-pop':1,'annees-70':1}},
 {id:'sport',name:'Séance de sport',desc:'Montée en cadence jusqu’au dernier effort',e:5,curve:'rise',w:{'cardio':4,'coup-de-boost':3,'warehouse':2,'acid-a-fond':2,'headbang':2,'punk-77':1,'defouloir':2,'rave-90s':2,'hard-rock-70s':1,'uk-garage':1}},
 {id:'menage',name:'Ménage du samedi',desc:'Des refrains pour passer l’aspirateur en rythme',e:4,curve:'flat',w:{'fete-maison':3,'pop-sucree':3,'funk':3,'nostalgie-80s':2,'oldies':2,'variete':2,'coup-de-boost':2,'apero-soleil':2,'british-invasion':1,'one-hit-wonders':2,'annees-2000':1}},
 {id:'afterwork',name:'Afterwork d’équipe',desc:'On décroche du boulot, verre à la main',e:3,curve:'rise',w:{'afterwork':4,'apero-soleil':3,'french-touch':3,'neo-soul':2,'funk':2,'city-pop':2,'indie-britpop':1,'coup-de-boost':1,'uk-garage':1}},
 {id:'focus',name:'Travail concentré',desc:'Garder le fil sans être distrait',e:2,curve:'flat',w:{'deep-work':4,'cafe-focus':4,'cosmique':2,'dimanche-lent':2,'grand-ecran':2,'jazz-club':1,'uk-garage':1,'lofi-beats':3,'piano-solo':1}},
 {id:'cocooning',name:'Dimanche cocooning',desc:'Plaid, thé et rien de prévu',e:1,curve:'flat',w:{'dimanche-lent':3,'reveil':3,'folk-feu':3,'bossa-nova':2,'pluie':2,'coucher-soleil':2,'jazz-club':1,'grand-ecran':1,'automne':2,'piano-solo':1}},
 {id:'jeux',name:'Soirée jeux de société',desc:'Une bande-son qui ne prend pas toute la place',e:3,curve:'flat',w:{'nostalgie-80s':2,'variete':2,'oldies':2,'city-pop':2,'apero-soleil':2,'funk':2,'pop-sucree':2,'summer-of-love':1,'indie-britpop':1,'cafe-focus':1,'one-hit-wonders':2,'annees-90':1}},
 {id:'voyage',name:'Tour du monde',desc:'De La Havane à Tokyo sans quitter le canapé',e:3,curve:'flat',w:{'ailleurs':4,'salsa':3,'city-pop':2,'bossa-nova':2,'reggae-roots':2,'chanson-francaise':1,'grand-ecran':1,'jazz-club':1,'reggaeton':1}},
 {id:'creation',name:'Session création',desc:'Pour composer, dessiner ou coder inspiré',e:3,curve:'flat',w:{'session-tb03':3,'acid-a-fond':2,'warehouse':2,'deep-work':2,'uk-garage':2,'cosmique':2,'french-touch':2,'trip-psyche':1,'lofi-beats':1}}
];
export const MX_Q: MixQuestion[] = [
 {id:'int',q:'Quelle intensité ?',opts:[['-1','Tout en douceur'],['0','Équilibrée'],['1','À fond']]},
 {id:'univ',q:'Quels styles de musique ?',opts:[]},
 {id:'disc',q:'Côté découverte ?',opts:[['sure','Valeurs sûres'],['mix','Un peu des deux'],['new','Fais-moi découvrir']]}
];
/** Moods « valeurs sûres ». */
export const MX_MAIN: Record<string, 1> = {'fete-maison':1,'pop-sucree':1,'nostalgie-80s':1,'variete':1,'oldies':1,'power-ballads':1,'coup-de-boost':1,'soul-motown':1,'british-invasion':1,'hard-rock-70s':1,'summer-of-love':1,'apero-soleil':1};
/** Moods « pépites ». */
export const MX_NICHE: Record<string, 1> = {'ailleurs':1,'city-pop':1,'uk-garage':1,'stoner':1,'cosmique':1,'session-tb03':1,'salsa':1,'trip-psyche':1,'warehouse':1,'acid-a-fond':1,'blues-delta':1,'jazz-club':1,'insomnie':1,'grand-ecran':1};

export function mxEvent(id: string | null): MixEvent {
  return MX_EVENTS.find((e) => e.id === id) ?? MX_EVENTS[0];
}

const MAX_PER_MOOD = 22;
/** Avec des styles choisis, on puise plus profond dans moins de moods. */
const MAX_PER_MOOD_G = 55;
/** Titres par artiste : 4, davantage seulement si les styles choisis n'offrent pas assez de titres. */
const MAX_PER_ARTIST = [4, 7, 12];
const akey = (a: string): string => String(a).toLowerCase();
const cleTitre = (t: Pick<Track, 'title' | 'artist'>): string => akey(t.artist) + '|' + t.title.toLowerCase();

let _vus: Map<string, number> | null = null;
/** Nombre de playlists où passe chaque titre : au-delà d'une, c'est un titre connu. */
function passages(items: Mood[]): Map<string, number> {
  if (_vus) return _vus;
  _vus = new Map();
  for (const m of items) for (const t of m.tracks) _vus.set(cleTitre(t), (_vus.get(cleTitre(t)) ?? 0) + 1);
  return _vus;
}

/**
 * Compose un MoodMix de 100 titres à partir des playlists existantes :
 * part des styles choisis (à parts égales), sinon des moods de l'évènement,
 * répartit les titres, préfère les plus connus ou les plus rares selon la question 3
 * (chaque playlist va des classiques aux pépites), applique la courbe d'énergie,
 * puis évite deux fois le même artiste à la suite.
 */
export function mxBuild(items: Mood[], RSZ: number, evId: string | null, ans: MixAnswers): MixResult {
  const ev = mxEvent(evId);
  const shift = +(ans.int || 0);
  const target = Math.max(1, Math.min(5, ev.e + shift));
  const gs = (ans.univ || []).map(genre).filter((g) => !!g);
  const rows = gs.length ? [] : (ans.univ || []).filter((u) => /^\d$/.test(u)).map(Number);
  const maxMood = gs.length ? MAX_PER_MOOD_G : MAX_PER_MOOD;

  /** Poids d'un mood : celui de l'évènement ou du style, ajusté par l'énergie, et sans style choisi par la découverte. */
  const poids = (m: Mood, i: number, w0: number): number => {
    if (!w0 || !m.tracks.length) return 0;
    let w = w0;
    const r = Math.floor(i / RSZ);
    if (rows.length) w *= rows.indexOf(r) >= 0 ? 3.6 : 0.3;
    if (!gs.length && ans.disc === 'sure') w *= MX_MAIN[m.id] ? 1.8 : MX_NICHE[m.id] ? 0.45 : 1;
    if (!gs.length && ans.disc === 'new') w *= MX_MAIN[m.id] ? 0.55 : MX_NICHE[m.id] ? 1.9 : 1.1;
    return w * Math.exp((gs.length ? -0.2 : -0.55) * Math.abs((m.energy || 3) - target)); // le style demandé prime sur l'énergie
  };
  let W = items.map((m, i) => poids(m, i, (ev.w[m.id] || 0) + (rows.length ? 0.25 : 0)));
  if (gs.length) {
    W = items.map(() => 0);
    for (const g of gs) {
      // Un mood qui colle aussi à l'évènement passe devant ; chaque style pèse ensuite autant que les autres.
      const w = items.map((m, i) => poids(m, i, (g.w[m.id] || 0) ** 1.6 * (1 + (ev.w[m.id] || 0) / 8)));
      const s = w.reduce((a, b) => a + b, 0) || 1;
      w.forEach((x, i) => { W[i] += x / s; });
    }
  }
  const tot = W.reduce((a, b) => a + b, 0) || 1;

  // Répartition des 100 titres entre les moods.
  const cnt = W.map((w) => Math.min(maxMood, Math.floor((w / tot) * 100)));
  let left = 100 - cnt.reduce((a, b) => a + b, 0);
  const order = W.map((_, i) => i).sort((a, b) => W[b] - W[a]);
  for (let k = 0; left > 0 && k < 500; k++) {
    const i = order[k % order.length];
    if (W[i] > 0 && cnt[i] < maxMood) { cnt[i]++; left--; }
  }

  const used: Record<string, 1> = {};
  const art: Record<string, number> = {};
  let out: MixTrack[] = [];
  let maxArt = MAX_PER_ARTIST[0];
  const vus = passages(items);
  /** Tirage au sort où les titres connus (ou rares) d'un mood ont plus de chances de sortir. */
  const tirage = (i: number): number[] => {
    const l = items[i].tracks, sens = ans.disc === 'sure' ? -1 : ans.disc === 'new' ? 1 : 0;
    if (!sens) return shuffle(l.map((_, j) => j));
    const cle = l.map((t, j) => {
      const connu = (vus.get(cleTitre(t)) ?? 1) > 1 ? 1 : 0;
      return Math.log(Math.random() || 1e-9) / Math.exp(sens * (4 * (j / l.length) - connu));
    });
    return l.map((_, j) => j).sort((a, b) => cle[b] - cle[a]);
  };
  const take = (i: number, n: number): number => {
    const pool = tirage(i);
    let got = 0;
    for (let p = 0; p < pool.length && got < n; p++) {
      const t = items[i].tracks[pool[p]], a = akey(t.artist), u = cleTitre(t);
      if (used[u] || (art[a] || 0) >= maxArt) continue;
      used[u] = 1;
      art[a] = (art[a] || 0) + 1;
      out.push({ t, i, e: items[i].energy || 3 });
      got++;
    }
    return got;
  };
  cnt.forEach((n, i) => { if (n > 0) take(i, n); });
  const actifs = order.filter((i) => W[i] > 0);
  for (maxArt of MAX_PER_ARTIST) {
    for (let z = 0; out.length < 100 && z < actifs.length * 12; z++) take(actifs[z % actifs.length], Math.min(3, 100 - out.length));
  }
  for (let z = 0; out.length < 100 && z < items.length; z++) take(z, 100 - out.length);

  // Courbe d'énergie.
  out.forEach((o) => { o.k = o.e + Math.random() * 0.9; });
  const byK = (a: MixTrack, b: MixTrack) => (a.k ?? 0) - (b.k ?? 0);
  if (ev.curve === 'rise') out.sort(byK);
  else if (ev.curve === 'fall') out.sort((a, b) => byK(b, a));
  else if (ev.curve === 'peak') {
    out.sort(byK);
    // Le tiers le plus fort : on monte jusqu'au sommet, puis on redescend.
    const hi = out.splice(Math.floor(out.length * 0.62)).reverse(), k = Math.ceil(hi.length * 0.55);
    out = out.concat(hi.slice(0, k).reverse(), hi.slice(k));
  } else shuffle(out);

  // Pas deux fois le même artiste à la suite.
  for (let pass = 0; pass < 3; pass++) {
    for (let a = 1; a < out.length; a++) {
      if (akey(out[a].t.artist) !== akey(out[a - 1].t.artist)) continue;
      for (let b = a + 1; b < out.length; b++) {
        if (akey(out[b].t.artist) !== akey(out[a - 1].t.artist) && (b + 1 >= out.length || akey(out[b + 1] ? out[b + 1].t.artist : '') !== akey(out[a].t.artist))) {
          [out[a], out[b]] = [out[b], out[a]];
          break;
        }
      }
    }
  }

  return mxResult(evId, ans, out);
}

/** Nom d'un mix : occasion et intensité, dans la langue de l'app. */
export const mxLabel = (evId: string, int: string): string =>
  tx(mxEvent(evId).name) + ' · ' + tx(['Tout en douceur', 'Équilibrée', 'À fond'][+(int || 0) + 1] ?? 'Équilibrée');

/** Résultat d'un mix à partir de sa liste de titres (tirage, ou mix reçu par lien). */
export function mxResult(evId: string | null, ans: MixAnswers, tracks: MixTrack[]): MixResult {
  const ev = mxEvent(evId), shift = +(ans.int || 0);
  const comp: Record<number, number> = {};
  tracks.forEach((o) => { comp[o.i] = (comp[o.i] || 0) + 1; });
  const compList = Object.keys(comp).map((i) => ({ i: +i, n: comp[+i] })).sort((a, b) => b.n - a.n);
  return {
    ev, target: Math.max(1, Math.min(5, ev.e + shift)), tracks, comp: compList,
    label: mxLabel(ev.id, ans.int), dom: compList.length ? compList[0].i : 0,
  };
}
