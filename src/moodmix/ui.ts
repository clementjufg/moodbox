import type { Mood } from '../core/types';
import { items, ROW_NAMES, reduceMotion } from '../core/constants';
import { esc as E, hash } from '../core/utils';
import { lang, onLang, tx } from '../core/i18n';
import { listenAttrs, onName, playlistOn } from '../core/platform';
import { prefs } from '../core/state';
import { favTrackBtn, tid, trackById } from '../core/library';
import { get, has, put, refs } from '../core/vault';
import { genre, GENRES, GENRES_MAX } from './genres';
import { MX_Q, mxBuild, mxEvent, mxLabel, mxResult, type MixAnswers, type MixResult, type MixTrack } from './engine';

/** Catégories d'évènements affichées à l'étape 1. */
export const MX_CATS: [string, string, string[]][] = [
  ['fete', 'Faire la fête', ['anniversaire', 'dansante', 'mariage', 'reveillon', 'warmup', 'rock']],
  ['amis', 'Entre amis', ['apero', 'barbecue', 'jeux', 'afterwork', 'diner']],
  ['evasion', 'Évasion', ['roadtrip', 'plage', 'voyage']],
  ['quotidien', 'Au quotidien', ['sport', 'menage', 'focus', 'creation']],
  ['detente', 'Se poser', ['cocooning', 'after']],
];

/** Couleur de chaque univers (A → J). */
export const MX_UCOL = ['#8fa0ff', '#e39b2e', '#e8571e', '#ffcf33', '#c1121f', '#f5c518', '#8c1c24', '#2a9d8f', '#ff4f9a', '#9acd32'];

export type MixStep = 'event' | 'quiz' | 'gen' | 'result';

export interface MixState {
  step: MixStep;
  ev: string | null;
  qi: number;
  ans: MixAnswers;
  res: MixResult | null;
}

export const mxs: MixState = { step: 'event', ev: null, qi: 0, ans: { int: '', univ: [], disc: '' }, res: null };

onLang(() => { if (mxs.res) mxs.res.label = mxLabel(mxs.res.ev.id, mxs.ans.int); });

/* ---------- Mix gardés ---------- */

const MAX_MIXES = 30;

/** Mix enregistré : les titres par identifiant stable, chacun avec le rang de son mood dans m. */
interface MixData { l: string; e: string; a: MixAnswers; m: string[]; k: string[] }

export interface SavedMix { ref: string; label: string }

const parse = (ref: string): MixData | null => {
  try {
    const d = JSON.parse(get('x', ref) || 'null');
    return d && typeof d.l === 'string' && typeof d.e === 'string' && d.a && Array.isArray(d.m) && Array.isArray(d.k) ? d : null;
  } catch { return null; }
};

/** Nom d'un mix gardé, dans la langue de l'app (l garde celui du jour de l'enregistrement). */
const mixLabel = (d: MixData | null): string => (d ? mxLabel(d.e, String(d.a.int ?? '')) : '');

export const mxSaved = (): SavedMix[] => refs('x').map((ref) => ({ ref, label: mixLabel(parse(ref)) })).filter((x) => x.label);

/** Garde le mix courant. Le même mix gardé deux fois n'est enregistré qu'une fois. */
export function mxSave(st: MixState): 'ok' | 'full' | 'fail' {
  if (!st.res) return 'fail';
  const m: string[] = [], k = st.res.tracks.map((x) => {
    const id = items[x.i].id;
    let n = m.indexOf(id);
    if (n < 0) n = m.push(id) - 1;
    return n + '.' + tid(x.t);
  });
  const ref = hash(k.join()).toString(36);
  if (!has('x', ref) && refs('x').length >= MAX_MIXES) return 'full';
  const d: MixData = { l: st.res.label, e: st.res.ev.id, a: { int: st.ans.int, univ: [...(st.ans.univ || [])], disc: st.ans.disc }, m, k };
  return put('x', ref, JSON.stringify(d)) ? 'ok' : 'fail';
}

/** Recharge un mix gardé comme résultat courant (les titres sortis du catalogue sont sautés). */
export function mxRestore(st: MixState, ref: string): boolean {
  const d = parse(ref);
  if (!d) return false;
  const tracks: MixTrack[] = [];
  d.k.forEach((s) => {
    const [n, id] = String(s).split('.'), i = items.findIndex((x) => x.id === d.m[+n]);
    const f = trackById(id, i >= 0 ? i : undefined);
    if (f) tracks.push({ t: f.t, i: f.i, e: items[f.i].energy || 3 });
  });
  if (!tracks.length) return false;
  st.ev = d.e;
  st.ans = { int: String(d.a.int ?? ''), univ: (d.a.univ || []).map(String), disc: String(d.a.disc ?? '') };
  st.res = mxResult(d.e, st.ans, tracks);
  st.step = 'result';
  st.qi = 2;
  return true;
}

