import { vinyleIcone } from './collection';
import { pochette } from './disque';
import { compte, quizCard } from './quiz';
import { isNative, STORE_URL } from '../core/native';
import { ecouteIci } from './lecteur-web';
import { playsHere } from '../core/player';
import { APPLE_WEB, compteApple } from '../core/apple-web';
import { pageUrl } from '../core/pages';
import { LANGS, lang, nombre, tx, type Lang } from '../core/i18n';
import type { Mood, Track } from '../core/types';
import { ENERGY, items, moodWords, ROW_NAMES, ROW_SKINS, RS, SKINS, SW, type Skin } from '../core/constants';
import { prefs, st } from '../core/state';
import { esc, meter, totalTracks, trackCount } from '../core/utils';
import { listenAttrs, onName, PLATFORMS, playlistOn } from '../core/platform';
import type { Platform } from '../core/types';
import { mxHtml, mxs, mxSaved } from '../moodmix/ui';
import { LIMITS, netUrl, NETS, profile, type Net, type TextField } from '../core/profile';
import { GOUTS } from '../data/styles';
import { heures, hj } from '../core/histoires';
import { histoireCard } from './histoire';
import { annivCard } from './anniversaires';
import { SHARE_ICON } from './sheet';
import { accountEmail, signedIn } from '../core/account';
import { favLabel, favMoods, favTrackBtn, favTracks, HEART_ICON, isFavMood, played } from '../core/library';

const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
const SHUFFLE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6c1.1 1.7 2.3 2.7 4.3 2.7H21M3 17h3.5c1.3 0 2.2-.4 3-1.2M14.2 8.2c.8-.8 1.7-1.2 3-1.2H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';

/** Ligne de titre : repère, titre, sous-titre, cœur, lecture. */
function trackRow(t: Track, lead: string, sub: string): string {
  return '<li>' + (lead ? '<span class="n">' + lead + '</span>' : '') + '<span class="x"><b>' + esc(t.title) + '</b><span>' + esc(sub) + '</span></span>' + favTrackBtn(t) +
    '<a ' + listenAttrs(t) + ' aria-label="' + tx('Écouter {0}', esc(t.title)) + onName() + '">' + PLAY_ICON + '</a></li>';
}

const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const MIX_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 17V7l8 5 8-5v10"/></svg>';
const USER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

const BACK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 5l-7 7 7 7"/></svg>';

/* ---------- Moods ---------- */

/** Raccourci compact en bas de l'accueil. */
export function homeLink(tab: string, icon: string, title: string, sub: string, cls = ''): string {
  return '<button type="button" class="lib-link' + (cls && ' ' + cls) + '" data-tab="' + tab + '">' + icon + '<span><b>' + title + '</b><span>' + sub + '</span></span><i aria-hidden="true">›</i></button>';
}

/** Barre de retour des écrans ouverts depuis un autre. */
export const navbar = (titre: string): string =>
  '<div class="navbar"><button type="button" class="nav-back" data-back>' + BACK_ICON + esc(backLabel()) + '</button><span class="nav-title">' + titre + '</span></div>';

const collectionLink = (): string => homeLink('collection', vinyleIcone(), tx('Ma collection'), compte());

/** Colonne des univers, sur ordinateur. */
export const univers = (): string => ROW_NAMES.map((n, r) => '<button type="button" data-row="' + r + '" aria-pressed="' + (st.row === r) + '"><i aria-hidden="true">' +
  SW[ROW_SKINS[r]].map((c) => '<b style="background:' + c + '"></b>').join('') + '</i>' + n + '</button>').join('');

/** Les 10 moods de l'univers affiché. */
function grille(): string {
  let h = '<h2 class="rowtitle">' + ROW_NAMES[st.row] + '</h2><div class="grid" id="grid">';
  for (let i = st.row * RS; i < Math.min(items.length, st.row * RS + RS); i++) {
    const m = items[i], n = trackCount(m);
    h += '<button type="button" class="card" data-open="' + i + '"><div class="cv"><canvas data-cover="' + i + '"></canvas></div><div class="t"><b>' + esc(m.name) + '</b><span>' + meter(m.energy) +
      (n ? (m.bpm ? esc(m.bpm) + ' bpm' : tx('{0} titres', n)) : tx('à venir')) + '</span></div></button>';
  }
  return h + '</div>';
}

