import { items, reduceMotion, ROW_NAMES, ROW_SKINS, RS } from '../core/constants';
import { tx } from '../core/i18n';
import { hj } from '../core/histoires';
import { refOf } from '../core/library';
import { isNative, tap } from '../core/native';
import { current, now, playsHere } from '../core/player';
import { listenAttrs, onName, playlistOn } from '../core/platform';
import { prefs, savePrefs, st } from '../core/state';
import type { Track } from '../core/types';
import { esc } from '../core/utils';
import { annivCourt } from './anniversaires';
import { drawCover } from './covers';
import { pochette } from './disque';
import { histoireCourte } from './histoire';
import { quizCourt } from './quiz';

// Accueil du téléphone : les univers sont rangés comme des disques dans un bac. De haut en bas, on passe d'un univers
// à l'autre ; de gauche à droite, d'un mood à l'autre. Ce sont deux vrais défilements du navigateur, aimantés.

/** Sur ordinateur, l'accueil garde la grille et la colonne des univers (ordinateur.css). */
const LARGE = matchMedia('(min-width:960px)');
export const avecBac = (): boolean => st.tab === 'moods' && !LARGE.matches;
export const petitEcran = (): boolean => !LARGE.matches;
export const onLargeur = (f: () => void): void => LARGE.addEventListener('change', f);

/** Hauteur d'un onglet rangé ; course du doigt pour passer un univers. */
const ONGLET = 46, PAS = 140;

const svg = (d: string): string => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
const PLAY = svg('M7 4l13 8-13 8z'), PAUSE = svg('M6 4h4.5v16H6zM13.5 4H18v16h-4.5z'), PREV = svg('M5 5h2.5v14H5zM20 5v14L9 12z'), NEXT = svg('M16.5 5H19v14h-2.5zM4 5l11 7-11 7z');

/* ---------- Ce qui est mis en avant ---------- */

const univers = (i: number): number => Math.floor(i / RS);

/** Première ouverture : un univers selon l'heure. */
export const universDuMoment = (h = new Date().getHours()): number => (h < 10 ? 0 : h < 17 ? 3 : h < 21 ? 1 : 9);

/** Mood de l'univers dont l'énergie va le mieux avec l'heure. */
function moodDuMoment(r: number, h = new Date().getHours()): number {
  const e = h < 5 ? 1 : h < 10 ? 2 : h < 20 ? 3 : 4;
  let mieux = r * RS;
  for (let i = r * RS; i < r * RS + RS; i++) if (Math.abs(items[i].energy - e) < Math.abs(items[mieux].energy - e)) mieux = i;
  return mieux;
}

/** Mood au centre de la rangée de chaque univers. */
const vedette = (r: number): number => { const i = prefs.bac[r]; return univers(i) === r ? i : moodDuMoment(r); };

/** Mood et titre en cours dans le lecteur de l'app. */
const enCours = (): { i: number; n: number } | null => { const t = current(); return t && refOf(t); };

/** Titre que lance « Écouter » : celui où on s'était arrêté, sinon le premier. Avec Apple Music, un titre qui se joue sur place. */
function depart(i: number): Track {
  const l = items[i].tracks, r = prefs.reprise;
  return (r?.i === i && l[r.n]) || l.find(playsHere) || l[0];
}

