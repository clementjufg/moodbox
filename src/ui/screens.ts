import type { Mood, Track } from '../core/types';
import { ENERGY, items, LETTERS, ROW_NAMES, ROW_SKINS, RS, SKINS, SW, type Skin } from '../core/constants';
import { prefs, st } from '../core/state';
import { code, esc, meter, totalTracks, trackCount } from '../core/utils';
import { listenAttrs, onName, PLATFORMS, playlistOn } from '../core/platform';
import type { Platform } from '../core/types';
import { mxHtml, mxRecent, mxs } from '../moodmix/ui';
import { favLabel, favTrackBtn, HEART_ICON, isFavMood, parseKey } from '../core/library';

const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
const SHUFFLE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6c1.1 1.7 2.3 2.7 4.3 2.7H21M3 17h3.5c1.3 0 2.2-.4 3-1.2M14.2 8.2c.8-.8 1.7-1.2 3-1.2H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
const SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>';

/** Ligne de titre : repère, titre, sous-titre, cœur, lecture. */
function trackRow(t: Track, lead: string, sub: string): string {
  return '<li><span class="n">' + lead + '</span><span class="x"><b>' + esc(t.title) + '</b><span>' + esc(sub) + '</span></span>' + favTrackBtn(t) +
    '<a ' + listenAttrs(t) + ' aria-label="Écouter ' + esc(t.title) + onName() + '">' + PLAY_ICON + '</a></li>';
}

const BACK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 5l-7 7 7 7"/></svg>';

/* ---------- Moods ---------- */

function recentHtml(): string {
  const r = (prefs.recent || []).filter((i) => items[i]);
  if (!r.length) return '';
  return '<div class="recent"><div class="recent-h">Récemment ouverts</div><div class="recent-row">' +
    r.map((i) => '<button type="button" data-open="' + i + '"><b>' + code(i) + '</b>' + esc(items[i].name) + '</button>').join('') + '</div></div>';
}

function libLink(): string {
  const nm = prefs.favMoods.length, nt = prefs.favTracks.length;
  const sub = nm || nt ? [nm ? nm + ' mood' + (nm > 1 ? 's' : '') : '', nt ? nt + ' titre' + (nt > 1 ? 's' : '') : ''].filter(Boolean).join(' · ') : 'Tes favoris et tes dernières écoutes';
  return '<button type="button" class="lib-link" data-tab="library">' + HEART_ICON + '<span><b>Ma sélection</b><span>' + sub + '</span></span><i aria-hidden="true">›</i></button>';
}

export function screenMoods(): string {
  let h = '<button type="button" class="mx-cta" data-tab="mix"><span><b>Créer un MoodMix</b><span>100 titres pour ton évènement, en 3 questions</span></span><em>Go</em></button>' +
    recentHtml() + libLink() + '<div class="rows" role="group" aria-label="Univers">';
  for (let r = 0; r < ROW_NAMES.length; r++) {
    h += '<button type="button" class="rowtab" data-row="' + r + '" aria-pressed="' + (st.row === r) + '">' + LETTERS[r] + ' · ' + ROW_NAMES[r] + '</button>';
  }
  h += '</div><h2 class="rowtitle">' + ROW_NAMES[st.row] + '</h2><p class="rowsub">Univers ' + LETTERS[st.row] + ' · interface ' + SKINS[ROW_SKINS[st.row]] + '</p><div class="grid">';
  for (let i = st.row * RS; i < Math.min(items.length, st.row * RS + RS); i++) {
    const m = items[i], n = trackCount(m);
    h += '<button type="button" class="card" data-open="' + i + '"><div class="cv"><canvas data-cover="' + i + '"></canvas><span class="code">' + code(i) +
      '</span></div><div class="t"><b>' + esc(m.name) + '</b><span>' + meter(m.energy) + (n ? n + ' titres' : 'à venir') + '</span></div></button>';
  }
  return h + '</div>';
}

/* ---------- Playlist ---------- */