/** Un univers, ouvert depuis le bac de l'accueil. */
export const screenUnivers = (): string => navbar(tx('Univers')) + grille();

export function screenMoods(): string {
  // Les deux cartes du jour partagent une rangée ; seule, chacune prend toute la largeur.
  const anniv = hj.annivShow ? annivCard() : '', duo = hj.show && !!anniv;
  let h = (duo ? '<div class="hj-duo">' : '') + (hj.show ? histoireCard(duo) : '') + anniv + (duo ? '</div>' : '') + (hj.quizShow ? quizCard() : '') + '<div class="rows" role="group" aria-label="' + tx('Univers') + '">';
  for (let r = 0; r < ROW_NAMES.length; r++) {
    h += '<button type="button" class="rowtab" data-row="' + r + '" aria-pressed="' + (st.row === r) + '">' + ROW_NAMES[r] + '</button>';
  }
  h += '</div>' + grille();
  h += '<div class="home-more">' + homeLink('mix', MIX_ICON, tx('Créer un MoodMix'), tx('100 titres pour ton évènement, en 3 questions'));
  h += homeLink('library', HEART_ICON, tx('Ma sélection'), tx('Tes favoris, tes mixes et tes écoutes')) + collectionLink();
  return h + '</div>';
}

/* ---------- Playlist ---------- */

export function backLabel(): string {
  const p = st.hist[st.hist.length - 1];
  if (!p) return st.tab === 'rewards' ? tx('Ma collection') : 'Moods';
  return p.tab === 'moods' ? 'Moods' : p.tab === 'univers' ? ROW_NAMES[p.row] : p.tab === 'search' ? tx('Recherche') : p.tab === 'surprise' ? tx('Surprise')
    : p.tab === 'mix' ? 'MoodMix' : p.tab === 'library' ? tx('Ma sélection') : p.tab === 'collection' ? tx('Ma collection') : p.tab === 'profile' ? tx('Profil') : p.tab === 'playlist' ? items[p.sel].name : tx('Retour');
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
    return '<li class="empty">' + (trackCount(items[st.sel]) ? tx('Aucun titre ne correspond.') : tx('Playlist à venir : les morceaux de ce mood restent à choisir.')) + '</li>';
  }
  return list.map((o) => trackRow(o.t, String(o.n + 1), o.t.artist)).join('');
}

export function favMoodBtn(i: number): string {
  const on = isFavMood(i);
  return '<button type="button" class="btn icon fav-m" data-fav="m:' + items[i].id + '" data-fav-name="' + esc(items[i].name) + '" aria-pressed="' + on + '" aria-label="' +
    esc(favLabel(on, items[i].name)) + '">' + HEART_ICON + '</button>';
}

/** Bouton Playlist, seulement si la playlist existe sur la plateforme choisie (ou sur une, si aucune n'est choisie). */
function playlistBtn(m: Mood): string {
  const p = prefs.platform;
  if (!p) return m.sp || m.url ? '<a class="btn play" href="#" data-playlist="' + st.sel + '">' + PLAY_ICON + 'Playlist</a>' : '';
  const href = playlistOn(p, m);
  return href ? '<a class="btn play" href="' + esc(href) + '" target="_blank" rel="noopener">' + PLAY_ICON + 'Playlist</a>' : '';
}

/** Lecteur dans la page (navigateur seulement), chargé au clic : Apple Music ou Spotify selon la plateforme choisie. */
const iciBtn = (m: Mood): string => (!isNative() && m.tracks.some(playsHere)
  ? '<div class="ici"><button type="button" class="btn" data-ici="' + st.sel + '">' + PLAY_ICON + tx('Écouter ici') + '</button><p>' + tx('Lecteur Apple Music. Il se charge seulement si tu cliques.') + '</p></div>' : ecouteIci(m)
  ? '<div class="ici"><button type="button" class="btn" data-ici="' + st.sel + '">' + PLAY_ICON + tx('Écouter ici') + '</button><p>' + tx('Lecteur Spotify, avec ses cookies. Il se charge seulement si tu cliques.') + '</p></div>' : '');