/** Lien qui lance un mood dans l'ordre (data-suite, voir app.ts) : la playlist de la plateforme si elle existe, sinon le titre. */
function ecoute(i: number, t: Track, classe: string, dedans: string, nom: string): string {
  const p = prefs.platform, liste = p && !playsHere(t) ? playlistOn(p, items[i]) : '';
  const a = listenAttrs(t);
  return '<a class="' + classe + '" data-suite="' + i + '" ' + (liste ? a.replace(/^href="[^"]*"/, 'href="' + esc(liste) + '"') : a) + ' aria-label="' + esc(nom) + onName() + '">' + dedans + '</a>';
}

/* ---------- Écran LCD de l'accueil ---------- */

export interface EcranBac { etat: string; titre: string; mood: number }

/** Ce que dit l'écran LCD : le titre en cours, ou celui à reprendre. Rien à la première ouverture. */
export function ecranBac(): EcranBac | null {
  if (now) {
    const etat = now.note || (now.loading ? tx('Chargement…') : now.extrait ? tx('Extrait') : now.playing ? tx('Ça joue') : tx('En pause'));
    return { etat, titre: now.title + ' · ' + now.artist, mood: enCours()?.i ?? st.sel };
  }
  const r = prefs.reprise, t = r && items[r.i]?.tracks[r.n];
  if (!r || !t || !prefs.platform) return null;
  const liste = !playsHere(t) && !!playlistOn(prefs.platform, items[r.i]);
  return { etat: tx('Reprendre'), titre: liste ? items[r.i].name : t.title + ' · ' + t.artist, mood: r.i };
}

/** Boutons posés sur l'écran LCD : tout l'écran ouvre le lecteur ou le mood, le carré lance ou met en pause. */
export function boutonsLcd(): string {
  const e = ecranBac(), r = prefs.reprise;
  if (!e) return '';
  if (now) {
    return '<button type="button" class="lcd-o" data-pl="sheet" aria-haspopup="dialog" aria-label="' + tx('{0}, ouvrir le lecteur', esc(now.title)) + '"></button>' +
      '<button type="button" class="lcd-p" data-pl="toggle" aria-label="' + (now.playing ? tx('Pause') : tx('Lecture')) + '">' + (now.playing ? PAUSE : PLAY) + '</button>';
  }
  return '<button type="button" class="lcd-o" data-open="' + e.mood + '" aria-label="' + tx('Voir le mood {0}', esc(items[e.mood].name)) + '"></button>' +
    ecoute(e.mood, items[r!.i].tracks[r!.n], 'lcd-p', PLAY, tx('Reprendre {0}', e.titre));
}

/* ---------- Rendu ---------- */

/** Histoire, anniversaire et quiz du jour, selon les réglages. */
function jour(): string {
  const l = (hj.show ? histoireCourte() : '') + (hj.annivShow ? annivCourt() : '') + (hj.quizShow ? quizCourt() : '');
  return l && '<section class="jour" aria-label="' + tx('Aujourd’hui') + '">' + l + '</section>';
}

export function screenBac(): string {
  return jour() + '<div class="bac" role="group" aria-label="' + tx('Univers') + '"><div class="pile">' + ROW_NAMES.map((nom, r) =>
    '<section class="fiche" data-s="' + ROW_SKINS[r] + '"><button type="button" class="onglet" data-va="' + r + '"><i aria-hidden="true">' + (r + 1) + '</i><span class="nom">' + esc(nom) + '</span>' + pochette(r * RS) + '</button><div class="corps"></div></section>').join('') +
    '</div><div class="crans" style="height:' + (ROW_NAMES.length - 1) * PAS + 'px">' + ROW_NAMES.map((_, r) => '<i style="top:' + r * PAS + 'px"></i>').join('') + '</div></div>';
}

let bac: HTMLElement | null = null, fiches: HTMLElement[] = [], haut = 390, oeil: ResizeObserver | null = null;
let sauve = 0, image = 0, doigt = false;

/**
 * Places tenues, en pixels : un défileur remis en place y reste une seconde, ou jusqu'au prochain geste. Sans cela, Safari peut ramener
 * un défileur aimanté tout neuf à son premier cran, et l'accueil rouvrait sur le premier univers.
 */
const tenus = new Map<HTMLElement, { x: number; y: number; fin: number }>();
function tiens(el: HTMLElement, x: number, y: number): void {
  tenus.set(el, { x, y, fin: performance.now() + 1000 });
  el.scrollTo({ left: x, top: y, behavior: 'instant' });
}
/** Vrai si le défileur est tenu : ce défilement ne vient pas de la personne. S'il a bougé, on le remet. */
function tenu(el: HTMLElement): boolean {
  const t = tenus.get(el);
  if (!t) return false;
  if (performance.now() > t.fin) { tenus.delete(el); return false; } // VoiceOver fait défiler sans toucher l'écran
  if (Math.abs(el.scrollLeft - t.x) + Math.abs(el.scrollTop - t.y) > 2) el.scrollTo({ left: t.x, top: t.y, behavior: 'instant' });
  return true;
}
/** Un geste sur le bac : ce qui est sous le doigt redevient libre. */
function lache(e: Event): void {
  if (bac) tenus.delete(bac);
  const rg = (e.target as Element).closest?.<HTMLElement>('.rang');
  if (rg) tenus.delete(rg);
}

const corps = (r: number): HTMLElement => fiches[r].lastElementChild as HTMLElement;
const rangee = (r: number): HTMLElement | null => corps(r).querySelector('.rang');
const cran = (rg: HTMLElement): number => (rg.children[1] as HTMLElement).offsetLeft - (rg.children[0] as HTMLElement).offsetLeft || 1;
const glisse = (doux: boolean): ScrollBehavior => (doux && !reduceMotion() ? 'smooth' : 'instant');

function garde(): void {
  clearTimeout(sauve);
  sauve = window.setTimeout(() => { prefs.last = { tab: 'moods', row: st.row, sel: st.sel }; savePrefs(); }, 300);
}

/** Nom, phrase et boutons du mood au centre. */
function infos(r: number): void {
  const el = corps(r).querySelector<HTMLElement>('.infos');
  if (!el) return;
  const i = vedette(r), m = items[i], ici = enCours()?.i === i;
  const focus = el.contains(document.activeElement) ? document.activeElement?.getAttribute('data-pl') : null;
  el.innerHTML = '<div class="titre"><h2>' + esc(m.name) + '</h2><span>' + (i % RS + 1) + '/' + RS + '</span></div><p>' + esc(m.desc) + '</p>' + (ici && now
    ? '<div class="r3"><button type="button" class="btn" data-pl="previous" aria-label="' + tx('Titre précédent') + '">' + PREV + '</button><button type="button" class="btn play" data-pl="toggle" aria-label="' + (now.playing ? tx('Pause') : tx('Lecture')) + '">' + (now.playing ? PAUSE : PLAY) + '</button><button type="button" class="btn" data-pl="next" aria-label="' + tx('Titre suivant') + '">' + NEXT + '</button></div>'
    : '<div class="r2">' + ecoute(i, depart(i), 'btn play', PLAY + tx('Écouter'), tx('Écouter {0}', m.name)) + '<button type="button" class="btn" data-open="' + i + '">' + tx('{0} titres', m.tracks.length) + '</button></div>');
  if (focus) el.querySelector<HTMLElement>('[data-pl="' + focus + '"]')?.focus();
}

/** Les 10 pochettes d'un univers ne sont dessinées qu'à son approche, puis oubliées : 100 d'un coup pèsent trop lourd pour un iPhone. */
function peuple(r: number): void {
  const el = corps(r), l = Math.round(Math.max(96, haut - 198) / 0.7);
  if (!el.firstChild) {
    el.innerHTML = '<div class="rang" data-r="' + r + '" role="group" aria-label="' + tx('Moods de {0}', esc(ROW_NAMES[r])) + '">' + Array.from({ length: RS }, (_, k) => r * RS + k).map((i) =>
      '<button type="button" class="pd" data-pochette="' + i + '" aria-label="' + esc(items[i].name) + '">' + pochette(i) + '</button>').join('') + '</div><div class="infos"></div>';
    el.style.setProperty('--l', l + 'px');
    el.querySelectorAll<HTMLCanvasElement>('canvas').forEach((c) => drawCover(c, items[+(c.dataset.cover ?? 0)]));
    infos(r);
    centre(vedette(r), false);
    tourne();
  }
}

/** Amène un mood au centre de sa rangée. */
function centre(i: number, doux: boolean): void {
  const rg = rangee(univers(i));
  if (!rg) return;
  const x = (i % RS) * cran(rg);
  if (!doux) { tiens(rg, x, 0); return; }
  tenus.delete(rg);
  rg.scrollTo({ left: x, behavior: glisse(true) });
}

/** Le disque du mood en cours sort de sa pochette et tourne ; les autres restent rangés. */
function tourne(): void {
  const i = now?.playing ? enCours()?.i : -1;
  bac?.querySelectorAll<HTMLElement>('[data-pochette]').forEach((b) => b.classList.toggle('joue', +(b.dataset.pochette ?? -1) === i));
}

/** Place chaque fiche selon le défilement : celle du milieu s'ouvre, les autres se rangent. */
function place(): void {
  if (!bac) return;
  const y0 = tenu(bac) ? tenus.get(bac)!.y : bac.scrollTop, p = Math.max(0, Math.min(fiches.length - 1, y0 / PAS)), k = Math.round(p);
  const total = (fiches.length - 1) * ONGLET + haut;
  let y = -Math.max(0, Math.min(total - bac.clientHeight, (p - 1) * ONGLET));
  fiches.forEach((f, r) => {
    const loin = Math.abs(r - p);
    f.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    y += ONGLET + (haut - ONGLET) * Math.max(0, 1 - loin);
    f.classList.toggle('ouverte', r === k);
    f.firstElementChild!.setAttribute('aria-expanded', String(r === k));
    corps(r).inert = r !== k;
    corps(r).style.visibility = loin < 0.99 ? '' : 'hidden'; // rangé, il dépasserait derrière les coins arrondis de la fiche suivante
    if (loin < 1.6) peuple(r);
    else if (loin > 3 && corps(r).firstChild) { tenus.delete(rangee(r)!); corps(r).replaceChildren(); }
  });
  if (k === st.row) return;
  st.row = k;
  st.sel = vedette(k);
  if (doigt) tap();
  garde();
}

function va(r: number, doux = true): void {
  if (!bac) return;
  if (!doux) { tiens(bac, 0, r * PAS); return; }
  tenus.delete(bac);
  bac.scrollTo({ top: r * PAS, behavior: glisse(true) });
}

/** Taille des pochettes selon la place libre, puis tout est remis où c'était. */
function mesure(): void {
  if (!bac) return;
  const r = st.row;
  haut = Math.max(290, Math.min(innerWidth > 600 ? 520 : 390, bac.clientHeight - ONGLET * 2));
  bac.style.setProperty('--h', haut + 'px');
  tenus.clear();
  fiches.forEach((_, i) => corps(i).replaceChildren());
  va(r, false);
  place();
}

/** Branche le bac qui vient d'être dessiné. ouvre : touche sur le nom de l'univers déjà ouvert ; mood : sur la pochette du centre. */
export function poseBac(sc: HTMLElement, ouvre: (r: number) => void, mood: (i: number) => void): void {
  quitteBac();
  bac = sc.querySelector<HTMLElement>('.bac');
  if (!bac) return;
  const b = bac;
  fiches = [...b.querySelectorAll<HTMLElement>('.fiche')];
  // Retour d'une page, lien partagé, recherche : le mood vu en dernier est au centre. Le premier rang d'un univers, lui, n'est pas un choix.
  if (univers(st.sel) === st.row && st.sel % RS) prefs.bac[st.row] = st.sel;
  st.sel = vedette(st.row);
  garde();
  mesure();
  b.addEventListener('scroll', (e) => {
    const rg = e.target as HTMLElement;
    if (b !== bac) return;
    if (rg === b) { if (!image) image = requestAnimationFrame(() => { image = 0; if (b === bac) place(); }); return; }
    if (!rg.classList.contains('rang') || tenu(rg)) return;
    const r = +(rg.dataset.r ?? 0), i = r * RS + Math.max(0, Math.min(RS - 1, Math.round(rg.scrollLeft / cran(rg))));
    if (i === vedette(r)) return;
    prefs.bac[r] = i;
    if (r === st.row) st.sel = i;
    if (doigt) tap();
    infos(r);
    garde();
  }, { capture: true, passive: true });
  b.addEventListener('touchstart', (e) => { doigt = isNative(); lache(e); }, { passive: true });
  b.addEventListener('pointerdown', lache, { passive: true });
  b.addEventListener('wheel', lache, { passive: true });
  b.addEventListener('click', (e) => {
    const t = e.target as Element, v = t.closest<HTMLElement>('[data-va]'), p = t.closest<HTMLElement>('[data-pochette]');
    doigt = false; // le toucher a déjà son retour haptique
    if (v) { const r = +(v.dataset.va ?? 0); if (r === st.row) ouvre(r); else va(r); }
    else if (p) { const i = +(p.dataset.pochette ?? 0); if (i === vedette(univers(i))) mood(i); else centre(i, true); }
  });
  b.addEventListener('keydown', (e) => {
    const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    if (dy) va(Math.max(0, Math.min(fiches.length - 1, st.row + dy)));
    else centre(st.row * RS + Math.max(0, Math.min(RS - 1, (vedette(st.row) % RS) + dx)), true);
  });
  let h = b.clientHeight, w = b.clientWidth;
  oeil = new ResizeObserver(() => { if (b === bac && b.clientHeight && (b.clientHeight !== h || b.clientWidth !== w)) { h = b.clientHeight; w = b.clientWidth; mesure(); } });
  oeil.observe(b);
}

/** L'accueil laisse la place à un autre écran : un défilement encore en cours ne doit plus rien changer. */
export function quitteBac(): void {
  oeil?.disconnect();
  cancelAnimationFrame(image);
  image = 0;
  tenus.clear();
  bac = null;
}

/** La lecture a changé : boutons et disques suivent, sans redessiner le bac. */
export function suitLecture(): void {
  if (!bac?.isConnected) return;
  fiches.forEach((_, r) => infos(r));
  tourne();
}