/* ---------- Spotify ---------- */

/** La playlist Spotify de Mood Box qui partage le plus de titres avec le mix, ou null si aucune n'en partage. */
export function mxProche(r: MixResult): Mood | null {
  const cle = (t: { title: string; artist: string }): string => (t.artist + '|' + t.title).toLowerCase();
  const mix = new Set(r.tracks.map((x) => cle(x.t)));
  let mieux: Mood | null = null, max = 0;
  for (const m of items) {
    if (!m.sp) continue;
    const n = m.tracks.filter((t) => mix.has(cle(t))).length;
    if (n > max) { max = n; mieux = m; }
  }
  return mieux;
}

/** Page de Tune My Music où coller la liste, dans la langue de l'app. */
const collerIci = (): string => 'https://www.tunemymusic.com/' + (lang === 'en' ? '' : lang + '/') + 'transfer/freetext-to-spotify';

/** Le mix, un titre par ligne, au format attendu par Tune My Music. */
export const mxListe = (st: MixState): string => (st.res ? st.res.tracks.map((x) => x.t.artist + ' - ' + x.t.title).join('\n') : '');

function mxSpotify(r: MixResult): string {
  if (prefs.platform !== 'spotify') return '';
  const m = mxProche(r);
  return '<div class="mx-actions mx-sp">' +
    (m ? '<a class="btn play" href="' + E(playlistOn('spotify', m)) + '" target="_blank" rel="noopener">' + tx('Écouter sur Spotify') + '</a><p>' + tx('Ouvre « {0} », la playlist la plus proche de ton mix.', E(tx(m.name))) + '</p>' : '') +
    '<a class="btn" data-mx-exact href="' + collerIci() + '" target="_blank" rel="noopener">' + tx('Créer ce mix sur Spotify') + '</a><p>' + tx('Le mix exact : ta liste est copiée, colle-la dans Tune My Music.') + '</p></div>';
}

/* ---------- Rendu ---------- */

function mxSteps(st: MixState): string {
  const n = st.step === 'event' ? 0 : st.step === 'quiz' ? 1 : 2;
  return '<div class="mx-steps" aria-label="' + tx('Étape {0} sur 3', n + 1) + '">' +
    [tx('Occasion'), tx('Toi'), tx('Ton mix')].map((l, i) => '<span class="' + (i < n ? 'done' : i === n ? 'on' : '') + '"><i>' + (i + 1) + '</i>' + l + '</span>').join('<b></b>') +
    '</div>';
}

function mxNav(label: string, title: string): string {
  return '<div class="navbar"><button type="button" class="nav-back" data-mx-prev><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 5l-7 7 7 7"/></svg>' +
    label + '</button><span class="nav-title">' + title + '</span></div>';
}

const bar = (attr: string, label: string): string => '<div class="mx-actions mx-gobar"><button type="button" class="btn play" ' + attr + '>' + label + '</button></div>';

export interface MixRenderOpts { items: Mood[]; RS: number; saveLabel: string; recent: SavedMix[] | null }

