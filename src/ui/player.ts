import { current, jumpTo, now, progress, seek, upNext } from '../core/player';
import { favTrackBtn, refOf } from '../core/library';
import { esc } from '../core/utils';
import { tx } from '../core/i18n';
import { reduceMotion } from '../core/constants';
import { vinyleChoisi } from '../core/vinyles';
import { drawCovers } from './covers';
import { vinyle } from './disque';
import { dragSheet, EASE_OUT, leaveSheet } from './sheet';

const svg = (d: string): string => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
const PLAY = 'M7 4l13 8-13 8z', PAUSE = 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z';
const PREV = 'M5 5h2.5v14H5zM20 5v14L9 12z', NEXT = 'M16.5 5H19v14h-2.5zM4 5l11 7-11 7z';

const btn = (act: string, label: string, d: string): string =>
  '<button type="button" class="pl-btn" data-pl="' + act + '" aria-label="' + label + '">' + svg(d) + '</button>';

/** Lecteur réduit, au-dessus des onglets ; caché tant que rien n'est lancé. */
export function renderPlayer(): void {
  const el = document.getElementById('player');
  if (!el) return;
  if (!now) hideBar(el);
  else {
    if (el.hidden || leaving) showBar(el);
    const had = el.contains(document.activeElement) ? document.activeElement?.getAttribute('data-pl') : null;
    el.innerHTML = '<button type="button" class="pl-t" data-pl="sheet" aria-haspopup="dialog" aria-label="' + tx('{0}, ouvrir le lecteur', esc(now.title)) + '"><b>' + esc(now.title) + '</b><span role="status">' +
      esc(now.note || (now.loading ? tx('Chargement…') : (now.extrait ? tx('Extrait') + ' · ' : '') + now.artist)) + '</span></button>' +
      (now.extrait === 'connexion' ? '<button type="button" class="btn pl-ent" data-pl="entier" aria-label="' + tx('Écouter en entier avec Apple Music') + '">' + tx('En entier') + '</button>' : '') +
      btn('previous', tx('Titre précédent'), PREV) + btn('toggle', now.playing ? tx('Pause') : tx('Lecture'), now.playing ? PAUSE : PLAY) +
      btn('next', tx('Titre suivant'), NEXT) +
      '<i class="pl-bar" aria-hidden="true"></i><button type="button" class="pl-btn pl-x" data-pl="close" aria-label="' + tx('Arrêter et fermer le lecteur') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    if (had) el.querySelector<HTMLElement>('[data-pl="' + had + '"]')?.focus();
  }
  markPlaying();
  drawSheet();
  tick();
}

let leaving: Animation | null = null;

/** La barre monte de derrière les onglets, et y redescend quand on la ferme : la liste suit le mouvement. */
function slideBar(el: HTMLElement, frames: string[], duration: number, easing: string): Animation | null {
  if (reduceMotion() || typeof el.animate !== 'function') return null;
  // Sous les onglets pendant le mouvement, au-dessus de leur ombre le reste du temps.
  return el.animate(frames.map((marginBottom) => ({ marginBottom, zIndex: 1 })), { duration, easing });
}

function showBar(el: HTMLElement): void {
  const from = leaving ? getComputedStyle(el).marginBottom : '-56px';
  leaving?.cancel();
  leaving = null;
  el.inert = false;
  el.hidden = false;
  slideBar(el, [from, '0px'], 360, 'cubic-bezier(.32,.72,0,1)');
}

function hideBar(el: HTMLElement): void {
  if (el.hidden || leaving) return;
  const end = () => { leaving = null; el.hidden = true; el.inert = false; el.innerHTML = ''; };
  el.inert = true;
  leaving = slideBar(el, ['0px', '-56px'], 320, EASE_OUT);
  if (leaving) leaving.onfinish = end;
  else end();
}

/** Repère dans les listes le titre en cours : son bouton devient pause. */
export function markPlaying(): void {
  document.querySelectorAll<HTMLElement>('.tl a[data-am],.mx-list a[data-am],.hj-row a[data-am]').forEach((a) => {
    const on = !!now && a.dataset.am === now.id;
    if (on === a.hasAttribute('aria-current') && !on) return;
    a.toggleAttribute('aria-current', on);
    if (on) a.setAttribute('aria-current', 'true');
    a.querySelector('path')?.setAttribute('d', on && now!.playing ? PAUSE : PLAY);
    // L'histoire du jour couvre la barre du lecteur : son état s'affiche sous le titre.
    const sub = a.closest('.hj-row')?.querySelector<HTMLElement>('[data-hj-sub]');
    if (sub) sub.textContent = on && now!.loading ? tx('Chargement…') : on && now!.note ? tx('Lecture impossible, réessaie') : sub.dataset.artist || '';
  });
}

/* ---------- Avancement ---------- */

const mmss = (s: number): string => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
let timer = 0, dragging = false;

/** Met à jour les barres ; se relance chaque demi-seconde pendant la lecture seulement. */
function tick(): void {
  clearTimeout(timer);
  if (!now) return;
  const t = progress(), d = now.duration;
  document.querySelector<HTMLElement>('.pl-bar')?.style.setProperty('transform', 'scaleX(' + (d ? t / d : 0) + ')');
  const range = document.querySelector<HTMLInputElement>('#ps-range');
  if (range && !dragging) showTime(range, t, d);
  if (now.playing) timer = window.setTimeout(tick, 500);
}

function showTime(range: HTMLInputElement, t: number, d: number): void {
  range.max = String(Math.max(1, Math.round(d)));
  range.disabled = !d;
  range.value = String(Math.round(t));
  range.style.setProperty('--p', (d ? (t / d) * 100 : 0) + '%');
  range.setAttribute('aria-valuetext', tx('{0} sur {1}', mmss(t), mmss(d)));
  document.getElementById('ps-t')!.textContent = mmss(t);
  document.getElementById('ps-d')!.textContent = d ? mmss(d) : '–:––';
}

