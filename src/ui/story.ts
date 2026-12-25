import type { Mood } from '../core/types';
import { lang, tx } from '../core/i18n';
import { ENERGY } from '../core/constants';
import { paintCover } from './covers';

// Image de partage 9:16 (1080 × 1920), dessinée sur l'appareil : rien n'est envoyé.
// Toujours aux couleurs de la marque, quel que soit l'univers affiché.

const W = 360, H = 640, SCALE = 3, X = 28, INNER = W - X * 2;
const NUIT = '#131116', PAPIER = '#F3EEE6', SOFT = '#A49DAB', OFF = '#2E2A33';
const LEVELS = ['#7C8CFF', '#4FB8B0', '#E8C547', '#FF8A3D', '#E8413C'];
/** Hauteurs du vumètre du logo (public/logo.svg). */
const LOGO = [2, 4, 5, 3, 2];
const BRAND = '"Space Grotesk"', MONO = '"IBM Plex Mono"';

/** Couleurs de la carte des anniversaires (src/styles/histoire.css). */
const JAUNE = '#FFD23F', ENCRE = '#1B1D1F', ROUGE = '#FF5A3D';

/** meta : ligne sous la pochette, sinon l'énergie et le tempo du mood. anniv : vinyle à bougie sur fond jaune. */
export interface Story { kicker: string; title: string; mood: Mood; meta?: string; anniv?: { age: number; track: string; artist: string } }

function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string): void {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    const next = line ? line + ' ' + w : w;
    if (line && g.measureText(next).width > max) { out.push(line); line = w; } else line = next;
  }
  return line ? [...out, line] : out;
}

/** Vinyle de hauteur h, bougie comprise, l'âge sur l'étiquette. */
function vinyle(g: CanvasRenderingContext2D, x: number, y: number, h: number, age: number): void {
  const b = h * .2, r = (h - b * .8) / 2, cy = y + h - r, bw = r * .13;
  dot(g, x, cy, r, ENCRE);
  g.strokeStyle = '#5C6063';
  g.lineWidth = 1;
  for (const k of [.92, .84, .76, .68]) { g.beginPath(); g.arc(x, cy, r * k, 0, Math.PI * 2); g.stroke(); }
  dot(g, x, cy, r * .55, ROUGE);
  g.fillStyle = PAPIER;
  g.strokeStyle = ENCRE;
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(x - bw / 2, y + b * .55, bw, b, 2);
  g.fill();
  g.stroke();
  g.fillStyle = ROUGE;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + bw * 1.1, y + b * .42, x, y + b * .5);
  g.quadraticCurveTo(x - bw * 1.1, y + b * .42, x, y);
  g.fill();
  g.fillStyle = ENCRE;
  g.textAlign = 'center';
  g.font = '700 ' + Math.round(r * .56) + 'px ' + BRAND;
  spacing(g, '0px');
  g.fillText(String(age), x, cy + r * .2);
  g.textAlign = 'left';
}

/** Interlettrage : ignoré par les navigateurs qui ne le connaissent pas. */
const spacing = (g: CanvasRenderingContext2D, v: string): void => { g.letterSpacing = v; };

export async function storyImage(s: Story): Promise<Blob> {
  await Promise.all([document.fonts.load('700 40px ' + BRAND, s.title), document.fonts.load('600 10px ' + MONO, s.kicker)]).catch(() => {});
  const cv = document.createElement('canvas');
  cv.width = W * SCALE;
  cv.height = H * SCALE;
  const g = cv.getContext('2d');
  if (!g) throw new Error('canvas indisponible');
  g.scale(SCALE, SCALE);
  const an = s.anniv, encre = an ? ENCRE : PAPIER;
  g.fillStyle = an ? JAUNE : NUIT;
  g.fillRect(0, 0, W, H);

  // Le haut et le bas restent vides : Instagram y pose son interface et la personne son sticker Lien.
  LOGO.forEach((n, i) => { for (let j = 0; j < n; j++) dot(g, X + 1.6 + i * 4.6, 97.5 - j * 4.1, 1.6, an ? ENCRE : LEVELS[i]); });
  g.textBaseline = 'alphabetic';
  g.fillStyle = encre;
  g.font = '700 17px ' + BRAND;
  spacing(g, '-.5px');
  g.fillText('mood box', X + 30, 98);

  const e = s.mood.energy, tint = LEVELS[e - 1];
  g.fillStyle = an ? ENCRE : tint;
  g.font = '600 10px ' + MONO;
  spacing(g, '1.4px');
  g.fillText(s.kicker.toLocaleUpperCase(lang), X, 138);

  // Titre : 40 px, réduit tant qu'il déborde ou dépasse deux lignes.
  let size = 40, lines: string[] = [];
  for (; size >= 22; size -= 2) {
    g.font = '700 ' + size + 'px ' + BRAND;
    spacing(g, (-size * 0.03).toFixed(2) + 'px');
    lines = wrap(g, s.title, INNER);
    if (lines.length <= (an && size <= 30 ? 3 : 2) && lines.every((l) => g.measureText(l).width <= INNER)) break;
  }
  g.fillStyle = encre;
  let y = 146;
  for (const l of lines) { y += size; g.fillText(l, X, y); }

  if (an) {
    vinyle(g, W / 2, y + 18, 432 - y - 18, an.age);
    g.fillStyle = ENCRE;
    g.font = '600 10px ' + MONO;
    spacing(g, '1.4px');
    g.fillText(tx('À écouter').toLocaleUpperCase(lang), X, 458);
    let t = 21;
    for (; t > 12; t--) { g.font = '700 ' + t + 'px ' + BRAND; spacing(g, '-.4px'); if (g.measureText(an.track).width <= INNER) break; }
    g.fillText(an.track, X, 481, INNER);
    g.font = '600 11px ' + MONO;
    spacing(g, '0px');
    g.fillText(an.artist, X, 499, INNER);
    return image(cv);
  }

  const top = y + 24, h = 462 - top;
  g.save();
  g.beginPath();
  g.roundRect(X, top, INNER, h, 14);
  g.clip();
  g.translate(X, top);
  paintCover(g, INNER, h, s.mood);
  g.restore();

  for (let i = 0; i < 5; i++) dot(g, X + 5 + i * 14, 484, 5, i < e ? tint : OFF);
  g.fillStyle = SOFT;
  g.font = '600 9px ' + MONO;
  spacing(g, '1.1px');
  g.fillText((s.meta ?? (ENERGY[e] || '') + (s.mood.bpm ? ' · ' + s.mood.bpm + ' bpm' : '')).toLocaleUpperCase(lang), X + 76, 487);

  return image(cv);
}

const image = (cv: HTMLCanvasElement): Promise<Blob> => new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('image vide'))), 'image/png'));