export function mxHtml(st: MixState, o: MixRenderOpts): string {
  const RSZ = o.RS || 10;
  let h = mxSteps(st);
  if (st.step === 'event') {
    h += '<h2 class="mx-title">' + tx('Pour quelle occasion ?') + '</h2><p class="mx-sub">' + tx('Choisis un moment : la Mood Box te compose un mix de 100 titres à partir de ses playlists.') + '</p>';
    if (o.recent && o.recent.length) {
      h += '<div class="mx-cat">' + tx('Tes mix') + '</div><div class="mx-recent">' +
        o.recent.map((r) => '<button type="button" class="chip" data-mx-recent="' + r.ref + '">' + E(r.label) + '</button>').join('') + '</div>';
    }
    MX_CATS.forEach((c) => {
      h += '<div class="mx-cat">' + E(tx(c[1])) + '</div><div class="mx-grid">' + c[2].map((id) => {
        const ev = mxEvent(id);
        let best: string | null = null, bw = 0;
        Object.keys(ev.w).forEach((k) => { if (ev.w[k] > bw) { bw = ev.w[k]; best = k; } });
        let ui = 0;
        for (let i = 0; i < o.items.length; i++) { if (o.items[i].id === best) { ui = Math.floor(i / RSZ); break; } }
        let bars = '';
        for (let k = 1; k <= 5; k++) bars += '<i class="' + (k <= ev.e ? 'on' : '') + '"></i>';
        return '<button type="button" class="mx-ev" data-mx-ev="' + ev.id + '" style="--ec:' + MX_UCOL[ui] + '"><b>' + E(tx(ev.name)) + '</b><span>' + E(tx(ev.desc)) +
          '</span><em class="mx-en" aria-label="' + tx('Énergie {0} sur 5', ev.e) + '">' + bars + '</em></button>';
      }).join('') + '</div>';
    });
  } else if (st.step === 'quiz') {
    const ev = mxEvent(st.ev), qi = st.qi || 0, q = MX_Q[qi];
    h = mxNav(qi === 0 ? tx('Occasions') : tx('Question {0}', qi), 'MoodMix · ' + tx(ev.name)) + h;
    h += '<div class="mx-evline"><span>' + E(tx(ev.name)) + '</span><button type="button" class="mx-link" data-mx-back>' + tx('Changer') + '</button></div>';
    h += '<div class="mx-qcount">' + tx('Question {0}', qi + 1) + ' / 3</div><h2 class="mx-title">' + E(tx(q.q)) + '</h2><p class="mx-sub">' +
      (q.id === 'univ' ? tx('Choisis jusqu’à {0} styles, ou aucun pour laisser faire la Mood Box.', GENRES_MAX) : qi === 0 ? tx('Pour régler l’énergie du mix.') : tx('Pour doser tubes et pépites.')) + '</p>';
    if (q.id === 'univ') {
      const plein = st.ans.univ.length >= GENRES_MAX;
      h += GENRES.map((f, n) => '<div class="mx-cat" id="mx-f' + n + '">' + tx(f.nom) + '</div><div class="mx-genres" role="group" aria-labelledby="mx-f' + n + '" style="--ec:' + f.col + '">' + f.l.map((g) => {
        const on = st.ans.univ.includes(g.id);
        return '<button type="button" class="rowtab" data-mx-ans="univ:' + g.id + '" aria-pressed="' + on + '"' + (plein && !on ? ' disabled' : '') + '>' + E(tx(g.nom)) + '</button>';
      }).join('') + '</div>').join('');
    } else {
      h += '<div class="mx-tiles" role="group" aria-label="' + E(tx(q.q)) + '">' + q.opts.map((op, j) => {
        const hint = q.id === 'int' ? [tx('Ça reste posé'), tx('Ni trop, ni trop peu'), tx('Ça monte fort')][j]
          : [tx('Des titres que tout le monde connaît'), tx('Classiques et découvertes'), tx('Des pépites à découvrir')][j];
        return '<button type="button" class="mx-tile" data-mx-ans="' + q.id + ':' + op[0] + '" aria-pressed="' + (st.ans[q.id] === op[0]) + '"><b>' + E(tx(op[1])) + '</b><span>' + hint + '</span></button>';
      }).join('') + '</div>';
    }
    // Pas de mix avant la troisième réponse : les questions 1 et 3 avancent au toucher, la 2 attend « Question suivante ».
    if (qi === 2 && st.ans.disc) h += bar('data-mx-go', tx('Générer le MoodMix'));
    else if (qi === 1 || (qi === 0 && st.ans.int)) h += bar('data-mx-next', qi === 1 && !st.ans.univ.length ? tx('Laisser faire la Mood Box') : tx('Question suivante') + (qi === 1 ? ' · ' + st.ans.univ.length + '/' + GENRES_MAX : ''));
  } else if (st.step === 'gen') {
    h += '<div class="mx-gen"><canvas id="mx-gencv" aria-hidden="true"></canvas><b>' + tx('Mixage en cours…') + '</b><span>' + tx('Sélection de 100 titres pour « {0} »', E(tx(mxEvent(st.ev).name))) + '</span></div>';
  } else if (st.res) {
    h = mxNav(tx('Réponses'), tx('MoodMix · résultat')) + h;
    const r = st.res, its = o.items, tot: Record<number, number> = {};
    const uOf = (i: number) => Math.min(MX_UCOL.length - 1, Math.floor(i / RSZ));
    r.tracks.forEach((x) => { const u = uOf(x.i); tot[u] = (tot[u] || 0) + 1; });
    const mins = r.tracks.length * 4, hh = Math.floor(mins / 60), mm = mins % 60;
    const us = Object.keys(tot).map(Number);
    h += '<div class="mx-res"><div class="mx-rhead"><div><div class="mx-qcount">' + tx('Ton MoodMix') + '</div><h2 class="mx-title">' + E(r.label) + '</h2></div>' +
      '<div class="mx-stats"><span><b>100</b>' + tx('titres') + '</span><span><b>' + tx('≈ {0} h {1}', hh, String(mm).padStart(2, '0')) + '</b>' + tx('de musique') + '</span><span><b>' + r.comp.length + '</b>moods</span></div></div>' +
      '<div class="mx-curve"><canvas id="mx-curve" aria-label="' + tx('Courbe d’énergie du mix') + '" role="img"></canvas><span class="mx-cl">' + tx('Énergie au fil du mix') + '</span></div>' +
      '<div class="mx-bar" aria-hidden="true">' + us.map((u) => '<i style="flex:' + tot[u] + ';background:' + MX_UCOL[u] + '"></i>').join('') + '</div>' +
      '<div class="mx-legend">' + us.map((u) => '<span><i style="background:' + MX_UCOL[u] + '"></i>' + ROW_NAMES[u] + ' ' + tot[u] + '</span>').join('') + '</div>' +
      '<div class="mx-comp">' + r.comp.slice(0, 6).map((c) => '<button type="button" class="mx-pill" data-open="' + c.i + '">' + E(its[c.i].name) + ' <i>' + c.n + '</i></button>').join('') +
      (r.comp.length > 6 ? '<span class="mx-pill">+' + (r.comp.length - 6) + ' moods</span>' : '') + '</div>' +
      mxSpotify(r) +
      '<div class="mx-actions mx-do"><button type="button" class="btn' + (prefs.platform === 'spotify' ? '' : ' play') + '" data-mx-share>' + tx('Partager ce mix') + '</button><button type="button" class="btn" data-mx-save>' + o.saveLabel + '</button><button type="button" class="btn" data-mx-regen>' + tx('Autre tirage') + '</button><button type="button" class="btn ghost" data-mx-edit>' + tx('Modifier') + '</button></div>' +
      '<p class="mx-note" id="mx-note" role="status"></p>' +
      '<ol class="mx-list">' + r.tracks.map((x, n) => '<li><span class="mx-num">' + (n + 1) + '</span><span class="mx-dot" style="background:' + MX_UCOL[uOf(x.i)] + '"></span><span class="mx-x"><b>' + E(x.t.title) +
        '</b><span>' + E(x.t.artist) + ' · ' + E(its[x.i].name) + '</span></span>' + favTrackBtn(x.t) + '<a ' + listenAttrs(x.t) + ' aria-label="' + tx('Écouter {0}', E(x.t.title)) +
        onName() + '"><svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><path d="M7 4l13 8-13 8z"/></svg></a></li>').join('') + '</ol></div>';
  }
  return h;
}

