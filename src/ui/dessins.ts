import { tx } from '../core/i18n';

// Dessins animés des histoires du jour. svg() : image de départ, lisible sans mouvement.
// move(el) : renvoie la fonction appelée à chaque image, t en secondes depuis l'ouverture de la page.

const INK = '#1b1d1f', PAPER = '#f3eee6', RED = '#ff3d1a', ORANGE = '#f28c28', YELLOW = '#ffd23f', GREY = '#8b8f92', LIGHT = '#d3d6d8';
const TAU = Math.PI * 2;

interface Anim { svg: () => string; move: (el: SVGElement) => (t: number) => void }

const wrap = (w: number, h: number, body: string, slice = false): string => '<svg viewBox="0 0 ' + w + ' ' + h + '"' + (slice ? ' preserveAspectRatio="xMidYMid slice"' : '') + ' aria-hidden="true">' + body + '</svg>';
const times = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join('');
const circle = (x: number, y: number, r: number, fill: string, cls = ''): string => '<circle' + (cls ? ' class="' + cls + '"' : '') + ' cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + fill + '"/>';
const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0, cls = ''): string => '<rect' + (cls ? ' class="' + cls + '"' : '') + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '"/>';
const all = (el: SVGElement, s: string): SVGElement[] => [...el.querySelectorAll<SVGElement>(s)];
const one = (el: SVGElement, s: string): SVGElement => el.querySelector<SVGElement>(s)!;
/** N'écrit que ce qui change : ces dessins tournent à chaque image. */
const set = (el: Element, k: string, v: string): void => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };
const tr = (el: Element, v: string): void => set(el, 'transform', v);
const clamp = (v: number): number => Math.min(1, Math.max(0, v));
const ease = (v: number): number => { const x = clamp(v); return x * x * (3 - 2 * x); };
const f1 = (n: number): string => n.toFixed(1);
const knob = (x: number, y: number, r: number, a: number): string => '<g transform="translate(' + x + ' ' + y + ')"><circle r="' + r + '" fill="' + INK + '"/><rect class="k" transform="rotate(' + a + ')" x="' + -r * .07 +
  '" y="' + -r * .92 + '" width="' + r * .14 + '" height="' + r * .55 + '" rx="' + r * .07 + '" fill="' + PAPER + '"/></g>';

/* ---------- Acid house ---------- */

const NOIRES = [1, 3, 6, 8, 10], KNOBS = [-120, -60, 20, 80, -30, 110], TUNE = [0, 7, 0, 3, 12, 0, 10, 5, 0, 7, 3, 12, 1, 0, 8, 5];
/** Le séquenceur tourne : une diode et une touche à la fois, boutons qui cherchent leur place. */
const tb303: Anim = {
  svg: () => wrap(346, 184, rect(0, 0, 346, 184, INK, 14) + rect(0, 0, 346, 174, LIGHT, 14) + rect(20, 78, 306, 2, INK) + KNOBS.map((a, i) => knob(52 + i * 49, 48, 15, a)).join('') +
    times(13, (i) => rect(24 + i * 23, 118, 17, 38, NOIRES.includes(i) ? INK : '#fbfbfb', 3, 'key') + circle(32.5 + i * 23, 106, 3.2, [0, 4, 7, 11].includes(i) ? RED : GREY, 'led'))),
  move: (el) => {
    const leds = all(el, '.led'), keys = all(el, '.key'), knobs = all(el, '.k');
    return (t) => {
      const on = TUNE[Math.floor(t * 8) % TUNE.length];
      leds.forEach((l, i) => set(l, 'fill', i === on ? RED : GREY));
      keys.forEach((k, i) => tr(k, 'translate(0 ' + (i === on ? 5 : 0) + ')'));
      knobs.forEach((k, i) => tr(k, 'rotate(' + f1(KNOBS[i] + Math.sin(t * (0.7 + i * 0.23) + i) * 38) + ')'));
    };
  },
};

/** Le bouton s'ouvre à fond, puis repart en arrière et tremble : la machine se met à hurler. */
const bouton: Anim = {
  svg: () => wrap(300, 300, times(11, (i) => { const a = (-135 + i * 27) * Math.PI / 180; return circle(150 + Math.sin(a) * 134, 150 - Math.cos(a) * 134, 6.5, i < 9 ? RED : GREY, 'led'); }) + knob(150, 150, 104, 81)),
  move: (el) => {
    const leds = all(el, '.led'), k = one(el, '.k');
    return (t) => {
      const u = 0.5 - 0.5 * Math.cos(t * 1.15), v = clamp(u + (u > 0.8 ? Math.sin(t * 42) * 0.012 : 0));
      tr(k, 'rotate(' + f1(-135 + v * 270) + ')');
      leds.forEach((l, i) => set(l, 'fill', i <= v * 10 + 0.05 ? RED : GREY));
    };
  },
};