export function screenPlaylist(): string {
  const m = items[st.sel];
  const rnd = m.tracks && m.tracks.length ? m.tracks[Math.floor(Math.random() * m.tracks.length)] : null;
  const pl = playlistBtn(m), open = st.tqOpen || !!st.tq;
  return '<div class="navbar"><button type="button" class="nav-back" data-back>' + BACK_ICON + esc(backLabel()) + '</button><span class="nav-title">' + esc(ROW_NAMES[Math.floor(st.sel / RS)]) + '</span></div>' +
    '<div class="pl-tete">' + pochette(st.sel) +
    '<h2 class="pname">' + esc(m.name) + '</h2><p class="pdesc">' + esc(m.desc) + '</p>' +
    '<div class="pmeta">' + meter(m.energy) + ENERGY[m.energy] + (m.bpm ? ' · ' + esc(m.bpm) + ' bpm' : '') + '</div>' +
    '<div class="pact">' + pl +
    (rnd ? '<a class="btn' + (pl ? '' : ' play') + '" ' + listenAttrs(rnd) + '>' + SHUFFLE_ICON + (pl ? tx('Au hasard') : tx('Titre au hasard')) + '</a>' : '') +
    favMoodBtn(st.sel) +
    '<button type="button" class="btn icon" data-share="m:' + st.sel + '" aria-label="' + tx('Partager ce mood') + '">' + SHARE_ICON + '</button>' +
    '<button type="button" class="btn icon" data-filter aria-label="' + tx('Filtrer les titres') + '" aria-expanded="' + open + '" aria-controls="tq-wrap">' + SEARCH_ICON + '</button>' +
    '</div>' + iciBtn(m) + '</div>' +
    '<div class="tq-wrap' + (open ? ' open' : '') + '" id="tq-wrap"><input class="field" id="tq" type="search" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="' + tx('Filtrer : titre ou artiste') + '" value="' + esc(st.tq) + '" aria-label="' + tx('Filtrer la playlist') + '"></div>' +
    '<ol class="tl" id="tl">' + tracksHtml(filteredTracks()) + '</ol>';
}

/* ---------- Recherche ---------- */

export function screenSearch(): string {
  return '<input class="field" id="sq" type="search" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="' + tx('Mood, artiste ou titre') + '" value="' + esc(st.q) + '" aria-label="' + tx('Rechercher') + '"><div id="sres">' + searchHtml() + '</div>';
}

export function searchHtml(): string {
  const q = st.q.trim().toLowerCase();
  if (q.length < 2) return '<p class="empty">' + tx('Tape au moins deux lettres : un mood, un artiste ou un titre.') + '</p>';
  const ms: number[] = [], ts: { t: Track; i: number }[] = [];
  items.forEach((m, i) => {
    if (moodWords(i).indexOf(q) >= 0) ms.push(i);
    (m.tracks || []).forEach((t) => { if (ts.length < 40 && (t.title + ' ' + t.artist).toLowerCase().indexOf(q) >= 0) ts.push({ t, i }); });
  });
  let h = '';
  if (ms.length) {
    h += '<div class="res-h">Moods</div>' + ms.map((i) => '<button type="button" class="mrow" data-open="' + i + '"><canvas data-cover="' + i + '"></canvas><span><b>' +
      esc(items[i].name) + '</b><span>' + ROW_NAMES[Math.floor(i / RS)] + '</span></span></button>').join('');
  }
  if (ts.length) {
    h += '<div class="res-h">' + tx('Titres') + '</div><ol class="tl">' + ts.map((o) => trackRow(o.t, '', o.t.artist + ' · ' + items[o.i].name)).join('') + '</ol>';
  }
  return h || '<p class="empty">' + tx('Rien trouvé pour « {0} ».', esc(st.q)) + '</p>';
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
  return '<div class="sp"><div class="sp-card">' + pochette(sp.i) +
    '<div class="sp-body"><div class="sp-from">' + tx('Tiré du mood {0}', esc(m.name)) + '</div><div class="sp-title">' + esc(t.title) + '</div><div class="sp-artist">' + esc(t.artist) + '</div>' + favTrackBtn(t) + '</div></div>' +
    '<div class="sp-actions"><a class="btn play wide" ' + listenAttrs(t) + '>' + PLAY_ICON + tx('Écouter') + onName() + '</a>' +
    '<button type="button" class="btn" data-again="1">' + SHUFFLE_ICON + tx('Un autre') + '</button><button type="button" class="btn" data-open="' + sp.i + '">' + tx('Voir le mood') + '</button></div>' +
    '<p class="sp-hint">' + tx('Un morceau tiré au hasard parmi les {0}.', nombre(totalTracks(items))) + '</p></div>';
}