/** 'stay' : redessine sans remonter en haut de l'écran. */
export type MixAction = '' | 'render' | 'stay' | 'gen' | 'copy' | 'save' | 'recent' | 'share' | 'exact';

/** Revient aux questions depuis un résultat. Les univers des anciens mix ne sont plus proposés : on les retire. */
function reprend(st: MixState, qi: number): MixAction {
  st.ans.univ = st.ans.univ.filter((u) => genre(u));
  st.step = 'quiz';
  st.qi = qi;
  return 'render';
}

/** Interprète un clic dans le MoodMix et met l'état à jour. */
export function mxClick(st: MixState, t: Element): MixAction {
  if (t.hasAttribute('data-mx-go')) { st.step = 'gen'; return 'gen'; }
  if (t.hasAttribute('data-mx-prev') && st.step === 'result') return reprend(st, 2);
  if (t.hasAttribute('data-mx-ev')) { st.ev = t.getAttribute('data-mx-ev'); st.ans = { int: '', univ: [], disc: '' }; st.step = 'quiz'; st.qi = 0; return 'render'; }
  if (t.hasAttribute('data-mx-ans')) {
    const [q, v] = (t.getAttribute('data-mx-ans') || '').split(':') as [keyof MixAnswers, string];
    if (q === 'univ') {
      const u = st.ans.univ || [], k = u.indexOf(v);
      if (k >= 0) u.splice(k, 1); else if (u.length < GENRES_MAX) u.push(v);
      st.ans.univ = u;
      return 'stay';
    }
    (st.ans as unknown as Record<string, string>)[q] = v;
    if ((st.qi || 0) < 2) { st.qi = (st.qi || 0) + 1; return 'render'; }
    st.step = 'gen';
    return 'gen';
  }
  if (t.hasAttribute('data-mx-next')) { st.qi = Math.min(2, st.qi + 1); return 'render'; }
  if (t.hasAttribute('data-mx-prev')) { if (st.qi > 0) { st.qi--; return 'render'; } st.step = 'event'; return 'render'; }
  if (t.hasAttribute('data-mx-back')) { st.step = 'event'; return 'render'; }
  if (t.hasAttribute('data-mx-edit')) return reprend(st, 0);
  if (t.hasAttribute('data-mx-regen')) { st.step = 'gen'; return 'gen'; }
  if (t.hasAttribute('data-mx-copy')) return 'copy';
  if (t.hasAttribute('data-mx-share')) return 'share';
  if (t.hasAttribute('data-mx-exact')) return 'exact';
  if (t.hasAttribute('data-mx-save')) return 'save';
  if (t.hasAttribute('data-mx-recent')) return 'recent';
  return '';
}