/** Délai entre deux passages du morceau, en secondes. */
const PASSAGE = 1.1, FOULE = ['#7C8CFF', '#E8C547', '#FF8A3D', RED], VIDE = '#303236';
/** La piste se vide, se remplit un peu plus à chaque passage, puis la salle saute. */
const floor: Anim = {
  svg: () => wrap(346, 246, [[1, 0, 0], [2, 1, 1], [4, 3, 3], [8, 7, 8]].map((cols, i) => cols.map((n, j) => times(8, (y) => circle(14 + i * 91 + j * 24, 200 - y * 24, 8.5, y < n ? FOULE[i] : VIDE))).join('') +
    '<text x="' + (38 + i * 91) + '" y="238" text-anchor="middle" fill="' + PAPER + '" font-size="15">' + [tx('1er'), tx('2e'), tx('3e'), tx('4e')][i] + '</text>').join('')),
  move: (el) => {
    const dots = all(el, 'circle'), start = [6, 7, 5];
    return (t) => dots.forEach((d, n) => {
      const y = n % 8, j = Math.floor(n / 8) % 3, i = Math.floor(n / 24), since = t - i * PASSAGE, wave = Math.sin(t * (3 + i) + j * 2.1);
      const level = since < 0 ? 0 : i === 0 ? Math.max(j ? 0 : 1, start[j] * (1 - Math.max(0, since - 0.4) / 0.9))
        : i === 3 ? Math.min(since * 14, 6.2 + Math.abs(Math.sin(t * 6.6 + j * 0.9)) * 1.9) : Math.min(since * 6, [0, 1.6, 3.4][i] + wave * 0.6);
      set(d, 'fill', y < Math.round(level) ? FOULE[i] : VIDE);
    });
  },
};

/* ---------- Hip-hop ---------- */