export function backLabel(): string {
  const p = st.hist[st.hist.length - 1];
  if (!p) return 'Univers ' + LETTERS[Math.floor(st.sel / RS)];
  return p.tab === 'moods' ? 'Univers ' + LETTERS[p.row] : p.tab === 'search' ? 'Recherche' : p.tab === 'surprise' ? 'Surprise'
    : p.tab === 'mix' ? 'MoodMix' : p.tab === 'library' ? 'Ma sélection' : p.tab === 'playlist' ? code(p.sel) : 'Retour';
}

interface Row { t: Track; n: number }

/** Titres du mood ouvert, filtrés par le champ de la playlist. */
export function filteredTracks(): Row[] {
  const q = st.tq.trim().toLowerCase();
  const list = (items[st.sel].tracks || []).map((t, n) => ({ t, n }));
  return q ? list.filter((o) => (o.t.title + ' ' + o.t.artist).toLowerCase().indexOf(q) >= 0) : list;
}

export function tracksHtml(list: Row[]): string {
  if (!list.length) {
    return '<li class="empty">' + (trackCount(items[st.sel]) ? 'Aucun titre ne correspond.' : 'Playlist à venir : les morceaux de ce mood restent à choisir.') + '</li>';
  }
  return list.map((o) => trackRow(o.t, String(o.n + 1), o.t.artist)).join('');
}

export function favMoodBtn(i: number): string {
  const on = isFavMood(i);
  return '<button type="button" class="btn ghost fav-m" data-fav="m:' + i + '" data-fav-name="' + esc(items[i].name) + '" aria-pressed="' + on + '" aria-label="' +
    esc(favLabel(on, items[i].name)) + '">' + HEART_ICON + '<span>' + (on ? 'Dans tes favoris' : 'Favori') + '</span></button>';
}

function playlistBtn(m: Mood): string {
  const p = prefs.platform;
  // Plateforme pas encore choisie : le clic la demande (app.ts), si au moins une playlist existe.
  if (!p) return m.sp || m.url ? '<a class="btn play" href="#" data-playlist="' + st.sel + '">' + PLAY_ICON + 'Playlist</a>' : '<span class="btn play" aria-disabled="true">Playlist non reliée</span>';
  const href = playlistOn(p, m);
  return href ? '<a class="btn play" href="' + esc(href) + '" target="_blank" rel="noopener">' + PLAY_ICON + 'Playlist' + onName() + '</a>'
    : '<span class="btn play" aria-disabled="true">Pas encore sur ' + PLATFORMS[p] + '</span>';
}

export function screenPlaylist(): string {
  const m = items[st.sel];
  const rnd = m.tracks && m.tracks.length ? m.tracks[Math.floor(Math.random() * m.tracks.length)] : null;
  return '<div class="navbar"><button type="button" class="nav-back" data-back>' + BACK_ICON + esc(backLabel()) + '</button><span class="nav-title">' + code(st.sel) + ' · ' + esc(m.name) + '</span></div>' +
    '<div class="hero"><canvas data-cover="' + st.sel + '"></canvas><span class="code">' + code(st.sel) + '</span></div>' +
    '<h2 class="pname">' + esc(m.name) + '</h2><p class="pdesc">' + esc(m.desc) + '</p>' +
    '<div class="pmeta">' + meter(m.energy) + ENERGY[m.energy] + (m.bpm ? ' · ' + esc(m.bpm) + ' bpm' : '') + ' · ' + trackCount(m) + ' titres</div>' +
    '<div class="pact">' +
    playlistBtn(m) +
    (rnd ? '<a class="btn" ' + listenAttrs(rnd) + '>' + SHUFFLE_ICON + 'Titre au hasard</a>' : '<span class="btn" aria-disabled="true">' + SHUFFLE_ICON + 'Titre au hasard</span>') +
    '</div>' +
    '<div class="pact2">' + favMoodBtn(st.sel) + '<button type="button" class="btn ghost" data-share="m:' + st.sel + '">' + SHARE_ICON + 'Partager</button></div>' +
    '<p class="share-note" id="share-note" role="status"></p>' +
    '<input class="field" id="tq" type="search" placeholder="Filtrer : titre ou artiste" value="' + esc(st.tq) + '" aria-label="Filtrer la playlist">' +
    '<ol class="tl" id="tl">' + tracksHtml(filteredTracks()) + '</ol>';
}