/* ---------- Profil ---------- */

const accountLink = (): string => '<button type="button" class="lib-link" data-acc="in">' + USER_ICON + '<span><b>' + tx('Se connecter par e-mail') + '</b><span>' + tx('Pour retrouver tes favoris partout') + '</span></span><i aria-hidden="true">›</i></button>';

function accountBlock(): string {
  const h = '<div class="st-h">' + tx('Compte') + '</div>';
  if (!signedIn()) return h + accountLink();
  return h + '<p class="ac-mail">' + USER_ICON + '<span>' + esc(accountEmail()) + '</span></p><div class="pf-seg ac-seg"><button type="button" class="btn" data-acc="out">' + tx('Se déconnecter') + '</button></div>' +
    '<p class="st-note ac-links"><button type="button" class="mx-link" data-acc="export">' + tx('Exporter mes données') + '</button> · <button type="button" class="mx-link" data-acc="delete">' + tx('Supprimer mon compte') + '</button></p><p class="ac-err" id="ac-note" role="status"></p>';
}

const PHONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
const GEAR_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';

/** E-mail prérempli à l'équipe : la personne le relit et l'envoie elle-même. */
export function wishMail(): string {
  const names = profile.tastes;
  const body = profile.wish.trim() + (names.length ? '\n\n' + tx('Mes styles : {0}', names.map((s) => tx(s)).join(', ')) : '') + (profile.artists.trim() ? '\n' + tx('Mes artistes : {0}', profile.artists.trim()) : '');
  return 'mailto:contact@moodboxapp.com?subject=' + encodeURIComponent(tx('Une idée pour Mood Box')) + '&body=' + encodeURIComponent(body);
}

const field = (f: TextField, label: string, ph: string, attrs = ''): string =>
  '<label class="st-h" for="pr-' + f + '">' + label + '</label><input class="field" id="pr-' + f + '" data-pr="' + f + '" maxlength="' + LIMITS[f] + '" placeholder="' + ph + '" value="' + esc(profile[f]) + '" ' + attrs + '>';