/** Une pizza posée sur la platine : elle tourne comme un disque, le DJ la rattrape. */
const pizza: Anim = {
  svg: () => wrap(346, 300, circle(160, 150, 146, INK) + times(5, (i) => '<circle cx="160" cy="150" r="' + (139 - i * 7) + '" fill="none" stroke="#3a3d40" stroke-width="1.5"/>') +
    '<g class="tour">' + circle(160, 150, 100, '#c9702a') + circle(160, 150, 88, YELLOW) + times(6, (i) => { const a = i * TAU / 6; return '<path d="M160 150L' + f1(160 + Math.cos(a) * 99) + ' ' + f1(150 + Math.sin(a) * 99) + '" stroke="#c9702a" stroke-width="3"/>'; }) +
    [[118, 118], [160, 92], [205, 122], [204, 178], [160, 208], [116, 180], [140, 146], [184, 152]].map(([x, y]) => circle(x, y, 11, RED)).join('') + circle(138, 190, 5, '#3f8f4f') + circle(182, 116, 5, '#3f8f4f') + circle(122, 148, 5, '#3f8f4f') + '</g>' + circle(160, 150, 5, INK) +
    '<g class="bras">' + circle(318, 32, 17, INK) + '<path d="M318 32L300 150L236 206" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M318 32L300 150L236 206" fill="none" stroke="' + LIGHT + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' + rect(222, 196, 26, 20, RED, 4) + '</g>'),
  move: (el) => {
    const tour = one(el, '.tour'), bras = one(el, '.bras');
    return (t) => {
      const c = t % 4, scratch = c > 3 ? Math.sin((c - 3) * TAU * 2) * 34 : 0; // toutes les 4 s, un scratch
      tr(tour, 'rotate(' + f1((Math.floor(t / 4) * 3 + Math.min(c, 3)) * 120 + scratch) + ' 160 150)');
      tr(bras, 'rotate(' + f1(Math.sin(t * 2.2) * 1.4) + ' 318 32)');
    };
  },
};

/** La voiture rebondit sur la basse ; trois têtes marquent le rythme. */
const voiture: Anim = {
  svg: () => wrap(346, 300, '<g class="caisse"><g class="tetes">' + [['#c98a5b', 118], ['#8a5a3a', 168], ['#a06a44', 222]].map(([c, x]) => circle(+x, 118, 17, String(c), 'tete')).join('') + '</g>' +
    '<path fill-rule="evenodd" d="M14 196v-34q0-14 15-17l42-8 32-42q7-9 19-9h104q12 0 20 8l42 44 30 5q16 3 16 18v35q0 8-8 8H22q-8 0-8-8zM92 137h62V98h-31q-6 0-10 5zM166 137h88l-32-36q-3-3-8-3h-48z" fill="' + RED + '"/>' +
    rect(14, 176, 320, 5, INK) + rect(316, 154, 18, 13, YELLOW, 4) + rect(14, 154, 12, 13, ORANGE, 3) + rect(170, 148, 22, 5, INK, 2) + '</g>' +
    [88, 262].map((x) => circle(x, 206, 33, INK) + circle(x, 206, 15, LIGHT) + '<g class="roue" data-x="' + x + '">' + rect(x - 2, 193, 4, 26, INK) + rect(x - 13, 204, 26, 4, INK) + '</g>').join('') +
    times(8, (i) => rect(i * 60 - 60, 256, 34, 6, YELLOW, 3, 'trait')) + times(3, (i) => '<path class="son" d="M' + (150 - i * 16) + ' ' + (56 - i * 12) + 'q' + (22 + i * 16) + ' -' + (14 + i * 8) + ' ' + (44 + i * 32) + ' 0" fill="none" stroke="' + YELLOW + '" stroke-width="7" stroke-linecap="round"/>')),
  move: (el) => {
    const caisse = one(el, '.caisse'), tetes = all(el, '.tete'), roues = all(el, '.roue'), traits = all(el, '.trait'), sons = all(el, '.son');
    return (t) => {
      const beat = t * 1.85, hit = Math.exp(-(beat % 1) * 5);
      tr(caisse, 'translate(0 ' + f1(-9 * hit) + ') rotate(' + f1(Math.sin(beat * Math.PI) * 1.2) + ' 174 200)');
      tetes.forEach((h, i) => tr(h, 'translate(' + f1(Math.sin(beat * Math.PI + i) * 4) + ' ' + f1(-8 * Math.exp(-((beat + i * .33) % 1) * 4)) + ')'));
      roues.forEach((r) => tr(r, 'rotate(' + f1(t * 260 % 360) + ' ' + r.dataset.x + ' 206)'));
      traits.forEach((r) => tr(r, 'translate(' + f1(-(t * 150 % 60)) + ' 0)'));
      sons.forEach((s, i) => set(s, 'opacity', (clamp(1.4 - Math.abs((beat * 1.5) % 4 - i - .5))).toFixed(2)));
    };
  },
};

const RIMES = [150, 190, 120, 176, 140, 186];
/** Les rimes s'écrivent ligne après ligne, puis la page se tourne. */
const carnet: Anim = {
  svg: () => wrap(346, 300, '<g transform="rotate(-5 173 150)">' + rect(62, 20, 230, 270, INK, 12) + rect(54, 12, 230, 270, '#fffaf0', 12) + times(9, (i) => rect(72 + i * 23, 4, 7, 22, INK, 3.5)) +
    RIMES.map((w, i) => rect(78, 82 + i * 34, 184, 2, '#d9cfbd') + '<path class="rime" pathLength="100" stroke-dasharray="100 100" d="M80 ' + (72 + i * 34) + times(Math.floor(w / 13), (k) => 'q3.2 -' + (9 + (k * 7 + i * 3) % 9) + ' 6.5 0t6.5 0') + '" fill="none" stroke="' + (i % 2 ? RED : INK) + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>').join('') +
    '<g class="stylo"><path d="M0 0L10 -20L74 -108L92 -95L28 -7z" fill="' + INK + '"/><path d="M0 0L10 -20L28 -7z" fill="' + YELLOW + '"/></g></g>'),
  move: (el) => {
    const rimes = all(el, '.rime'), stylo = one(el, '.stylo');
    return (t) => {
      const p = Math.min(6, (t % 7.4) / 1.05), n = Math.min(5, Math.floor(p)), u = p >= 6 ? 1 : p - n;
      rimes.forEach((r, i) => set(r, 'stroke-dashoffset', f1(100 * (1 - (i < n ? 1 : i === n ? u : 0)))));
      tr(stylo, 'translate(' + f1(80 + u * RIMES[n]) + ' ' + f1(72 + n * 34 - Math.abs(Math.sin(t * 17)) * 6) + ')');
    };
  },
};

/* ---------- Funk ---------- */

const PIEDS = [30, 100, 173, 246, 316];
/** Les projecteurs s'éteignent un à un : il ne reste que le micro du milieu. */
const scene: Anim = {
  svg: () => wrap(346, 300, PIEDS.map((x, i) => '<path class="lum" d="M' + x + ' 0L' + (x - 34) + ' 262H' + (x + 34) + 'z" fill="' + YELLOW + '" opacity="' + (i === 2 ? .9 : .08) + '"/>').join('') + rect(-60, 262, 466, 6, PAPER) +
    PIEDS.map((x, i) => '<g class="pied">' + rect(x - 2.5, i === 2 ? 122 : 142, 5, i === 2 ? 136 : 116, i === 2 ? INK : GREY) + rect(x - 16, 256, 32, 6, i === 2 ? INK : GREY, 3) + rect(x - 10, i === 2 ? 92 : 112, 20, 34, i === 2 ? RED : GREY, 10) + '</g>').join('')),
  move: (el) => {
    const lum = all(el, '.lum'), order = [1, 3, 9, 0, 2]; // ordre d'extinction ; celui du milieu ne s'éteint pas
    return (t) => lum.forEach((l, i) => {
      if (i === 2) { set(l, 'opacity', (.86 + Math.sin(t * 2.4) * .08).toFixed(2)); return; }
      const c = t % 7, off = .7 + order[i] * .8, flick = c > off - .3 && c < off ? (Math.floor(c * 24) % 2 ? .25 : .9) : c < off ? .85 : .06;
      set(l, 'opacity', c > 6.6 ? .06 + (c - 6.6) * 1.9 + '' : flick + '');
    });
  },
};

/** Le jet file entre les nuages. */
const jet: Anim = {
  svg: () => wrap(346, 300, times(5, (i) => '<g class="nuage">' + rect(20 + i * 86, [40, 210, 100, 252, 20][i], [90, 120, 70, 96, 110][i], 26, '#eaf2ff', 13) + rect(44 + i * 86, [24, 194, 86, 236, 6][i], [44, 60, 34, 46, 52][i], 30, '#eaf2ff', 15) + '</g>') +
    '<g class="avion"><path d="M36 152q-10-2-14-12L4 92h26l30 34h176q50 0 86 24 8 6 0 10-28 14-86 14H84q-34 0-48-22z" fill="#fbfbfb"/><path d="M84 174h152q58 0 86-14l-2 4q-28 18-84 18H92q-20 0-30-10z" fill="' + RED + '"/><path d="M178 160l-74 66h34l104-62z" fill="' + INK + '"/>' + rect(66, 106, 62, 22, INK, 11) +
    times(5, (i) => circle(150 + i * 24, 143, 6.5, INK)) + '<path d="M276 134q22 4 34 12h-30q-6 0-6-6z" fill="' + INK + '"/><path class="flamme" d="M66 109v16L34 117z" fill="' + ORANGE + '"/></g>', false),
  move: (el) => {
    const nuages = all(el, '.nuage'), avion = one(el, '.avion'), flamme = one(el, '.flamme');
    return (t) => {
      nuages.forEach((n, i) => { const x0 = 20 + i * 86, w = 620, x = ((x0 - t * (70 + i % 3 * 55)) % w + w) % w - 180; tr(n, 'translate(' + f1(x - x0) + ' 0)'); });
      const arrive = 1 - ease(t / .9);
      tr(avion, 'translate(' + f1(-330 * arrive + Math.sin(t * 1.3) * 8) + ' ' + f1(Math.sin(t * 1.9) * 10 + 60 * arrive) + ') rotate(' + f1(-6 + Math.sin(t * 1.5) * 2.2) + ' 170 150)');
      tr(flamme, 'translate(66 0) scale(' + (1 + Math.sin(t * 38) * .3).toFixed(2) + ' 1) translate(-66 0)');
    };
  },
};

/** Le micro crache, les ondes sortent en rythme. */
const micro: Anim = {
  svg: () => wrap(346, 300, times(4, (i) => { const r = 78 + i * 38; return '<path class="onde" d="M' + f1(140 + r * Math.cos(-1.35)) + ' ' + f1(120 + r * Math.sin(-1.35)) + 'A' + r + ' ' + r + ' 0 0 1 ' + f1(140 + r * Math.cos(.5)) + ' ' + f1(120 + r * Math.sin(.5)) + '" fill="none" stroke="' + PAPER + '" stroke-width="' + (13 - i * 2) + '" stroke-linecap="round"/>'; }) +
    '<g class="mic"><g transform="rotate(38 140 120)">' + '<path d="M118 160h44l-11 150h-22z" fill="' + INK + '"/>' + rect(104, 146, 72, 20, YELLOW, 6) + '<rect x="100" y="62" width="80" height="88" rx="40" fill="' + INK + '"/>' + times(4, (i) => rect(106, 82 + i * 15, 68, 4, GREY, 2)) + times(3, (i) => rect(118 + i * 20, 68, 4, 76, GREY, 2)) + '</g></g>'),
  move: (el) => {
    const ondes = all(el, '.onde'), mic = one(el, '.mic');
    return (t) => {
      const beat = t * 1.8, hit = Math.exp(-(beat % 1) * 4);
      tr(mic, 'rotate(' + f1(Math.sin(beat * Math.PI) * 7) + ' 90 260) translate(' + f1(-6 * hit) + ' ' + f1(4 * hit) + ')');
      ondes.forEach((o, i) => { const c = (beat * 1.4 - i * .3) % 1.4; set(o, 'opacity', (c < 0 ? 0 : clamp(1.25 - c * 1.2)).toFixed(2)); });
    };
  },
};

/* ---------- Rock ---------- */

/** Le petit ampli vert : le haut-parleur pousse, les boutons montent. */
const ampli: Anim = {
  svg: () => wrap(346, 300, '<g class="boite">' + rect(120, 6, 106, 30, INK, 12) + rect(134, 18, 78, 24, '#efe4cf', 6) + rect(36, 28, 274, 256, '#24643a', 18) + rect(36, 28, 274, 248, '#3f9a5a', 18) + rect(56, 48, 234, 40, '#efe4cf', 6) + times(4, (i) => knob(86 + i * 40, 68, 13, -60 + i * 40)) + circle(262, 68, 7, RED, 'temoin') +
    rect(56, 100, 234, 158, '#24643a', 8) + '<g class="hp">' + circle(173, 179, 70, INK) + circle(173, 179, 58, '#3a3d40') + circle(173, 179, 42, '#55595c') + circle(173, 179, 20, INK) + '</g></g>'),
  move: (el) => {
    const hp = one(el, '.hp'), ks = all(el, '.k'), temoin = one(el, '.temoin'), boite = one(el, '.boite');
    return (t) => {
      const riff = [1, 0, .8, 1, 1, 0, 0, 0][Math.floor(t * 5) % 8], s = 1 + riff * (.05 + Math.sin(t * 60) * .035);
      tr(hp, 'translate(173 179) scale(' + s.toFixed(3) + ') translate(-173 -179)');
      tr(boite, 'translate(' + f1(riff * Math.sin(t * 55) * 1.6) + ' 0)');
      ks.forEach((k, i) => tr(k, 'rotate(' + f1(-130 + 250 * ease(t / 3 - i * .15) + Math.sin(t * 3 + i) * 6) + ')'));
      set(temoin, 'fill', riff ? RED : '#8c2a1a');
    };
  },
};

const FENTES = [[96, 70, 150, 132], [250, 84, 196, 130], [92, 232, 146, 176], [248, 236, 194, 178]];
/** La lame passe quatre fois, le cône se fend, puis tout se met à vibrer. */
const lame: Anim = {
  svg: () => wrap(346, 300, '<g class="cone">' + circle(173, 154, 140, INK) + circle(173, 154, 122, '#3a3d40') + circle(173, 154, 92, '#4a4e51') + circle(173, 154, 60, '#5b6063') + circle(173, 154, 34, INK) +
    FENTES.map(([a, b, c, d]) => '<path class="fente" pathLength="100" stroke-dasharray="100 100" d="M' + a + ' ' + b + 'L' + ((a + c) / 2 + 6) + ' ' + ((b + d) / 2 - 7) + 'L' + c + ' ' + d + '" fill="none" stroke="' + RED + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>').join('') + '</g>' +
    '<g class="lame" transform="translate(250 70)"><path fill-rule="evenodd" d="M-6 -44h84v9q-9 3-9 9t9 9v34q-9 3-9 9t9 9v9H-6v-9q9-3 9-9t-9-9v-34q9-3 9-9t-9-9zM30 -30h12v14q6 3 6 10t-6 10v14H30V4q-6-3-6-10t6-10z" fill="#fbfbfb" stroke="' + INK + '" stroke-width="3"/></g>'),
  move: (el) => {
    const cone = one(el, '.cone'), fentes = all(el, '.fente'), l = one(el, '.lame');
    return (t) => {
      const c = t % 7.5, n = Math.floor(c / .75), u = clamp((c % .75) / .5), cut = n < 4;
      fentes.forEach((f, i) => set(f, 'stroke-dashoffset', f1(100 * (1 - (i < n ? 1 : i === n ? u : 0)))));
      const [a, b, x, y] = FENTES[Math.min(3, n)], out = cut ? 0 : ease((c - 3) / .5);
      tr(l, 'translate(' + f1(a + (x - a) * (cut ? u : 1) + out * 190) + ' ' + f1(b + (y - b) * (cut ? u : 1) + 10 - out * 130) + ') rotate(' + f1(cut ? -20 : -20 + out * 80) + ')');
      const v = cut || c < 3.3 ? 0 : [1, 0, .8, 1, 1, 0, 0, 0][Math.floor(c * 5) % 8];
      tr(cone, 'translate(' + f1(173 + Math.sin(t * 70) * 3 * v) + ' 154) scale(' + (1 + v * (.04 + Math.sin(t * 50) * .03)).toFixed(3) + ') translate(-173 -154)');
    };
  },
};

const RANGS = [5, 4, 3, 2, 1];
/** Le disque grimpe au hit-parade, marche après marche. */
const hitparade: Anim = {
  svg: () => wrap(346, 300, RANGS.map((r, i) => rect(6 + i * 68, 250 - i * 40, 62, 60 + i * 40, r === 1 ? YELLOW : '#3a4a72', 6, 'marche') + '<text x="' + (37 + i * 68) + '" y="' + (286 - i * 40) + '" text-anchor="middle" font-size="26" font-weight="700" font-family="Space Grotesk" fill="' + (r === 1 ? INK : PAPER) + '">' + r + '</text>').join('') +
    '<g class="disque" transform="translate(309 58)">' + circle(0, 0, 30, INK) + '<circle r="24" fill="none" stroke="#4a4e51" stroke-width="1.5"/><circle r="19" fill="none" stroke="#4a4e51" stroke-width="1.5"/>' + circle(0, 0, 12, RED) + '<g class="tour">' + rect(-1.5, -11, 3, 8, PAPER) + '</g></g>'),
  move: (el) => {
    const d = one(el, '.disque'), tour = one(el, '.tour'), m = all(el, '.marche');
    return (t) => {
      const c = t % 7, k = Math.min(4, Math.floor(c / .8)), u = k < 4 ? clamp((c % .8) / .5) : 0, i = k + u;
      const saut = u ? Math.sin(u * Math.PI) * 34 : k === 4 ? Math.abs(Math.sin((c - 3.2) * 5)) * 14 : 0;
      tr(d, 'translate(' + f1(37 + i * 68) + ' ' + f1(220 - i * 40 - 2 - saut) + ')');
      tr(tour, 'rotate(' + f1(t * 300 % 360) + ')');
      set(m[4], 'fill', k === 4 && Math.floor(t * 6) % 2 ? '#fff0b8' : YELLOW);
    };
  },
};

/* ---------- Jazz ---------- */

const RANGEES = 8, PAR_RANG = 14, SIEGES = RANGEES * PAR_RANG;
/** La salle se remplit fauteuil après fauteuil, jusqu'au dernier. */
const salle: Anim = {
  svg: () => wrap(346, 260, times(SIEGES, (n) => { const y = Math.floor(n / PAR_RANG), x = n % PAR_RANG - 6.5; return '<g transform="translate(' + f1(173 + x * (20 + y * .8)) + ' ' + f1(20 + y * 28 - x * x * .45 + 10) + ')">' + rect(-8, -8, 16, 18, YELLOW, 5, 'siege') + '</g>'; })),
  move: (el) => {
    const s = all(el, '.siege');
    return (t) => s.forEach((r, n) => {
      const since = t - .15 - ((n * 47) % SIEGES) / SIEGES * 3.2, on = since > 0; // 47 et 112 premiers entre eux : chaque fauteuil a son tour
      set(r, 'fill', on ? (n * 29) % 11 ? YELLOW : RED : '#55301a');
      tr(r, 'translate(0 ' + f1(on ? -10 * Math.exp(-since * 6) - (t > 4 ? Math.max(0, Math.sin(t * 5 - n * .35)) * 3 : 0) : 0) + ')');
    });
  },
};

/** Il pleut ; le petit piano attend, une touche coincée après l'autre. */
const pluie: Anim = {
  svg: () => wrap(346, 300, times(44, (i) => '<path class="goutte" d="M' + ((i * 71) % 420 - 20) + ' ' + ((i * 113) % 560 - 130) + 'l-7 26" stroke="' + (i % 3 ? '#eef5f8' : '#4d7384') + '" stroke-width="4" stroke-linecap="round"/>') +
    '<g class="piano">' + '<path d="M96 122L250 44q8-4 12 4l4 12L110 138z" fill="' + INK + '"/>' + rect(214, 66, 5, 70, INK) + '<path d="M66 136h206q16 0 16 14v34H66z" fill="' + INK + '"/>' + rect(48, 162, 62, 12, INK, 3) + rect(50, 156, 56, 8, '#fbfbfb') + times(3, (i) => rect(62 + i * 14, 155, 6, 5, INK)) + [76, 160, 266].map((x) => '<path d="M' + x + ' 184h14l-3 62h-8z" fill="' + INK + '"/>' + circle(x + 7, 250, 6, INK)).join('') + rect(116, 184, 4, 46, INK) + rect(106, 228, 24, 5, RED, 2, 'pedale') + '</g>' + rect(-120, 257, 586, 6, INK)),
  move: (el) => {
    const g = all(el, '.goutte'), piano = one(el, '.piano'), pedale = one(el, '.pedale');
    return (t) => {
      g.forEach((d, i) => { const y0 = (i * 113) % 560 - 130, y = (y0 + 160 + t * (300 + i % 4 * 60)) % 620 - 160; tr(d, 'translate(' + f1((y0 - y) * .27) + ' ' + f1(y - y0) + ')'); });
      const c = t % 2.4, toc = c < .5 ? Math.sin(c * 40) * Math.exp(-c * 7) : 0;
      tr(piano, 'rotate(' + f1(toc * 1.6) + ' 170 250)');
      tr(pedale, 'translate(0 ' + f1(c < .25 ? 6 : 0) + ') rotate(' + (c < .25 ? 10 : 0) + ' 118 230)');
    };
  },
};

const BLANCHES = 14, GAUCHE = [4, 6, 8, 6, 5, 7, 8, 7], DROITE = [9, -1, -1, 8, -1, 9, 7, -1, 9, -1, 8, 9];
/** Seul le milieu du clavier joue : la main gauche tourne en boucle, les bords restent muets. */
const clavier: Anim = {
  svg: () => wrap(346, 210, rect(-60, 0, 466, 26, RED) + times(BLANCHES, (i) => rect(i * 25 - 2, 26, 23, 170, i < 4 || i > 9 ? '#55595c' : PAPER, 4, 'bl')) + times(BLANCHES - 1, (i) => [2, 6, 9].includes(i) ? '' : rect(15 + i * 25, 26, 14, 104, i < 3 || i > 9 ? '#2a2c2e' : INK, 3))),
  move: (el) => {
    const bl = all(el, '.bl');
    return (t) => {
      const g = GAUCHE[Math.floor(t * 5) % GAUCHE.length], d = DROITE[Math.floor(t * 2.5) % DROITE.length], mute = i4(t);
      bl.forEach((k, i) => {
        const off = i < 4 || i > 9, on = i === g || i === d;
        set(k, 'fill', off ? '#55595c' : i === g ? ORANGE : i === d ? YELLOW : PAPER);
        tr(k, 'translate(0 ' + (on ? 8 : off && i === mute ? 3 : 0) + ')');
      });
    };
  },
};
/** Touche muette qu'on essaie de temps en temps. */
const i4 = (t: number): number => (t % 3 < .2 ? [1, 12, 2, 11][Math.floor(t / 3) % 4] : -1);

/* ---------- Chanson française ---------- */

const vague = (y: number, a: number, ph: number): string => { let d = 'M-60 ' + f1(y); for (let x = -60; x <= 406; x += 12) d += 'L' + x + ' ' + f1(y + Math.sin(x / 30 + ph) * a); return d; };
/** L'eau ondule, une bouée dérive, le soleil se reflète. */
const piscine: Anim = {
  svg: () => wrap(346, 300, circle(270, 62, 44, YELLOW, 'soleil') + '<path class="eau" d="' + vague(130, 7, 0) + 'V420H-60z" fill="#d9f4ef"/>' + times(4, (i) => '<path class="ride" d="' + vague(166 + i * 38, 6, i) + '" fill="none" stroke="#4fb8b0" stroke-width="7" stroke-linecap="round"/>') +
    '<g class="bouee"><circle cx="118" cy="140" r="34" fill="none" stroke="' + RED + '" stroke-width="22"/><circle cx="118" cy="140" r="34" fill="none" stroke="#fbfbfb" stroke-width="22" stroke-dasharray="26.7 26.7"/></g>' +
    '<path d="M286 250V96q0-18 16-18M326 250V96q0-18 16-18" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' + times(3, (i) => rect(286, 140 + i * 34, 40, 7, INK, 3)), true),
  move: (el) => {
    const eau = one(el, '.eau'), rides = all(el, '.ride'), bouee = one(el, '.bouee'), soleil = one(el, '.soleil');
    return (t) => {
      set(eau, 'd', vague(130, 7, t * 1.8) + 'V420H-60z');
      rides.forEach((r, i) => set(r, 'd', vague(166 + i * 38, 5 + i, t * (1.3 + i * .3) * (i % 2 ? -1 : 1) + i)));
      tr(bouee, 'translate(' + f1(Math.sin(t * .5) * 34) + ' ' + f1(Math.sin(t * 1.8 + 3.9) * 7) + ') rotate(' + f1(Math.sin(t * .9) * 22) + ' 118 140)');
      set(soleil, 'r', f1(44 + Math.sin(t * 2) * 2.5));
    };
  },
};

const TOURS = [[-40, 120], [12, 170], [62, 96], [108, 140], [236, 128], [284, 182], [334, 110]];
const heure = (h: number): [string, string] => ['rotate(' + f1(h * 30) + ' 173 96)', 'rotate(' + f1(h * 360 % 360) + ' 173 96)'];
/** Les aiguilles filent de 1 h à 5 h ; New York s'éteint, une seule fenêtre reste allumée. */
const nuit: Anim = {
  svg: () => wrap(346, 300, TOURS.map(([x, h], n) => rect(x, 300 - h, 46, h + 60, '#0f1830') + times(Math.floor(h / 24), (r) => times(3, (c) => rect(x + 7 + c * 12, 310 - h + r * 24, 8, 12, n === 4 && r === 1 && c === 1 ? RED : (n * 5 + r * 3 + c) % 4 ? '#0f1830' : YELLOW, 1, 'fen')))).join('') +
    circle(173, 96, 84, PAPER) + times(12, (i) => '<g transform="rotate(' + i * 30 + ' 173 96)">' + rect(171, 20, 4, i % 3 ? 8 : 15, INK, 2) + '</g>') +
    '<g class="h" transform="' + heure(5)[0] + '">' + rect(169, 52, 8, 50, INK, 4) + '</g><g class="m">' + rect(170.5, 32, 5, 70, RED, 2.5) + '</g>' + circle(173, 96, 8, INK), true),
  move: (el) => {
    const h = one(el, '.h'), m = one(el, '.m'), fen = all(el, '.fen'), seule = fen.findIndex((x) => x.getAttribute('fill') === RED);
    return (t) => {
      const c = t % 8, u = ease(c / 6), [a, b] = heure(1 + u * 4);
      tr(h, a); tr(m, b);
      fen.forEach((w, i) => set(w, 'fill', i === seule ? RED : (i * 37) % 100 > 12 + u * 92 ? YELLOW : '#0f1830'));
    };
  },
};

const ETOILES = 26;
/** Mars tourne sur elle-même, une petite lune passe devant. */
const mars: Anim = {
  svg: () => wrap(346, 300, times(ETOILES, (i) => circle((i * 97) % 440 - 47, (i * 61) % 300, i % 4 ? 2 : 3.4, PAPER, 'et')) + '<defs><clipPath id="hj-mars"><circle cx="173" cy="152" r="104"/></clipPath></defs>' + circle(173, 152, 104, RED) +
    '<g clip-path="url(#hj-mars)"><g class="sol">' + [0, 300].map((o) => [[60, 100, 24], [120, 200, 34], [190, 120, 18], [232, 190, 26], [290, 92, 20], [330, 168, 14]].map(([x, y, r]) => circle(x + o - 20, y, r, '#c22a10')).join('')).join('') + '</g><path d="M173 48a104 104 0 0 1 0 208a140 140 0 0 0 0 -208z" fill="#0b0b12" opacity=".28"/></g>' +
    circle(300, 120, 13, YELLOW, 'lune'), true),
  move: (el) => {
    const et = all(el, '.et'), sol = one(el, '.sol'), lune = one(el, '.lune');
    return (t) => {
      et.forEach((e, i) => set(e, 'opacity', (.45 + Math.sin(t * (1.5 + i % 5 * .6) + i) * .45).toFixed(2)));
      tr(sol, 'translate(' + f1(-(t * 26 % 300)) + ' 0)');
      const a = t * .9, devant = Math.sin(a) > 0;
      tr(lune, 'translate(' + f1(173 + Math.cos(a) * 150 - 300) + ' ' + f1(152 + Math.sin(a) * 34 - Math.cos(a) * 26 - 120) + ')');
      // La lune passe devant puis derrière la planète.
      set(lune, 'opacity', !devant && Math.abs(Math.cos(a) * 150) < 100 ? '0' : '1');
    };
  },
};

export const DESSINS = { tb303, knob: bouton, floor, pizza, voiture, carnet, scene, jet, micro, ampli, lame, hitparade, salle, pluie, clavier, piscine, nuit, mars } satisfies Record<string, Anim>;
export type Dessin = keyof typeof DESSINS;