/* ---------- Recherche ---------- */

export function screenSearch(): string {
  return '<input class="field" id="sq" type="search" placeholder="Mood, artiste ou titre" value="' + esc(st.q) + '" aria-label="Rechercher"><div id="sres">' + searchHtml() + '</div>';
}

export function searchHtml(): string {
  const q = st.q.trim().toLowerCase();
  if (q.length < 2) return '<p class="empty">Tape au moins deux lettres : un mood, un artiste ou un titre.</p>';
  const ms: number[] = [], ts: { t: Track; i: number }[] = [];
  items.forEach((m, i) => {
    if ((m.name + ' ' + m.desc + ' ' + (m.tags || []).join(' ')).toLowerCase().indexOf(q) >= 0) ms.push(i);
    (m.tracks || []).forEach((t) => { if (ts.length < 40 && (t.title + ' ' + t.artist).toLowerCase().indexOf(q) >= 0) ts.push({ t, i }); });
  });
  let h = '';
  if (ms.length) {
    h += '<div class="res-h">Moods</div>' + ms.map((i) => '<button type="button" class="mrow" data-open="' + i + '"><canvas data-cover="' + i + '"></canvas><span><b>' + code(i) + ' · ' +
      esc(items[i].name) + '</b><span>' + ROW_NAMES[Math.floor(i / RS)] + '</span></span></button>').join('');
  }
  if (ts.length) {
    h += '<div class="res-h">Titres</div><ol class="tl">' + ts.map((o) => trackRow(o.t, code(o.i), o.t.artist + ' · ' + items[o.i].name)).join('') + '</ol>';
  }
  return h || '<p class="empty">Rien trouvé pour « ' + esc(st.q) + ' ».</p>';
}

/* ---------- Surprise ---------- */

/** Tire un titre au hasard parmi tous les moods. */
export function pickSurprise(): void {
  let k = Math.floor(Math.random() * totalTracks(items));
  for (let i = 0; i < items.length; i++) {
    const n = trackCount(items[i]);
    if (k < n) { st.sp = { i, n: k }; st.sel = i; st.row = Math.floor(i / RS); return; }
    k -= n;
  }
}

export function screenSurprise(): string {
  if (!st.sp) pickSurprise();
  const sp = st.sp!, m = items[sp.i], t = m.tracks[sp.n];
  return '<div class="sp"><div class="sp-card"><div class="hero"><canvas data-cover="' + sp.i + '"></canvas><span class="code">' + code(sp.i) + '</span></div>' +
    '<div class="sp-body"><div class="sp-from">Tiré de ' + code(sp.i) + ' · ' + esc(m.name) + '</div><div class="sp-title">' + esc(t.title) + '</div><div class="sp-artist">' + esc(t.artist) + '</div>' + favTrackBtn(t) + '</div></div>' +
    '<div class="sp-actions"><a class="btn play wide" ' + listenAttrs(t) + '>' + PLAY_ICON + 'Écouter' + onName() + '</a>' +
    '<button type="button" class="btn" data-again="1">' + SHUFFLE_ICON + 'Un autre</button><button type="button" class="btn" data-open="' + sp.i + '">Voir le mood</button></div>' +
    '<p class="sp-hint">Un morceau tiré au hasard parmi les ' + totalTracks(items) + '. L’interface prend le style de son mood' +
    (prefs.skin !== 'auto' ? ' (désactivé : interface fixée dans Style)' : '') + '.</p></div>';
}

/* ---------- Style ---------- */

