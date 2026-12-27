import type { Mood } from '../core/types';
import { items, PALS, reduceMotion } from '../core/constants';
import { prefs } from '../core/state';
import { hash, liss, rng, waveOf, waveY } from '../core/utils';

/** Pochette d'un mood dans son canvas, à la taille affichée. */
export function drawCover(cv: HTMLCanvasElement, m: Mood): void {
  const w = cv.clientWidth || 100, h = cv.clientHeight || 100, d = devicePixelRatio || 1;
  cv.width = w * d;
  cv.height = h * d;
  const g = cv.getContext('2d');
  if (!g) return;
  g.setTransform(d, 0, 0, d, 0, 0);
  paintCover(g, w, h, m);
}

/** Pochette générative d'un mood : onde, barres de niveau, palette stable. Dessinée depuis l'origine de g. */
export function paintCover(g: CanvasRenderingContext2D, w: number, h: number, m: Mood): void {
  const r = rng(hash(m.id)), p = PALS[(m.pal | 0) % PALS.length], e = m.energy, wv = waveOf(m);
  g.fillStyle = p[0];
  g.fillRect(0, 0, w, h);
  g.strokeStyle = p[1];
  g.lineJoin = 'round';
  if (wv === 'lissajous') {
    for (let L = 0; L < 3; L++) {
      g.globalAlpha = L ? 0.35 : 1;
      g.lineWidth = Math.max(1.5, w / 70);
      liss(g, w / 2, h * 0.46, w * 0.34 - L * 4, h * 0.32 - L * 4, 3, 2, L * 0.6 + r());
    }
  } else {
    const cyc = [1.2, 1.8, 2.6, 3.6, 5][e - 1] + r() * 0.5, amp = h * (0.1 + e * 0.03), layers = e <= 2 ? 3 : 1;
    for (let L = 0; L < layers; L++) {
      g.globalAlpha = L ? 0.35 : 1;
      g.lineWidth = Math.max(2, w / (e <= 2 ? 60 : 42));
      g.beginPath();
      for (let x = 0; x <= w; x++) {
        const y = h * 0.46 + (L - 1) * h * 0.12 * (layers > 1 ? 1 : 0) - waveY(wv, (x / w) * cyc + L * 0.33, 1.3) * amp;
        if (x) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  const n = 16, sw = w / n;
  for (let i = 0; i < n; i++) {
    if (r() < 0.15 + e * 0.13) {
      g.fillStyle = e >= 4 && r() > 0.8 ? '#ff3d1a' : p[1];
      const hh = sw * 0.45 * (r() > 0.75 ? 2 : 1);
      g.fillRect(i * sw + sw * 0.22, h - sw * 0.9 - hh, sw * 0.56, hh);
    }
  }
}

/** Dessine toutes les pochettes présentes à l'écran (canvas[data-cover]). */
export function drawCovers(): void {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-cover]').forEach((c) => {
    const m = items[+(c.getAttribute('data-cover') ?? 0)];
    drawCover(c, c.dataset.pal ? { ...m, pal: +c.dataset.pal } : m); // data-pal : autre palette, pour ressortir sur un fond coloré
  });
  if (!running && canMove() && document.querySelector('canvas[data-live]')) { running = true; requestAnimationFrame(loop); }
}

/* ---------- Pochettes vivantes (canvas[data-live]) ---------- */

/** Mouvement permis : ni « réduire les animations » d'iOS, ni oscilloscope coupé dans Settings. */
export const canMove = (): boolean => prefs.anim && !reduceMotion();

let running = false;

/** L'onde défile, sa forme se déforme et les repères sautent en rythme. push (0…1) : le morceau joue, tout s'agite. */
export function paintLive(g: CanvasRenderingContext2D, w: number, h: number, m: Mood, t: number, push: number): void {
  const p = PALS[(m.pal | 0) % PALS.length], e = m.energy, wv = waveOf(m), beat = t * (parseInt(m.bpm) || 120) / 60;
  const hit = Math.exp(-(beat % 1) * 5), cyc = [1.2, 1.8, 2.6, 3.6, 5][e - 1];
  const amp = h * (0.13 + e * 0.02) * (0.9 + 0.12 * Math.sin(t * 0.9) + hit * (0.14 + push * 0.3));
  g.fillStyle = p[0];
  g.fillRect(0, 0, w, h);
  g.strokeStyle = p[1];
  g.lineJoin = 'round';
  g.lineWidth = Math.max(2, w / 42);
  g.beginPath();
  for (let x = 0; x <= w; x++) {
    const y = h * 0.46 - waveY(wv, (x / w) * cyc - t * (0.45 + push * 0.35), t * (1.6 + push * 1.6)) * amp;
    if (x) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.stroke();
  const n = 16, sw = w / n, r = rng(hash(m.id)), step = Math.floor(beat * 4) % n;
  g.fillStyle = p[1];
  for (let i = 0; i < n; i++) {
    const on = r() < 0.15 + e * 0.13;
    if (!on && i !== step) continue;
    const hh = sw * (i === step ? 1.35 : 0.45);
    g.fillRect(i * sw + sw * 0.22, h - sw * 0.9 - hh, sw * 0.56, hh);
  }
}

function loop(ts: number): void {
  // Sous une histoire ouverte, la carte de l'accueil ne se voit pas : inutile de la dessiner.
  const open = document.querySelector('.hj-ov'), list = (open || document).querySelectorAll<HTMLCanvasElement>('canvas[data-live]');
  running = canMove() && (list.length > 0 || !!open);
  if (!running) return;
  list.forEach((c) => {
    const w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'), m = items[+(c.dataset.cover ?? 0)];
    if (g && w) paintLive(g, w, h, c.dataset.pal ? { ...m, pal: +c.dataset.pal } : m, ts / 1000, +(c.dataset.push || 0));
  });
  requestAnimationFrame(loop);
}