export function screenProfile(): string {
  let h = '<h2 class="pname st-title">' + tx('Profil') + '</h2>' + accountBlock() +
    homeLink('library', HEART_ICON, tx('Ma sélection'), tx('Tes favoris, tes mixes et tes écoutes')) + collectionLink() +
    homeLink('style', GEAR_ICON, tx('Settings'), tx('Langue, musique, histoires, interface')) +
    (isNative() ? '' : '<a class="lib-link" href="' + STORE_URL + '" target="_blank" rel="noopener">' + PHONE_ICON + '<span><b>' + tx('L’app iPhone') + '</b><span>' + tx('Gratuite sur l’App Store') + '</span></span><i aria-hidden="true">›</i></a>');
  h += '<div class="pr-sec"><h3>' + tx('Tes goûts') + '</h3>' + field('name', tx('Pseudo'), tx('Comme tu veux'), 'autocomplete="nickname"') +
    '<div class="st-h">' + tx('Tes styles de musique') + '</div>' + GOUTS.map(([famille, l], n) => '<div class="mx-cat" id="pr-t' + n + '">' + esc(tx(famille)) + '</div><div class="tastes" role="group" aria-labelledby="pr-t' + n + '">' +
      l.map(([s]) => '<button type="button" class="rowtab" data-taste="' + esc(s) + '" aria-pressed="' + profile.tastes.includes(s) + '">' + esc(tx(s)) + '</button>').join('') + '</div>').join('') +
    field('artists', tx('Tes artistes du moment'), 'Sade, Daft Punk…') + '</div>';
  h += '<div class="pr-sec"><h3>' + tx('Tes réseaux') + '</h3><p class="st-note st-lead">' + tx('De simples liens. Mood Box ne se connecte pas à ces comptes.') + '</p>' + (Object.keys(NETS) as Net[]).map((n) => {
    const url = netUrl(n);
    return '<div class="net"><label for="pr-' + n + '">' + NETS[n].name + '</label><input class="field" id="pr-' + n + '" data-pr="' + n + '" maxlength="' + LIMITS[n] + '" placeholder="' + tx('@pseudo') + '" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" aria-invalid="' + (!!profile[n].trim() && !url) + '" value="' + esc(profile[n]) + '">' +
      '<a class="mx-link" data-net="' + n + '" target="_blank" rel="noopener" href="' + esc(url || '#') + '" aria-label="' + tx('Voir sur {0}', NETS[n].name) + '"' + (url ? '' : ' hidden') + '>' + tx('Voir') + '</a></div>';
  }).join('') + '</div>';
  const w = profile.wish.trim();
  h += '<div class="pr-sec"><h3>' + tx('Tes attentes, tes idées') + '</h3><p class="st-note st-lead">' + tx('Ce qui te manque, ce que tu changerais : on lit tout.') + '</p>' +
    '<textarea class="field" data-pr="wish" rows="4" maxlength="' + LIMITS.wish + '" aria-label="' + tx('Ton idée') + '" placeholder="' + tx('J’aimerais que Mood Box…') + '">' + esc(profile.wish) + '</textarea>' +
    '<a class="btn play pr-send' + (w ? '' : ' off') + '" data-wish href="' + esc(wishMail()) + '" aria-disabled="' + !w + '">' + tx('Envoyer par e-mail') + '</a>' +
    '<p class="st-note">' + tx('Ton message s’ouvre dans ton appli e-mail, avec tes goûts. Tu le relis et tu l’envoies.') + '</p></div>';
  return h + '<p class="st-note">' + tx('Ton profil reste sur cet appareil. Il n’est pas envoyé à Mood Box et disparaît si tu te déconnectes.') + '</p>';
}

const heure = (m: number): string => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const toggle = (id: string, label: string, on: boolean): string =>
  '<div class="toggle"><span id="hj-' + id + '-l">' + label + '</span><button type="button" class="sw-btn" role="switch" aria-labelledby="hj-' + id + '-l" aria-checked="' + on + '" data-hj-set="' + id + '"></button></div>';

/** Réglages des histoires : accueil, notifications (app seulement), nombre par jour, heures. */
function histoiresBlock(): string {
  const n = hj.n, hs = heures();
  let h = '<div class="st-h">' + tx('L’histoire du jour') + '</div><div class="hj-set">' + toggle('show', tx('Afficher sur l’accueil'), hj.show) + (isNative() ? toggle('notif', tx('Recevoir une notification'), hj.notif) : '') + '</div>' +
    '<p class="st-note st-lead" id="hj-note" role="status"></p>';
  if (hj.show || hj.notif) {
    h += '<div class="hj-lab" id="hj-n">' + tx('Histoires par jour') + '</div><div class="pf-seg" role="group" aria-labelledby="hj-n">' + [1, 2, 3].map((i) => '<button type="button" class="btn" data-hj-n="' + i + '" aria-pressed="' + (n === i) + '">' + i + '</button>').join('') + '</div>' +
      hj.at.slice(0, n).map((m, i) => '<div class="hj-time"><label for="hj-at-' + i + '">' + (n === 1 ? tx('Nouvelle histoire à') : [tx('1re histoire à'), tx('2e histoire à'), tx('3e histoire à')][i]) + '</label><input class="field" type="time" id="hj-at-' + i + '" data-hj-at="' + i + '" value="' + heure(m) + '"></div>').join('') +
      (hs.length < n ? '<p class="st-note st-lead">' + tx('Deux histoires à la même heure n’en font qu’une.') + '</p>' : '') +
      '<p class="st-note st-lead">' + tx('Tes styles de musique passent en premier. Tu les choisis dans ton Profil.') + '</p>';
  }
  return h;
}