export function screenStyle(): string {
  let h = '<div class="st-h">Écouter sur</div><div class="pf-seg" role="group" aria-label="Plateforme d’écoute">' +
    (Object.keys(PLATFORMS) as Platform[]).map((p) => '<button type="button" class="btn" data-platform="' + p + '" aria-pressed="' + (prefs.platform === p) + '">' + PLATFORMS[p] + '</button>').join('') + '</div>';
  h += '<div class="st-h">Interface</div><div class="skins" role="group" aria-label="Interface">';
  h += '<button type="button" class="skin" data-skin="auto" aria-pressed="' + (prefs.skin === 'auto') + '"><span class="sw"><i style="background:' + SW.veille[0] + '"></i><i style="background:' +
    SW.lounge[0] + '"></i><i style="background:' + SW.studio[2] + '"></i><i style="background:' + SW.club[2] + '"></i><i style="background:' + SW.overdrive[2] + '"></i></span><span class="nm">Auto · suit le mood</span></button>';
  (Object.keys(SKINS) as Skin[]).forEach((k) => {
    h += '<button type="button" class="skin" data-skin="' + k + '" aria-pressed="' + (prefs.skin === k) + '"><span class="sw"><i style="background:' + SW[k][0] + '"></i><i style="background:' + SW[k][1] +
      ';flex:.5"></i><i style="background:' + SW[k][2] + ';flex:.5"></i></span><span class="nm">' + SKINS[k] + '</span></button>';
  });
  h += '</div><div class="st-h">Affichage</div><div class="toggle"><span id="anim-l">Oscilloscope animé</span><button type="button" class="sw-btn" role="switch" aria-labelledby="anim-l" aria-checked="' +
    prefs.anim + '" data-anim="1"></button></div><p class="st-note">Tes choix sont gardés le temps de ta visite.</p>';
  return h;
}

/* ---------- MoodMix ---------- */

export function screenMix(): string {
  return '<div class="mx-wrap">' + mxHtml(mxs, { items, RS, saveLabel: 'Garder ce mix', recent: mxs.step === 'event' ? mxRecent() : null }) + '</div>';
}

/* ---------- Ma sélection ---------- */

function moodRows(list: number[]): string {
  return list.map((i) => '<button type="button" class="mrow" data-open="' + i + '"><canvas data-cover="' + i + '"></canvas><span><b>' + code(i) + ' · ' +
    esc(items[i].name) + '</b><span>' + ROW_NAMES[Math.floor(i / RS)] + '</span></span></button>').join('');
}

function trackList(keys: string[]): string {
  const rows = keys.map(parseKey).filter((r) => r).map((r) => trackRow(r!.t, code(r!.i), r!.t.artist + ' · ' + items[r!.i].name));
  return '<ol class="tl">' + rows.join('') + '</ol>';
}

export function screenLibrary(): string {
  let h = '<div class="navbar"><button type="button" class="nav-back" data-back>' + BACK_ICON + 'Moods</button><span class="nav-title">Ma sélection</span></div>';
  h += '<h2 class="pname">Ma sélection</h2><p class="pdesc">Gardé le temps de ta visite, sans compte.</p>';
  h += '<div class="res-h">Moods favoris</div>' + (prefs.favMoods.length ? moodRows(prefs.favMoods)
    : '<p class="empty">Touche le cœur sur la page d’un mood pour le retrouver ici.</p>');
  h += '<div class="res-h">Titres favoris</div>' + (prefs.favTracks.length ? trackList(prefs.favTracks)
    : '<p class="empty">Touche le cœur à côté d’un titre.</p>');
  h += '<div class="res-h lib-h">Écoutés récemment' + (prefs.played.length ? '<button type="button" class="mx-link" data-clear-played>Effacer</button>' : '') + '</div>' +
    (prefs.played.length ? trackList(prefs.played) : '<p class="empty">Les titres que tu lances apparaîtront ici.</p>');
  return h;
}