export function mxGenerate(st: MixState, items: Mood[], RSZ: number): void {
  st.res = mxBuild(items, RSZ, st.ev, st.ans);
  st.step = 'result';
}

/** Dessine la courbe d'énergie du résultat et l'animation « mixage en cours ». */
export function mxAfter(root: HTMLElement, st: MixState, inkVar = '--accent'): void {
  const ink = getComputedStyle(document.documentElement).getPropertyValue(inkVar).trim() || '#f28c28';
  const red = reduceMotion();
  const cv = root.querySelector<HTMLCanvasElement>('#mx-curve');
  if (cv && st.res) {
    const d = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    const g = cv.getContext('2d') as CanvasRenderingContext2D;
    g.setTransform(d, 0, 0, d, 0, 0);
    const pts = st.res.tracks.map((x) => x.e);
    const sm = pts.map((_, i) => {
      let s = 0, n = 0;
      for (let j = Math.max(0, i - 4); j <= Math.min(pts.length - 1, i + 4); j++) { s += pts[j]; n++; }
      return s / n;
    });
    const Y = (v: number) => H - 6 - ((v - 1) / 4) * (H - 14);
    g.strokeStyle = 'rgba(127,127,127,.25)';
    g.lineWidth = 1;
    for (let y = 1; y <= 5; y++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
    const path = () => { g.beginPath(); sm.forEach((v, i) => { const x = (i / (sm.length - 1)) * W; if (i) g.lineTo(x, Y(v)); else g.moveTo(x, Y(v)); }); };
    path();
    g.lineTo(W, H); g.lineTo(0, H); g.closePath();
    g.globalAlpha = 0.18; g.fillStyle = ink; g.fill(); g.globalAlpha = 1;
    path();
    g.strokeStyle = ink; g.lineWidth = 2.2; g.stroke();
  }
  const gc = root.querySelector<HTMLCanvasElement>('#mx-gencv');
  if (gc) {
    const d = devicePixelRatio || 1, W = gc.clientWidth, H = gc.clientHeight;
    gc.width = W * d;
    gc.height = H * d;
    const g = gc.getContext('2d') as CanvasRenderingContext2D;
    g.setTransform(d, 0, 0, d, 0, 0);
    const t0 = performance.now();
    const f = (ts: number) => {
      if (!gc.isConnected) return;
      const t = (ts - t0) / 1000;
      g.clearRect(0, 0, W, H);
      for (let L = 0; L < 3; L++) {
        g.beginPath();
        for (let x = 0; x <= W; x += 3) {
          const yy = H / 2 + Math.sin((x / W) * Math.PI * (4 + L * 2) + t * (3 + L)) * H * (0.32 - L * 0.08) * Math.sin((x / W) * Math.PI);
          if (x) g.lineTo(x, yy); else g.moveTo(x, yy);
        }
        g.strokeStyle = MX_UCOL[(L + Math.floor(t * 2)) % 5];
        g.lineWidth = 2.5;
        g.globalAlpha = 1 - L * 0.25;
        g.stroke();
      }
      g.globalAlpha = 1;
      if (!red) requestAnimationFrame(f);
    };
    f(t0);
  }
}

/** Version texte du mix, pour le presse-papiers. */
export function mxText(st: MixState): string {
  if (!st.res) return '';
  return 'MoodMix · ' + st.res.label + '\n' + st.res.tracks.map((x, n) => n + 1 + '. ' + x.t.artist + ' – ' + x.t.title).join('\n');
}