/* ---------- Grand lecteur ---------- */

let sheet: HTMLElement | null = null, closeSheet: (then?: () => void, still?: boolean) => void = () => {}, shown = '';

/** Ouvre le grand lecteur ; onMood est appelé avec le mood du titre si on veut y aller. */
export function openPlayerSheet(host: HTMLElement, onMood: (i: number) => void): void {
  if (sheet || !now) return;
  const prev = document.activeElement?.getAttribute('data-pl');
  document.querySelector('.ps-ov')?.remove(); // l'ancienne feuille finit peut-être de descendre
  const ov = document.createElement('div');
  ov.className = 'pf-ov ps-ov';
  ov.innerHTML = '<div class="pf-sheet ps" role="dialog" aria-modal="true" aria-labelledby="ps-title">' +
    '<button type="button" class="ps-x" data-ps-x aria-label="' + tx('Réduire le lecteur') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>' +
    '<div class="ps-head" id="ps-head"></div>' +
    '<div class="ps-time"><input type="range" id="ps-range" min="0" max="1" step="1" value="0" aria-label="' + tx('Position dans le titre') + '"><div><span id="ps-t">0:00</span><span id="ps-d">–:––</span></div></div>' +
    '<div class="ps-ctl" id="ps-ctl"></div><div class="ps-act" id="ps-act"></div>' +
    '<h3 class="res-h ps-h" id="ps-h">' + tx('À suivre') + '</h3><ol class="ps-next" id="ps-next" aria-labelledby="ps-h"></ol></div>';
  host.appendChild(ov);
  sheet = ov;
  shown = '';
  closeSheet = (then, still) => {
    if (sheet !== ov) return;
    document.removeEventListener('keydown', kd);
    sheet = null;
    dragging = false;
    if (still) { ov.remove(); then?.(); } else leaveSheet(ov, then);
    document.querySelector<HTMLElement>('#player [data-pl="' + (prev || 'sheet') + '"]')?.focus();
  };
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSheet(); };
  document.addEventListener('keydown', kd);
  const range = ov.querySelector<HTMLInputElement>('#ps-range')!;
  range.addEventListener('input', () => { dragging = true; showTime(range, +range.value, now?.duration || 0); });
  range.addEventListener('change', () => { dragging = false; seek(+range.value); });
  ov.addEventListener('click', (e) => {
    const t = e.target as Element, jump = t.closest('[data-ps-jump]'), mood = t.closest('[data-ps-mood]');
    // Clic simulé (widget touché) : on change d'écran tout de suite, sans animation.
    if (t === ov || t.closest('[data-ps-x]')) closeSheet(undefined, !e.isTrusted);
    else if (jump) jumpTo(jump.getAttribute('data-ps-jump') || '');
    else if (mood) { const i = +(mood.getAttribute('data-ps-mood') ?? 0); closeSheet(() => onMood(i)); }
  });
  dragSheet(ov, () => closeSheet());
  drawSheet();
  tick();
  // preventScroll : la feuille est encore sous l'écran, le focus ferait sauter la page vers elle.
  ov.querySelector<HTMLElement>('[data-ps-x]')?.focus({ preventScroll: true });
}

/** Redessine le grand lecteur ; la file et la pochette ne changent qu'avec le titre. */
function drawSheet(): void {
  if (!sheet) return;
  if (!now) { closeSheet(); return; }
  const set = (id: string, html: string) => { document.getElementById(id)!.innerHTML = html; };
  const focus = sheet.contains(document.activeElement) ? document.activeElement?.getAttribute('data-pl') : null;
  if (shown !== now.id) {
    shown = now.id;
    const t = current(), ref = t && refOf(t), next = upNext(), vy = vinyleChoisi();
    set('ps-head', (ref ? '<div class="ps-cover' + (vy === null ? '' : ' vy-on') + '"><canvas data-cover="' + ref.i + '"></canvas>' + (vy === null ? '' : vinyle(vy)) + '</div>' : '') +
      '<div class="ps-l"><div><h2 id="ps-title">' + esc(now.title) + '</h2><p role="status" id="ps-sub"></p></div>' + (t ? favTrackBtn(t) : '') + '</div>');
    set('ps-act', (ref ? '<button type="button" class="btn" data-ps-mood="' + ref.i + '">' + tx('Voir le mood') + '</button>' : '') +
      '<button type="button" class="btn" data-pl="open">Apple Music</button>');
    set('ps-next', next.slice(0, 30).map((x) => '<li><button type="button" data-ps-jump="' + esc(x.am) + '" aria-label="' + tx('Lire {0} de {1}', esc(x.title), esc(x.artist)) + '"><b>' +
      esc(x.title) + '</b><span>' + esc(x.artist) + '</span></button></li>').join(''));
    document.getElementById('ps-h')!.hidden = !next.length;
    if (ref) drawCovers();
  }
  sheet.classList.toggle('joue', now.playing);
  document.getElementById('ps-sub')!.textContent = now.note || (now.loading ? tx('Chargement…') : (now.extrait ? tx('Extrait') + ' · ' : '') + now.artist);
  set('ps-ctl', btn('previous', tx('Titre précédent'), PREV) + btn('toggle', now.playing ? tx('Pause') : tx('Lecture'), now.playing ? PAUSE : PLAY) + btn('next', tx('Titre suivant'), NEXT));
  if (focus) sheet.querySelector<HTMLElement>('[data-pl="' + focus + '"]')?.focus();
}
