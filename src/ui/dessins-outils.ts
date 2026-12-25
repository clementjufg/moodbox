// Outils communs aux dessins animés des histoires du jour.
// svg() : image de départ, lisible sans mouvement. move(el) : renvoie la fonction appelée à chaque image, t en secondes depuis l'ouverture de la page.

export const INK = '#1b1d1f', PAPER = '#f3eee6', RED = '#ff3d1a', ORANGE = '#f28c28', YELLOW = '#ffd23f', GREY = '#8b8f92', LIGHT = '#d3d6d8';
export const TAU = Math.PI * 2;

export interface Anim { svg: () => string; move: (el: SVGElement) => (t: number) => void }

export const wrap = (w: number, h: number, body: string, slice = false): string => '<svg viewBox="0 0 ' + w + ' ' + h + '"' + (slice ? ' preserveAspectRatio="xMidYMid slice"' : '') + ' aria-hidden="true">' + body + '</svg>';
export const times = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join('');
export const circle = (x: number, y: number, r: number, fill: string, cls = ''): string => '<circle' + (cls ? ' class="' + cls + '"' : '') + ' cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + fill + '"/>';
export const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0, cls = ''): string => '<rect' + (cls ? ' class="' + cls + '"' : '') + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '"/>';
export const all = (el: SVGElement, s: string): SVGElement[] => [...el.querySelectorAll<SVGElement>(s)];
export const one = (el: SVGElement, s: string): SVGElement => el.querySelector<SVGElement>(s)!;
/** N'écrit que ce qui change : ces dessins tournent à chaque image. */
export const set = (el: Element, k: string, v: string): void => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };
export const tr = (el: Element, v: string): void => set(el, 'transform', v);
export const clamp = (v: number): number => Math.min(1, Math.max(0, v));
export const ease = (v: number): number => { const x = clamp(v); return x * x * (3 - 2 * x); };
export const f1 = (n: number): string => n.toFixed(1);
export const knob = (x: number, y: number, r: number, a: number): string => '<g transform="translate(' + x + ' ' + y + ')"><circle r="' + r + '" fill="' + INK + '"/><rect class="k" transform="rotate(' + a + ')" x="' + -r * .07 +
  '" y="' + -r * .92 + '" width="' + r * .14 + '" height="' + r * .55 + '" rx="' + r * .07 + '" fill="' + PAPER + '"/></g>';

/* ---------- Raccourcis des histoires suivantes ---------- */

export const WHITE = '#fbfbfb', BLUE = '#7c8cff', GREEN = '#3f9a5a', NIGHT = '#1f2b48', CREAM = '#efe4cf', WOOD = '#8a4b22', PINK = '#f0a6ff';
/** Groupe nommé, à déplacer dans move(). */
export const g = (cls: string, body: string, tf = ''): string => '<g class="' + cls + '"' + (tf ? ' transform="' + tf + '"' : '') + '>' + body + '</g>';
/** Forme pleine. */
export const path = (d: string, fill: string, cls = ''): string => '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + d + '" fill="' + fill + '"/>';
/** Trait à bouts ronds. */
export const line = (d: string, stroke: string, w: number, cls = '', extra = ''): string => '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra ? ' ' + extra : '') + '/>';
/** Trait qui se dessine : décalage de 100 (absent) à 0 (entier). */
export const TRACE = 'pathLength="100" stroke-dasharray="100 100"';
/** Avance d'un trait TRACE, de 0 à 1 ; caché à 0, sinon ses bouts ronds laissent un point. */
export const trace = (el: Element, u: number): void => { set(el, 'stroke-dashoffset', f1(100 * (1 - u))); set(el, 'visibility', u > 0 ? 'visible' : 'hidden'); };
export const label = (x: number, y: number, size: number, fill: string, s: string, cls = ''): string => '<text' + (cls ? ' class="' + cls + '"' : '') + ' x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="' + size + '" fill="' + fill + '">' + s + '</text>';
/** Croche, posée par le milieu de sa tête. */
export const note = (c: string): string => '<ellipse rx="12" ry="9" transform="rotate(-18)" fill="' + c + '"/><path d="M8 -3V-46q4 14 20 18-4-12-13-18l-3-6h-8v50z" fill="' + c + '"/>';
export const move = (x: number, y: number, a = 0, s = 1, sy = s): string => 'translate(' + f1(x) + ' ' + f1(y) + ')' + (a ? ' rotate(' + f1(a) + ')' : '') + (s !== 1 || sy !== 1 ? ' scale(' + s.toFixed(3) + ' ' + sy.toFixed(3) + ')' : '');
export const show = (el: Element, v: number): void => set(el, 'opacity', clamp(v).toFixed(2));
/** Coup sec qui retombe : 1 au temps juste, puis vers 0. */
export const hit = (t: number, bps: number, k = 5): number => Math.exp(-(t * bps % 1) * k);
/** Hauteur d'un rebond qui s'amortit, de 1 à 0. */
export const drop = (u: number): number => (u <= 0 ? 1 : u < .4 ? 1 - (u / .4) ** 2 : u < .75 ? .22 * (1 - ((u - .575) / .175) ** 2) : u < 1 ? .06 * (1 - ((u - .875) / .125) ** 2) : 0);
/** Vague horizontale. */
export const wave = (y: number, a: number, ph: number, l = 30): string => { let d = 'M-80 ' + f1(y); for (let x = -80; x <= 426; x += 12) d += 'L' + x + ' ' + f1(y + Math.sin(x / l + ph) * a); return d; };
/** Vinyle de rayon r, à placer dans un groupe. */
export const vinyl = (r: number, c: string): string => circle(0, 0, r, INK) + times(4, (i) => '<circle r="' + f1(r * (.88 - i * .12)) + '" fill="none" stroke="#4a4e51" stroke-width="1.5"/>') + circle(0, 0, f1n(r * .36), c) + rect(-2, -r * .32, 4, r * .16, PAPER) + circle(0, 0, 4, INK);
const f1n = (n: number): number => Math.round(n * 10) / 10;