/** Anniversaires : carte de l'accueil, et notification dans l'app seulement. */
function annivBlock(): string {
  return '<div class="st-h">' + tx('Anniversaires d’artistes') + '</div><div class="hj-set">' + toggle('annivShow', tx('Afficher sur l’accueil'), hj.annivShow) + (isNative() ? toggle('anniv', tx('Me prévenir le jour J'), hj.anniv) : '') + '</div><p class="st-note st-lead" id="anniv-note" role="status"></p>' +
    (!isNative() ? '' : (hj.anniv ? '<div class="hj-time"><label for="hj-at-anniv">' + tx('Heure de la notification') + '</label><input class="field" type="time" id="hj-at-anniv" data-hj-at="anniv" value="' + heure(hj.annivAt) + '"></div>' : '') +
    '<p class="st-note st-lead">' + (profile.tastes.length ? tx('Une notification par jour au plus, pour les artistes de tes styles préférés.') : tx('Choisis tes styles dans ton Profil. Sans choix, tu reçois les anniversaires de tous les styles.')) + '</p>');
}

/** Quiz : seulement la carte de l'accueil. */
const quizBlock = (): string => '<div class="st-h">' + tx('Le quiz du jour') + '</div><div class="hj-set">' + toggle('quizShow', tx('Afficher sur l’accueil'), hj.quizShow) + '</div>';

/** Drapeaux dessinés : Windows et certains Android n'ont pas les emojis. */
const DRAPEAUX: Record<Lang, string> = {
  fr: '<path fill="#fff" d="M0 0h24v16H0z"/><path fill="#23408f" d="M0 0h8v16H0z"/><path fill="#e1343f" d="M16 0h8v16h-8z"/>',
  en: '<path fill="#23356f" d="M0 0h24v16H0z"/><path stroke="#fff" stroke-width="3.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#d0283a" stroke-width="1.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#fff" stroke-width="5.4" d="M12 0v16M0 8h24"/><path stroke="#d0283a" stroke-width="3.2" d="M12 0v16M0 8h24"/>',
  es: '<path fill="#c8202f" d="M0 0h24v16H0z"/><path fill="#ffc72e" d="M0 4h24v8H0z"/>',
};

/** Langue de l'app : celle du téléphone tant qu'aucun drapeau n'a été touché. */
function languesBlock(): string {
  return '<div class="st-h" id="lg-t">' + tx('Langue') + '</div><div class="pf-seg lg" role="group" aria-labelledby="lg-t">' + (Object.keys(LANGS) as Lang[]).map((l) =>
    '<button type="button" class="btn" data-lang="' + l + '" lang="' + l + '" aria-pressed="' + (l === lang) + '"><svg viewBox="0 0 24 16" aria-hidden="true">' + DRAPEAUX[l] + '</svg>' + LANGS[l] + '</button>').join('') + '</div>';
}

export function screenStyle(): string {
  let h = '<div class="navbar"><button type="button" class="nav-back" data-back>' + BACK_ICON + tx('Profil') + '</button><span class="nav-title">' + tx('Settings') + '</span></div><h2 class="pname st-title">' + tx('Settings') + '</h2>' + languesBlock() + '<div class="st-h">' + tx('Écouter sur') + '</div><div class="pf-seg" role="group" aria-label="' + tx('Plateforme d’écoute') + '">' +
    (Object.keys(PLATFORMS) as Platform[]).map((p) => '<button type="button" class="btn" data-platform="' + p + '" aria-pressed="' + (prefs.platform === p) + '">' + PLATFORMS[p] + '</button>').join('') + '</div>';
  if (APPLE_WEB && prefs.platform === 'apple') h += '<button type="button" class="btn st-apple" data-apple-compte>' + (compteApple() ? tx('Déconnecter Apple Music') : tx('Connecter Apple Music')) + '</button>';
  h += histoiresBlock() + annivBlock() + quizBlock();
  h += '<div class="st-h">' + tx('Interface') + '</div><p class="st-note st-lead">' + tx('Par défaut, l’interface suit l’univers que tu explores.') + '</p><div class="skins" role="group" aria-label="' + tx('Interface') + '">';
  h += '<button type="button" class="skin" data-skin="auto" aria-pressed="' + (prefs.skin === 'auto') + '"><span class="sw"><i style="background:' + SW.veille[0] + '"></i><i style="background:' +
    SW.lounge[0] + '"></i><i style="background:' + SW.velours[2] + '"></i><i style="background:' + SW.club[2] + '"></i><i style="background:' + SW.overdrive[2] + '"></i></span><span class="nm">' + tx('Suit l’univers') + '</span></button>';
  (Object.keys(SKINS) as Skin[]).forEach((k) => {
    h += '<button type="button" class="skin" data-skin="' + k + '" aria-pressed="' + (prefs.skin === k) + '"><span class="sw"><i style="background:' + SW[k][0] + '"></i><i style="background:' + SW[k][1] +
      ';flex:.5"></i><i style="background:' + SW[k][2] + ';flex:.5"></i></span><span class="nm">' + SKINS[k] + '</span></button>';
  });
  h += '</div>';
  h += '<div class="st-h">' + tx('Affichage') + '</div><div class="toggle"><span id="anim-l">' + tx('Oscilloscope animé') + '</span><button type="button" class="sw-btn" role="switch" aria-labelledby="anim-l" aria-checked="' +
    prefs.anim + '" data-anim="1"></button></div><p class="st-note">' + (signedIn() ? tx('Tes réglages suivent ton compte.') : tx('Tes réglages sont gardés sur cet appareil.')) + '</p>' +
    '<p class="st-note st-links"><a href="' + pageUrl('aide') + '" target="_blank" rel="noopener">' + tx('Aide') + '</a> · <a href="' + pageUrl('confidentialite') + '" target="_blank" rel="noopener">' + tx('Confidentialité') + '</a></p>';
  return h;
}

