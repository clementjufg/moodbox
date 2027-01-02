import { items, reduceMotion } from '../core/constants';
import { listenAttrs } from '../core/platform';
import { setStatusBar, syncStatusBar } from '../core/native';
import { esc } from '../core/utils';
import { lang, tx } from '../core/i18n';
import { histoireDuJour, lue } from '../core/histoires';
import { HISTOIRES, type Art, type Histoire } from '../data/histoires';
import { DESSINS } from './dessins';
import { canMove, drawCovers } from './covers';
import { now } from '../core/player';
import { markPlaying } from './player';

const PAPER = '#f3eee6';

const moodOf = (h: Histoire): number => items.findIndex((m) => m.id === h.mood);
/** Espaces insécables : guillemets, ponctuation double et nombres ne se coupent pas en fin de ligne. */
const typo = (s: string): string => esc(lang !== 'fr' ? s : s.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1').replace(/(\d) (?=\d|h\b|millions)/g, '$1\u00a0').replace(/\bh (?=\d)/g, 'h\u00a0').replace(/-Uni\b/g, '\u2011Uni'));
const trackIn = (h: Histoire) => items[moodOf(h)]?.tracks.find((t) => t.title === h.track);

/** Carte de l'accueil ; `court` : à côté de celle des anniversaires, sans la durée. */
export function histoireCard(court = false): string {
  const h = histoireDuJour(), p = h.pages[0];
  return '<button type="button" class="hj-card" data-hj style="background:' + p.bg + ';color:' + p.ink + '"><canvas data-cover="' + moodOf(h) + '" data-pal="' + h.vignette + '" data-live></canvas>' +
    '<span><small>' + (court ? tx('L’histoire du jour') : tx('L’histoire du jour · 1 min')) + '</small><b>' + esc(h.title) + '</b></span></button>';
}

/** Tuile de l'accueil du téléphone : le morceau dont parle l'histoire. */
export function histoireCourte(): string {
  const h = histoireDuJour();
  return '<button type="button" class="jr hist" data-hj aria-label="' + esc(tx('L’histoire du jour') + ' : ' + h.title) + '"><span>' + tx('Histoire') + '</span><b>' + esc(h.track) + '</b></button>';
}

const art = (a: Art, mood: number): string => '<div class="hj-art ' + a + '">' + (a === 'cover' ? '<canvas data-cover="' + mood + '" data-live></canvas>' : DESSINS[a].svg()) + '</div>';

/* ---------- Lecture ---------- */

/** Ouvre une histoire en plein écran, celle du jour par défaut. onShare : ouvre la feuille de partage. */
export function openHistoire(host: HTMLElement, onShare: (h: Histoire, mood: number) => void, choix?: Histoire): void {
  if (host.querySelector('.hj-ov')) return;
  let h = choix ?? histoireDuJour(), mood = moodOf(h), last = h.pages.length - 1, track = trackIn(h);
  const prev = document.activeElement as HTMLElement | null, ov = document.createElement('div');
  ov.className = 'hj-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', tx('L’histoire du jour'));
  let at = 0, raf = 0;

  const draw = () => {
    const p = h.pages[at], end = at === last;
    ov.style.background = p.bg;
    ov.style.color = p.ink;
    const move = canMove();
    ov.className = 'hj-ov ' + p.place + (p.ink === PAPER ? ' sombre' : '') + (move ? '' : ' still');
    const head = '<h2 class="' + (at ? 'hj-h' : 'hj-title') + (/^\d{4}$/.test(p.head) ? ' year' : '') + '" tabindex="-1">' + typo(p.head) + '</h2>';
    const text = '<p class="' + (at ? 'hj-p' : 'hj-small') + '">' + typo(p.text) + '</p>';
    const top = p.place === 'haut' ? '<div class="hj-end">' + head + text + '</div>' + art(p.art, mood) : p.place === 'partage' ? head + art(p.art, mood) + text : art(p.art, mood) + head + text;
    ov.innerHTML = '<div class="hj-seg" role="img" aria-label="' + tx('Page {0} sur {1}', at + 1, last + 1) + '">' + h.pages.map((_, i) => '<i' + (i <= at ? ' class="on"' : '') + '></i>').join('') + '</div>' +
      '<div class="hj-top"><span>' + tx('L’histoire du jour') + ' · ' + esc(tx(h.style)) + '</span><button type="button" data-hj-x aria-label="' + tx('Fermer l’histoire') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
      (at ? '<button type="button" class="hj-nav prev" data-hj-go="-1" aria-label="' + tx('Page précédente') + '"></button>' : '') + (end ? '' : '<button type="button" class="hj-nav next" data-hj-go="1" aria-label="' + tx('Page suivante') + '"></button>') +
      top +
      (end && track ? '<div class="hj-row"><span><b>' + esc(track.title) + '</b><span data-hj-sub data-artist="' + esc(track.artist) + '" role="status">' + esc(track.artist) + '</span></span><a ' + listenAttrs(track) + ' aria-label="' + tx('Écouter {0}', esc(track.title)) + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></a></div>' : '') +
      (end ? '<div class="hj-act"><button type="button" class="btn" data-open="' + mood + '" aria-label="' + tx('Voir le mood {0}', esc(items[mood].name)) + '">' + tx('Voir le mood') + '</button><button type="button" class="btn" data-hj-share>' + tx('Partager') + '</button></div><button type="button" class="hj-more" data-hj-more>' + tx('Lire une autre histoire ›') + '</button><p class="hj-small">' + tx('Sources : {0}', esc(h.sources)) + '</p>' : '');
    drawCovers();
    markPlaying();
    // Chaque page a son mouvement ; il s'arrête dès qu'on la tourne ou qu'on ferme.
    cancelAnimationFrame(raf);
    const step = move && p.art !== 'cover' ? DESSINS[p.art].move(ov.querySelector<SVGElement>('.hj-art svg')!) : null, live = end ? ov.querySelector<HTMLCanvasElement>('canvas[data-live]') : null;
    let t0 = 0, push = 0;
    const tick = (ts: number) => {
      if (!ov.isConnected) return;
      t0 ||= ts;
      step?.((ts - t0) / 1000);
      if (live) { push += ((now?.playing && now.id === track?.am ? 1 : 0) - push) * 0.05; live.dataset.push = push.toFixed(2); }
      raf = requestAnimationFrame(tick);
    };
    if (step || (live && move)) raf = requestAnimationFrame(tick);
    void setStatusBar(p.ink === PAPER);
    ov.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  };
  const go = (d: number) => { const n = at + d; if (n >= 0 && n <= last) { at = n; draw(); } };

  const close = (still = false) => {
    document.removeEventListener('keydown', kd);
    ov.inert = true;
    void syncStatusBar();
    if (prev?.isConnected) prev.focus({ preventScroll: true });
    if (still || reduceMotion() || typeof ov.animate !== 'function') { ov.remove(); return; }
    ov.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => ov.remove();
  };
  const kd = (e: KeyboardEvent) => {
    if (host.querySelector('.pf-ov')) return; // une feuille est ouverte par-dessus
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') {
      const f = [...ov.querySelectorAll<HTMLElement>('button,a[href]')], i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  };
  document.addEventListener('keydown', kd);

  ov.addEventListener('click', (e) => {
    const t = e.target as Element, nav = t.closest('[data-hj-go]');
    if (nav) go(+(nav.getAttribute('data-hj-go') ?? 0));
    else if (t.closest('[data-hj-x]')) close(!e.isTrusted);
    else if (t.closest('[data-hj-share]')) onShare(h, mood);
    else if (t.closest('[data-hj-more]')) {
      h = HISTOIRES[(HISTOIRES.findIndex((x) => x.id === h.id) + 1) % HISTOIRES.length];
      mood = moodOf(h); last = h.pages.length - 1; track = trackIn(h); at = 0;
      lue(h.id);
      draw();
    }
    else if (t.closest('[data-open]')) close(true); // app.ts ouvre ensuite le mood
  });

  // Glisser vers le bas ferme ; glisser de côté tourne la page.
  let x0 = 0, y0 = 0;
  ov.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  ov.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (dy > 90 && dy > Math.abs(dx) * 1.5) { e.preventDefault(); close(); }
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
  }, { passive: false });

  host.appendChild(ov);
  draw();
  lue(h.id);
  if (!reduceMotion() && typeof ov.animate === 'function') ov.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.32,.72,0,1)' });
}
