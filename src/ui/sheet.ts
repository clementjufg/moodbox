import { reduceMotion } from '../core/constants';

export const SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>';

// Mouvement des feuilles du bas (.pf-ov > .pf-sheet) : sortie animée et glissement au doigt.

const EASE = 'cubic-bezier(.32,.72,0,1)', DIM = .45;
/** Sortie : départ progressif, sinon la feuille a disparu avant qu'on la voie bouger. */
export const EASE_OUT = 'cubic-bezier(.4,0,.2,1)';

/** Fait descendre la feuille puis la retire. Rend la main une fois l'écran découvert. */
export function leaveSheet(ov: HTMLElement, done: () => void = () => {}): void {
  const el = ov.querySelector<HTMLElement>('.pf-sheet');
  const end = () => { ov.remove(); done(); };
  if (!el || reduceMotion() || typeof el.animate !== 'function') { end(); return; }
  ov.inert = true;
  ov.style.pointerEvents = 'none';
  const h = el.offsetHeight, y = new DOMMatrix(getComputedStyle(el).transform).m42;
  const from = getComputedStyle(ov).backgroundColor;
  el.style.animation = ov.style.animation = 'none';
  // Lâchée au doigt : elle garde son élan, sur un trajet plus court. Sinon elle part en douceur.
  const o: KeyframeAnimationOptions = { duration: Math.max(200, 380 * (1 - y / h)), easing: y > 0 ? 'cubic-bezier(.2,.6,.4,1)' : EASE_OUT, fill: 'forwards' };
  ov.animate([{ backgroundColor: from }, { backgroundColor: 'rgba(0,0,0,0)' }], o);
  el.animate([{ transform: 'translateY(' + y + 'px)' }, { transform: 'translateY(' + (h + 40) + 'px)' }], o).onfinish = end;
}

/** La feuille suit le doigt vers le bas depuis le haut de son défilement ; onClose si on la lâche assez bas ou d'un geste vif. */
export function dragSheet(ov: HTMLElement, onClose: () => void): void {
  const el = ov.querySelector<HTMLElement>('.pf-sheet')!;
  let y0 = 0, x0 = 0, d = 0, mode: 'off' | 'wait' | 'drag' = 'off', last = 0, at = 0, speed = 0;
  el.addEventListener('touchstart', (e) => {
    const ok = e.touches.length === 1 && el.scrollTop <= 0 && !(e.target as Element).closest('input');
    mode = ok ? 'wait' : 'off';
    y0 = last = e.touches[0].clientY; x0 = e.touches[0].clientX;
    d = speed = 0; at = e.timeStamp;
  }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    if (mode === 'off') return;
    const y = e.touches[0].clientY;
    if (mode === 'wait') {
      const dy = y - y0;
      if (Math.abs(dy) < 6 && Math.abs(e.touches[0].clientX - x0) < 6) { if (dy > 0) e.preventDefault(); return; }
      if (dy <= Math.abs(e.touches[0].clientX - x0)) { mode = 'off'; return; }
      mode = 'drag';
      y0 = y;
      el.style.animation = ov.style.animation = 'none';
    }
    e.preventDefault();
    if (e.timeStamp > at) speed = (y - last) / (e.timeStamp - at);
    last = y; at = e.timeStamp;
    d = Math.max(0, y - y0);
    el.style.transform = 'translateY(' + d + 'px)';
    ov.style.backgroundColor = 'rgba(0,0,0,' + (DIM * (1 - d / el.offsetHeight)).toFixed(3) + ')';
  }, { passive: false });
  const release = (e: TouchEvent) => {
    if (mode !== 'drag') return;
    mode = 'off';
    if (e.type === 'touchend' && (d > el.offsetHeight * .28 || (speed > .5 && d > 16 && e.timeStamp - at < 80))) { onClose(); return; }
    const from = el.style.transform, dim = ov.style.backgroundColor;
    el.style.transform = ov.style.backgroundColor = '';
    if (reduceMotion()) return;
    el.animate([{ transform: from }, { transform: 'none' }], { duration: 280, easing: EASE });
    ov.animate([{ backgroundColor: dim }, { backgroundColor: 'rgba(0,0,0,' + DIM + ')' }], { duration: 280, easing: EASE });
  };
  el.addEventListener('touchend', release);
  el.addEventListener('touchcancel', release);
}