/* ---------- MoodMix ---------- */

export function screenMix(): string {
  return '<div class="mx-wrap">' + mxHtml(mxs, { items, RS, saveLabel: tx('Garder'), recent: mxs.step === 'event' ? mxSaved().slice(0, 6) : null }) + '</div>';
}

/* ---------- Ma sélection ---------- */

function moodRows(list: number[]): string {
  return list.map((i) => '<button type="button" class="mrow" data-open="' + i + '"><canvas data-cover="' + i + '"></canvas><span><b>' +
    esc(items[i].name) + '</b><span>' + ROW_NAMES[Math.floor(i / RS)] + '</span></span></button>').join('');
}

function trackList(list: { i: number; t: Track }[]): string {
  return '<ol class="tl">' + list.map((r) => trackRow(r.t, '', r.t.artist + ' · ' + items[r.i].name)).join('') + '</ol>';
}

function mixRows(): string {
  return mxSaved().map((x) => '<div class="mix-row"><button type="button" class="mrow" data-mix="' + esc(x.ref) + '"><span class="mix-ic">' + MIX_ICON + '</span><span><b>' + esc(x.label) +
    '</b><span>MoodMix</span></span></button><button type="button" class="fav" data-mix-drop="' + esc(x.ref) + '" aria-label="' + tx('Supprimer le mix {0}', esc(x.label)) + '">' + CLOSE_ICON + '</button></div>').join('');
}

export function screenLibrary(): string {
  const fm = favMoods(), ft = favTracks(), pl = played(), mx = mixRows();
  let h = navbar(tx('Ma sélection'));
  h += '<h2 class="pname">' + tx('Ma sélection') + '</h2>' + (signedIn() ? '<p class="pdesc">' + tx('Enregistrée dans ton compte, sur tous tes appareils.') + '</p>'
    : '<p class="pdesc">' + tx('Gardée sur cet appareil seulement.') + '</p>' + accountLink());
  h += '<div class="res-h">' + tx('Moods favoris') + '</div>' + (fm.length ? moodRows(fm) : '<p class="empty">' + tx('Touche le cœur sur la page d’un mood pour le retrouver ici.') + '</p>');
  h += '<div class="res-h">' + tx('Titres favoris') + '</div>' + (ft.length ? trackList(ft) : '<p class="empty">' + tx('Touche le cœur à côté d’un titre.') + '</p>');
  h += '<div class="res-h">Mixes</div>' + (mx || '<p class="empty">' + tx('Garde un MoodMix pour le retrouver ici.') + '</p>');
  h += '<div class="res-h lib-h">' + tx('Écoutés récemment') + (pl.length ? '<button type="button" class="mx-link" data-clear-played>' + tx('Effacer') + '</button>' : '') + '</div>' +
    (pl.length ? trackList(pl) : '<p class="empty">' + tx('Les titres que tu lances apparaîtront ici.') + '</p>');
  return h;
}
