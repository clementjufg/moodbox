import { all, type Anim, BLUE, circle, clamp, CREAM, drop, ease, f1, g, GREEN, GREY, hit, INK, knob, label, LIGHT, line, move, NIGHT, note, one, ORANGE, PAPER, path, PINK, rect, RED, set, show, TAU, times, tr, trace, TRACE, vinyl, wave, WHITE, WOOD, wrap, YELLOW } from './dessins-outils';

/* ---------- House : Move Your Body ---------- */

const TAMPON = rect(-16, -96, 32, 60, WOOD, 14) + circle(0, -98, 24, WOOD) + rect(-42, -40, 84, 24, INK, 5) + rect(-36, -16, 72, 14, RED, 3);
/** Le tampon s'abat en rythme ; à chaque coup, le timbre devient une note. */
const tampon: Anim = {
  svg: () => wrap(346, 300, rect(16, 128, 314, 172, CREAM, 8) + line('M20 134L173 226L326 134', '#c9b995', 5) + rect(226, 146, 84, 74, WHITE, 4, 'timbre') + times(3, (i) => line('M44 ' + (232 + i * 20) + 'h' + [130, 100, 70][i], '#c9b995', 6)) +
    g('note', note(INK), move(262, 200)) + g('tampon', TAMPON, move(268, 96, 0, .8))),
  move: (el) => {
    const s = one(el, '.tampon'), n = one(el, '.note'), b = one(el, '.timbre');
    return (t) => {
      const c = t % 1.5, down = c < .22 ? (c / .22) ** 3 : c < .36 ? 1 : 1 - ease((c - .36) / .5);
      tr(s, move(268, 96 + down * 98, down > .98 ? 0 : Math.sin(t * 2) * 5, .8));
      const u = c < .24 ? 1 : 0, up = clamp((c - .4) / 1);
      show(n, u ? 0 : 1 - up * up); tr(n, move(262 - Math.sin(up * 5) * 26, 200 - up * 190, Math.sin(up * 6) * 14, 1 + up * .5));
      set(b, 'fill', c > .22 && c < .5 ? YELLOW : WHITE);
    };
  },
};
/** Le métronome se traîne, puis s'emballe jusqu'à faire un éventail. */
const metronome: Anim = {
  svg: () => wrap(346, 300, path('M130 30h86l54 262H76z', WOOD) + path('M142 52h62l26 150H116z', CREAM) + times(6, (i) => rect(166, 66 + i * 21, 14, 4, INK)) + times(7, (i) => g('trace', rect(-3, -196, 6, 200, RED, 3), move(173, 226, (i - 3) * 13))) +
    g('bras', rect(-3.5, -206, 7, 212, INK, 3) + path('M-17 -150h34l-7 34h-20z', RED), move(173, 226, -24)) + rect(66, 218, 214, 74, '#6b3614', 8) + circle(173, 254, 13, YELLOW)),
  move: (el) => {
    const b = one(el, '.bras'), tr7 = all(el, '.trace');
    return (t) => {
      const c = t % 9, ph = c < 4 ? c * 2 : 8 + (c - 4) * 2 + Math.min(c - 4, 3) ** 3 * 1.6 + Math.max(0, c - 7) * 43, v = ease((c - 5) / 1.6) * (1 - ease((c - 8.4) / .6));
      tr(b, move(173, 226, Math.sin(ph) * 39));
      tr7.forEach((x, i) => show(x, v * (.22 + .16 * Math.abs(Math.sin(t * 23 + i)))));
    };
  },
};
/** Le disque sort de sa pochette ; un tampon y laisse une couronne. */
const couronne: Anim = {
  svg: () => wrap(346, 300, g('disque', vinyl(98, RED), move(216, 172)) + rect(20, 62, 218, 222, YELLOW, 4) + g('couronne', path('M-58 34L-66 -34L-30 -4L0 -50L30 -4L66 -34L58 34z', INK) + rect(-58, 42, 116, 12, INK, 3) + circle(0, -52, 8, INK) + circle(-66, -36, 7, INK) + circle(66, -36, 7, INK), move(129, 172)) +
    g('tampon', rect(-20, -120, 40, 70, WOOD, 16) + circle(0, -122, 28, WOOD) + rect(-72, -52, 144, 36, INK, 6) + rect(-64, -16, 128, 14, RED, 3), move(129, 30))),
  move: (el) => {
    const d = one(el, '.disque'), k = one(el, '.couronne'), s = one(el, '.tampon');
    return (t) => {
      const c = t % 5, sort = ease((c - 1.5) / .8) * (1 - ease((c - 4.4) / .5)), down = c < .7 ? 0 : c < .95 ? ((c - .7) / .25) ** 3 : c < 1.15 ? 1 : 1 - ease((c - 1.15) / .4);
      tr(d, move(140 + sort * 98, 172, sort * 60 + t * 90));
      show(k, c > .93 ? 1 - ease((c - 4.6) / .3) : 0); tr(k, move(129, 172, 0, 1 + .12 * Math.exp(-Math.max(0, c - 1.15) * 6)));
      tr(s, move(129, 60 + down * 160)); show(s, c < 1.15 ? ease(c / .3) : 1 - ease((c - 1.15) / .35));
    };
  },
};

/* ---------- Techno : Chime ---------- */

const MARCHES = 'M-60 300V262H0V226H50V190H100V154H150V118H200V82H250V46H300V10H420V300z';
/** Sous l'escalier, la porte s'entrouvre : lumière et notes. */
const placard: Anim = {
  svg: () => wrap(346, 300, path(MARCHES, '#55331d') + times(8, (i) => rect(i * 50 - 50, 262 - i * 36, 58, 8, ORANGE)) + rect(196, 146, 104, 154, YELLOW) + rect(212, 214, 72, 12, INK) + times(5, (i) => rect(218 + i * 13, 204, 9, 10, i % 2 ? RED : WHITE, 0, 'touche')) + rect(220, 176, 54, 20, INK, 3) + times(3, (i) => circle(232 + i * 15, 186, 4, RED)) +
    path('M196 146L110 300H196z', YELLOW, 'rai') + g('porte', rect(0, 0, 104, 154, CREAM) + rect(12, 14, 80, 54, '#d8c7a4', 2) + rect(12, 84, 80, 56, '#d8c7a4', 2) + circle(92, 78, 5, INK), 'translate(196 146) scale(.35 1)') + times(3, (i) => g('note', note([RED, WHITE, YELLOW][i]), move(150 - i * 40, 200 - i * 50)))),
  move: (el) => {
    const p = one(el, '.porte'), r = one(el, '.rai'), n = all(el, '.note'), k = all(el, '.touche');
    return (t) => {
      const o = .5 + .5 * ease(t / .8) * Math.sin(t * 1.1 - .3) * .8, v = clamp(o);
      tr(p, 'translate(196 146) skewY(' + f1(v * -7) + ') scale(' + (1 - v * .82).toFixed(3) + ' 1)');
      show(r, .15 + v * .5);
      n.forEach((x, i) => { const u = (t * .34 + i / 3) % 1; tr(x, move(214 - u * 200, 220 - u * 190 + Math.sin(u * 9 + i) * 14, Math.sin(t * 3 + i) * 14, .7 + u * .6)); show(x, Math.min(1, u * 8) * (1 - ease((u - .75) / .25))); });
      k.forEach((x, i) => tr(x, 'translate(0 ' + (Math.floor(t * 7) * 3 % 5 === i ? 4 : 0) + ')'));
    };
  },
};
const bobine = (): string => circle(0, 0, 31, WHITE) + times(6, (i) => '<rect x="-4" y="-31" width="8" height="12" fill="' + INK + '" transform="rotate(' + i * 60 + ')"/>') + circle(0, 0, 13, INK);
/** Les bobines tournent de plus en plus vite, puis s'arrêtent net. */
const cassette: Anim = {
  svg: () => wrap(346, 300, g('boite', rect(4, 40, 338, 220, INK, 16) + rect(24, 58, 298, 142, YELLOW, 8) + rect(24, 58, 298, 34, RED, 8) + line('M44 76H210', PAPER, 5) + rect(66, 104, 214, 78, INK, 38) + rect(140, 116, 66, 54, '#55331d', 4) + g('bob', bobine(), move(106, 143)) + g('bob', bobine(), move(240, 143)) +
    path('M72 260L88 214H258L274 260z', '#3a3d40') + circle(112, 242, 7, GREY) + circle(234, 242, 7, GREY)) ),
  move: (el) => {
    const b = all(el, '.bob'), k = one(el, '.boite');
    return (t) => {
      const c = t % 5.4, run = Math.min(c, 3.6), a = run ** 3 * 34, stop = c > 3.6 ? Math.exp(-(c - 3.6) * 4) * Math.sin((c - 3.6) * 24) : 0;
      b.forEach((x, i) => tr(x, move(i ? 240 : 106, 143, -(a + stop * 26))));
      tr(k, 'translate(0 ' + f1(stop * 12) + ') rotate(' + f1(stop * 2.4 + (c < 3.6 ? Math.sin(t * 40) * c * .12 : 0)) + ' 173 150)');
    };
  },
};
/** La prise débranchée se balance devant le clavier : tout est en playback. */
const prise: Anim = {
  svg: () => wrap(346, 300, rect(-60, 262, 466, 8, INK) + rect(0, 150, 346, 112, INK, 10) + times(6, (i) => knob(34 + i * 28, 172, 9, i * 50 - 120)) + rect(210, 160, 116, 24, GREEN, 3) + times(14, (i) => rect(12 + i * 23.1, 194, 20.6, 60, WHITE, 3, 'bl')) + times(13, (i) => [2, 6, 9].includes(i) ? '' : rect(27 + i * 23.1, 194, 13, 36, INK, 2)) +
    g('fil', line('M0 -260C-60 -190 50 -120 0 -40', RED, 9) + rect(-26, -44, 52, 46, RED, 12) + rect(-17, 0, 8, 26, LIGHT, 2) + rect(9, 0, 8, 26, LIGHT, 2), move(173, 104))),
  move: (el) => {
    const f = one(el, '.fil'), bl = all(el, '.bl');
    return (t) => {
      const a = Math.sin(t * 2) * (12 + 14 * Math.exp(-t * .5));
      tr(f, 'translate(173 104) rotate(' + f1(a) + ' 0 -260) translate(0 ' + f1(-190 * drop(t / 1.3)) + ')');
      bl.forEach((k, i) => tr(k, 'translate(0 ' + ([4, 7, 9, 7][Math.floor(t * 5) % 4] === i ? 7 : 0) + ')'));
    };
  },
};

/* ---------- Trance : Sandstorm ---------- */

/** L'étiquette rebondit et perd un bout de son nom à chaque fois. */
const etiquette: Anim = {
  svg: () => wrap(346, 300, rect(-60, 286, 466, 6, INK) + times(3, (i) => g('bout', path('M-20 -12L16 -16L22 8L-12 16z', i % 2 ? ORANGE : RED), move(70 + i * 100, 40 + i * 14, i * 40))) + g('tag', rect(-120, -72, 240, 144, RED, 16) + rect(-120, -34, 240, 86, WHITE) + ['R', 'U', 'D', 'E'].map((c, i) => label(-74 + i * 49, 28, 58, INK, c)).join(''), move(173, 190, -5))),
  move: (el) => {
    const g0 = one(el, '.tag'), b = all(el, '.bout');
    return (t) => {
      const c = t % 1.1 / 1.1, n = Math.floor(t / 1.1), h = 4 * c * (1 - c), sq = Math.exp(-c * 14) * .16;
      tr(g0, move(173, 212 - h * 128, (n % 2 ? 1 : -1) * (6 - c * 12), 1 + sq, 1 - sq * 1.6));
      b.forEach((x, i) => { const u = c + i * .04, s = [-1, 1, .35][(i + n) % 3]; tr(x, move(173 + s * (90 + u * 120), 230 - Math.sin(clamp(u) * 2.6) * 150 + u * u * 110, u * 380 * s, .9)); show(x, 1.5 - u * 1.4); });
    };
  },
};
/** Les idées de titre s'empilent, puis la feuille finit en boule. */
const brouillon: Anim = {
  svg: () => wrap(346, 300, g('feuille', rect(-104, -138, 208, 276, WHITE, 5) + times(7, (i) => line('M-80 ' + (-104 + i * 34) + times([9, 6, 8, 5, 9, 7, 4][i], (k) => 'q4 -' + (10 + (k * 5 + i) % 9) + ' 8 0t8 0'), INK, 4, 'l', TRACE) + line('M-84 ' + (-106 + i * 34) + 'h' + [150, 104, 136, 90, 150, 120, 74][i], RED, 5, 'rature', TRACE)), move(173, 150, -4)) +
    g('boule', path('M-44 -30L-14 -52L20 -46L50 -20L46 22L16 50L-22 46L-52 14z', WHITE) + line('M-44 -30L-8 -8L20 -46M-8 -8L46 22M-8 -8L-22 46M-52 14L-8 -8', '#c9b995', 4), move(173, 150)).replace('<g ', '<g opacity="0" ')),
  move: (el) => {
    const f = one(el, '.feuille'), b = one(el, '.boule'), l = all(el, '.l'), r = all(el, '.rature');
    return (t) => {
      const c = t % 7, w = clamp((c - 4.2) / .45), roll = Math.max(0, c - 4.8);
      l.forEach((x, i) => trace(x, clamp(c / .45 - i)));
      r.forEach((x, i) => trace(x, clamp((c - 3.25) / .12 - i)));
      tr(f, move(173, 150, -4 + w * 50, 1 - w * .7, 1 - w * .78)); show(f, w < 1 ? 1 : 0);
      tr(b, move(173 + roll * roll * 110, 150 + Math.min(98, roll * roll * 260), roll * 300)); show(b, w < 1 ? 0 : 1);
    };
  },
};
/** Le synthé s'allume, le sable s'échappe de son écran. */
const sable: Anim = {
  svg: () => wrap(346, 300, times(70, (i) => circle(173 + Math.cos(i * 2.4) * (30 + i * 2.2), 120 - i * 1.2 + Math.sin(i * 2.4) * 30, 2.2 + i % 4, i % 5 ? '#c98a3b' : RED, 'grain')) + rect(0, 150, 346, 132, INK, 12) + rect(112, 164, 122, 48, '#3a3d40', 4, 'ecran') + line('M124 188q12 -24 24 0t24 0t24 0t24 0', INK, 4) + times(3, (i) => knob(28 + i * 32, 188, 12, i * 60 - 90) + knob(254 + i * 32, 188, 12, 80 - i * 60)) +
    times(15, (i) => rect(12 + i * 21.6, 224, 19, 52, WHITE, 3))),
  move: (el) => {
    const gr = all(el, '.grain'), e = one(el, '.ecran');
    return (t) => {
      const on = t > .5 && !(t < .9 && Math.floor(t * 20) % 2), k = ease((t - .7) / 1.2);
      set(e, 'fill', on ? YELLOW : '#3a3d40');
      gr.forEach((x, i) => { const u = (t * .3 + i / 70) % 1, a = u * 9 + i * .7 + t, r = 14 + u * 170; tr(x, 'translate(' + f1(173 + Math.cos(a) * r - +x.getAttribute('cx')!) + ' ' + f1(168 - u * 210 + Math.sin(a) * r * .3 - +x.getAttribute('cy')!) + ')'); show(x, k * Math.min(1, u * 10) * (1.1 - u)); });
    };
  },
};

/* ---------- Disco : Le Freak ---------- */

const CORDON = (d: number): string => 'M52 196Q173 ' + f1(d) + ' 294 196';
/** La porte s'entrouvre, puis claque : le cordon en tremble. */
const porteClub: Anim = {
  svg: () => wrap(346, 300, rect(82, 10, 182, 276, YELLOW, 6) + rect(94, 22, 158, 264, '#ff8fd0', 0, 'dedans') + times(6, (i) => circle(116 + (i * 47) % 116, 50 + (i * 61) % 160, 8, [WHITE, YELLOW, BLUE][i % 3], 'eclat')) + g('porte', rect(0, 0, 158, 264, INK) + rect(16, 18, 126, 100, '#3a3d40', 3) + rect(16, 136, 126, 108, '#3a3d40', 3) + circle(140, 128, 8, YELLOW), 'translate(94 22)') +
    rect(-60, 286, 466, 6, PAPER) + [52, 294].map((x) => rect(x - 5, 190, 10, 96, YELLOW, 4) + circle(x, 184, 13, YELLOW) + rect(x - 20, 280, 40, 8, YELLOW, 4)).join('') + line(CORDON(264), RED, 15, 'cordon')),
  move: (el) => {
    const p = one(el, '.porte'), c0 = one(el, '.cordon'), e = all(el, '.eclat');
    return (t) => {
      const c = t % 3.6, o = c < 1.7 ? ease(c / 1.5) * .55 : c < 1.85 ? .55 * (1 - ((c - 1.7) / .15) ** 2) : 0, s = c > 1.85 ? Math.exp(-(c - 1.85) * 3) : 0;
      tr(p, 'translate(' + f1(94 + s * Math.sin(t * 60) * 3) + ' 22) skewY(' + f1(o * 9) + ') scale(' + (1 - o).toFixed(3) + ' 1)');
      set(c0, 'd', CORDON(264 + s * Math.sin(t * 26) * 46));
      e.forEach((x, i) => show(x, Math.sin(t * 9 + i * 2) > 0 ? 1 : .25));
    };
  },
};
const MANCHE = (n: number, c: string): string => rect(-19, -150, 38, 250, WOOD, 4) + times(6, (i) => rect(-19, -118 + i * 36, 38, 4, LIGHT)) + path('M-22 -150L-30 -196H30L22 -150z', INK) + path('M-58 84Q-84 130 -56 178Q0 208 56 178Q84 130 58 84Q36 104 19 82H-19Q-36 104 -58 84z', c) + rect(-24, 122, 48, 14, INK, 3) + times(n, (i) => line('M' + f1((i - (n - 1) / 2) * (30 / n)) + ' -150V160', WHITE, 2.2, 'corde'));
/** Guitare et basse crachent des éclairs. */
const eclairs: Anim = {
  svg: () => wrap(346, 300, [[40, 40], [286, 30], [150, 6], [214, 130], [20, 190]].map(([x, y], i) => g('eclair', path('M0 0L30 -8L18 20L40 16L-2 66L10 32L-10 34z', i % 2 ? YELLOW : WHITE), move(x, y))).join('') + g('gui', MANCHE(6, RED), move(112, 160, -9, .86)) + g('gui', MANCHE(4, BLUE), move(240, 160, 9, .86))),
  move: (el) => {
    const e = all(el, '.eclair'), gu = all(el, '.gui'), co = all(el, '.corde');
    return (t) => {
      const h = hit(t, 2);
      gu.forEach((x, i) => tr(x, move((i ? 240 : 112) + Math.sin(t * 50) * h * 2, 160 - h * 10, (i ? 9 : -9) * (1 + h * .5), .86)));
      co.forEach((x, i) => tr(x, 'translate(' + f1(Math.sin(t * (60 + i * 7)) * h * 3.5) + ' 0)'));
      e.forEach((x, i) => { const on = (Math.floor(t * 2) * 2 + i) % 5 < 2; show(x, on ? h * 1.6 : 0); });
    };
  },
};
const FACETTES = times(7, (r) => times(7, (c) => { const x = (c - 3) * 22, y = (r - 3) * 22; return x * x + y * y < 6200 ? rect(x - 10, y - 10, 20, 20, [LIGHT, WHITE, PINK, YELLOW, BLUE][(r * 3 + c * 2) % 5], 2, 'fac') : ''; }));
/** Le gros mot se retourne et devient une boule à facettes. */
const bulle: Anim = {
  svg: () => wrap(346, 300, g('carte', g('gros', path('M-140 -112H140Q156 -112 156 -96V62Q156 78 140 78H-20L-74 132L-66 78H-140Q-156 78 -156 62V-96Q-156 -112 -140 -112z', WHITE) + line('M-110 -20q20 -60 40 0t40 0t40 0t40 0t40 0', INK, 13) + line('M-100 30L-60 -50M-10 40L30 -60M60 30L104 -40', INK, 10)) + g('disco', rect(-2, -132, 4, 50, WHITE) + circle(0, 0, 90, INK) + FACETTES).replace('<g ', '<g opacity="0" '), move(173, 142))),
  move: (el) => {
    const c0 = one(el, '.carte'), a = one(el, '.gros'), b = one(el, '.disco'), f = all(el, '.fac');
    return (t) => {
      const c = t % 6, u = c < 1.6 ? 0 : c < 2.2 ? (c - 1.6) / .6 : c < 5.2 ? 1 : 1 - clamp((c - 5.2) / .6), sx = Math.max(.02, Math.abs(Math.cos(u * Math.PI)));
      tr(c0, move(173 + (u === 0 ? Math.sin(t * 46) * 2.5 : 0), 142, u === 0 ? Math.sin(t * 30) * 1.4 : 0, sx, 1));
      show(a, u < .5 ? 1 : 0); show(b, u < .5 ? 0 : 1);
      f.forEach((x, i) => show(x, .55 + .45 * Math.sin(t * 5 + i * 1.7)));
    };
  },
};

/* ---------- Soul : Ain't No Sunshine ---------- */

/** Un hublot s'ouvre sur une petite cuvette qui brille. */
const hublot: Anim = {
  svg: () => wrap(346, 300, times(4, (i) => g('nuage', rect(0, 0, 110, 26, WHITE, 13) + rect(26, -16, 54, 36, WHITE, 18), move(i * 120 - 30, [24, 270, 46, 286][i]))) + g('avion', rect(-80, 74, 520, 172, LIGHT) + rect(-80, 206, 520, 14, RED) + rect(-80, 74, 520, 6, WHITE) + [28, 318].map((x) => rect(x - 24, 106, 48, 74, NIGHT, 22) + rect(x - 24, 106, 48, 34, '#aeb4b8', 20)).join('') +
    '<defs><clipPath id="hj-hub"><rect x="103" y="88" width="140" height="112" rx="44"/></clipPath></defs>' + rect(95, 80, 156, 128, INK, 50) + '<g clip-path="url(#hj-hub)">' + rect(103, 88, 140, 112, YELLOW) + path('M146 116h52v30h-52z', WHITE) + path('M136 144h74q0 30-26 36v20h-24v-20q-24-6-24-36z', WHITE) + rect(132, 140, 82, 9, '#c9ced1', 4) + g('volet', rect(103, 88, 140, 112, '#aeb4b8') + rect(155, 184, 36, 6, INK, 3), 'translate(0 -84)') + '</g>' +
    [[222, 108], [126, 124], [220, 168]].map(([x, y]) => g('eclat', path('M0 -13L3 -3L13 0L3 3L0 13L-3 3L-13 0L-3 -3z', RED), move(x, y))).join(''))),
  move: (el) => {
    const n = all(el, '.nuage'), v = one(el, '.volet'), e = all(el, '.eclat'), a = one(el, '.avion');
    return (t) => {
      n.forEach((x, i) => tr(x, move(((i * 120 - 30 - t * (60 + i % 2 * 50)) % 500 + 500) % 500 - 130, [24, 270, 46, 286][i])));
      const c = t % 5, o = ease((c - .7) / .7) * (1 - ease((c - 4.4) / .5));
      tr(v, 'translate(0 ' + f1(-108 * o) + ')');
      e.forEach((x, i) => { const s = o * Math.max(0, Math.sin(t * 4 + i * 2)); tr(x, move([222, 126, 220][i], [108, 124, 168][i], t * 60, .2 + s)); show(x, s * 2); });
      tr(a, 'translate(0 ' + f1(Math.sin(t * 1.7) * 5) + ')');
    };
  },
};
/** Vingt-six blocs « I know » bouchent le trou du couplet. */
const iknow: Anim = {
  svg: () => wrap(346, 300, line('M10 20H336', INK, 11) + line('M10 48H250', INK, 11) + times(26, (i) => g('bloc', rect(-29, -13, 58, 26, i % 3 ? i % 3 > 1 ? ORANGE : YELLOW : RED, 5) + label(0, 5.5, 14, INK, 'I know'), move(41 + i % 5 * 66, 246 - Math.floor(i / 5) * 32 + (i > 24 ? 0 : 0)))) + line('M10 284H200', INK, 11)),
  move: (el) => {
    const b = all(el, '.bloc');
    return (t) => {
      const c = t % 8.5, out = ease((c - 7.9) / .5);
      b.forEach((x, i) => { const u = (c - i * .24) / .5, y = 246 - Math.floor(i / 5) * 32; tr(x, move(41 + i % 5 * 66, y - (y + 60) * drop(u), 0, 1 - out)); show(x, u > 0 ? 1 : 0); });
    };
  },
};
/** La gomme approche, hésite, puis tombe à la renverse. */
const gomme: Anim = {
  svg: () => wrap(346, 300, times(3, (i) => rect(-60, 226 + i * 32, 466, 2, '#c9b995')) + line('M14 218' + times(12, (i) => 'q6 -' + (22 + i * 7 % 14) + ' 11 0t11 0'), INK, 6) + g('gomme', rect(-34, -104, 68, 104, '#ff8f8f', 12) + rect(-34, -104, 68, 58, BLUE, 6) + rect(-34, -78, 68, 8, WHITE) + circle(-12, -26, 4, INK) + circle(12, -26, 4, INK), move(230, 196))),
  move: (el) => {
    const k = one(el, '.gomme');
    return (t) => {
      const c = t % 6, near = ease(c / 1) , hes = c > 1 && c < 3 ? Math.sin((c - 1) * 7) : 0, back = ease((c - 3) / .5), fall = clamp((c - 3.6) / .5) ** 2, again = ease((c - 5.2) / .7);
      const x = 330 - near * 130 + hes * 9 + back * 60, a = hes * 7 + fall * 88 * (1 - again);
      tr(k, move(x + 0 * again + again * 70, 196 - (c > 1 && c < 3 ? Math.abs(hes) * 9 : 0) + Math.sin(fall * Math.PI) * -26 + (fall && !again ? 0 : 0), a));
    };
  },
};

/* ---------- R&B : Umbrella ---------- */

const PARA = (c: string, c2: string): string => rect(-3.5, -70, 7, 176, INK, 3) + line('M0 104q0 22 -17 22t-17 -18', INK, 7) + g('toile', path('M-120 0Q-112 -96 0 -104Q112 -96 120 0Q100 -20 80 0Q60 -20 40 0Q20 -20 0 0Q-20 -20 -40 0Q-60 -20 -80 0Q-100 -20 -120 0z', c) + path('M-40 0Q-44 -76 0 -104Q44 -76 40 0Q20 -20 0 0Q-20 -20 -40 0z', c2)) + rect(-3, -118, 6, 18, INK, 3);
/** La charleston s'ouvre et se ferme ; au troisième coup, elle devient parapluie. */
const charleston: Anim = {
  svg: () => wrap(346, 300, g('pied', rect(169, 90, 8, 196, INK, 3) + line('M173 262L120 292M173 262L226 292', INK, 8)) + g('bas', path('M-104 0Q0 26 104 0L104 -5H-104z', ORANGE), move(173, 120)) + g('haut', path('M-104 0Q-30 -10 -18 -24H18Q30 -10 104 0L104 5H-104z', YELLOW) + rect(-4, -56, 8, 36, INK, 3), move(173, 92)) + g('para', PARA(RED, '#ff7a5c'), move(173, 150)).replace('<g ', '<g opacity="0" ')),
  move: (el) => {
    const b = one(el, '.bas'), h = one(el, '.haut'), p = one(el, '.para'), pied = one(el, '.pied');
    return (t) => {
      const c = t % 4.2, u = clamp((c - 1.5) / .35) * (1 - clamp((c - 3.8) / .3)), o = .5 + .5 * Math.cos(Math.min(c, 1.5) * TAU * 1.33);
      tr(h, move(173, 113 - o * 30, Math.sin(c * 8) * 3 * o)); tr(b, move(173, 120));
      show(h, 1 - u * 1.5); show(b, 1 - u * 1.5); show(pied, 1 - u * 1.5); show(p, u * 1.6);
      tr(p, move(173, 150 - Math.sin(t * 3) * 5 * u, Math.sin(t * 2.2) * 6 * u, .15 + ease(u) * 1.05, .7 + ease(u) * .4));
    };
  },
};
/** Deux portes se ferment ; la troisième s'ouvre et le parapluie se déploie. */
const portes: Anim = {
  svg: () => wrap(346, 300, rect(-60, 252, 466, 6, INK) + times(3, (i) => rect(8 + i * 114, 82, 102, 170, INK, 4) + rect(16 + i * 114, 90, 86, 162, i > 1 ? YELLOW : '#55331d') + g('porte', rect(0, 0, 86, 162, [BLUE, GREEN, RED][i]) + rect(12, 14, 62, 56, 'rgba(255,255,255,.22)', 3) + rect(12, 86, 62, 62, 'rgba(255,255,255,.22)', 3) + circle(74, 80, 5, PAPER), 'translate(' + (16 + i * 114) + ' 90)' + (i > 1 ? ' scale(.15 1)' : ''))) + g('para', PARA(PINK, WHITE), move(287, 182, 0, .5))),
  move: (el) => {
    const d = all(el, '.porte'), p = one(el, '.para'), toile = one(el, '.toile');
    return (t) => {
      const c = t % 6.4, at = [.9, 2.3, 3.7], x = -70 + 129 * ease(c / .8) + 114 * ease((c - 1.5) / .7) + 114 * ease((c - 2.9) / .7) - 0, op = ease((c - 4.1) / .4) * (1 - ease((c - 6) / .3));
      d.forEach((e, i) => { const o = i < 2 ? (c < at[i] ? .85 : .85 * (1 - clamp((c - at[i]) / .14))) : .85 * ease((c - 3.6) / .4); tr(e, 'translate(' + (16 + i * 114) + ' 90) skewY(' + f1(o * 6) + ') scale(' + (1 - o).toFixed(3) + ' 1)'); });
      const s = [0, 1].some((i) => c > at[i] && c < at[i] + .3) ? Math.sin(t * 60) * 5 : 0;
      tr(p, move(x + s, 184 - Math.abs(Math.sin(c * 9)) * (c < 3.6 ? 8 : 0) - op * 22, op ? Math.sin(t * 4) * 7 : 0, .5 + op * .14));
      tr(toile, 'scale(' + (.16 + op * .84).toFixed(3) + ' 1)');
    };
  },
};
/** L'eau monte, le parapluie retourné flotte comme un bateau. */
const deluge: Anim = {
  svg: () => wrap(346, 300, times(30, (i) => line('M' + (i * 71 % 420 - 30) + ' ' + (i * 113 % 420 - 60) + 'l-5 22', '#dbe6ff', 4, 'goutte')) + g('nuage', rect(74, 14, 200, 52, WHITE, 26) + circle(140, 26, 32, WHITE) + circle(196, 18, 40, WHITE)) + g('bateau', '<g transform="scale(.9 -.9)">' + PARA(RED, YELLOW) + '</g>', move(173, 170)) + path(wave(196, 7, 0) + 'V460H-80z', '#5f7ff0', 'eau') + path(wave(226, 6, 2) + 'V460H-80z', '#3f5fd6', 'eau2'), true),
  move: (el) => {
    const go = all(el, '.goutte'), b = one(el, '.bateau'), e = one(el, '.eau'), e2 = one(el, '.eau2'), n = one(el, '.nuage');
    return (t) => {
      const up = 78 * (1 - ease(t / 3.5));
      go.forEach((d, i) => { const y0 = i * 113 % 420 - 60; tr(d, 'translate(0 ' + f1((y0 + 60 + t * (260 + i % 4 * 50)) % 460 - 60 - y0) + ')'); });
      set(e, 'd', wave(196 + up, 7, t * 2) + 'V460H-80z'); set(e2, 'd', wave(226 + up, 6, 2 - t * 1.6) + 'V460H-80z');
      tr(b, move(173 + Math.sin(t * .6) * 30, 172 + up + Math.sin(t * 2) * 7, Math.sin(t * 1.4) * 9)); tr(n, 'translate(' + f1(Math.sin(t * .5) * 14) + ' 0)');
    };
  },
};

/* ---------- Rap français : Demain c'est loin ---------- */

const ENCRE = (w: number[], x: number, y: number, c: string): string => w.map((n, i) => line('M' + x + ' ' + (y + i * 26) + 'h' + n, c, 6)).join('');
/** Deux textes glissent l'un vers l'autre et s'emboîtent. */
const puzzle: Anim = {
  svg: () => wrap(346, 300, g('gauche', path('M8 40H172V112A28 28 0 1 1 172 168V260H8z', WHITE) + ENCRE([116, 90, 104, 70, 112, 84], 30, 76, INK)) + g('droite', '<path fill-rule="evenodd" d="M174 40H338V260H174V168A28 28 0 1 0 174 112z" fill="' + YELLOW + '"/>' + ENCRE([90, 70], 226, 76, INK) + ENCRE([80, 96, 60], 226, 180, INK)) + g('eclats', times(8, (i) => '<g transform="rotate(' + i * 45 + ' 173 140)">' + rect(170, 6, 6, 22, RED, 3) + '</g>'))),
  move: (el) => {
    const a = one(el, '.gauche'), b = one(el, '.droite'), e = one(el, '.eclats');
    return (t) => {
      const c = t % 4.6, u = 1 - (c < 1.1 ? (c / 1.1) ** 3 : 1) + ease((c - 4) / .5), k = c > 1.1 ? Math.exp(-(c - 1.1) * 5) : 0;
      tr(a, 'translate(' + f1(-74 * u - k * 4) + ' ' + f1(18 * u) + ') rotate(' + f1(-7 * u) + ' 90 150)'); tr(b, 'translate(' + f1(74 * u + k * 4) + ' ' + f1(-18 * u) + ') rotate(' + f1(8 * u) + ' 256 150)');
      show(e, k * 1.6); tr(e, 'translate(173 140) scale(' + (1.25 - k * .35).toFixed(2) + ') translate(-173 -140)');
    };
  },
};
/** Le texte sort du micro sans fin et renverse le chronomètre. */
const ruban: Anim = {
  svg: () => wrap(346, 300, line('M60 96C120 20 170 60 160 130S70 190 120 230S220 250 252 216', WHITE, 34, 'ruban', TRACE) + line('M60 96C120 20 170 60 160 130S70 190 120 230S220 250 252 216', RED, 5, 'ruban', TRACE) + g('mic', rect(-14, 26, 28, 116, INK, 10) + rect(-24, 16, 48, 16, YELLOW, 5) + rect(-28, -50, 56, 70, INK, 28) + times(3, (i) => rect(-24, -34 + i * 15, 48, 4, GREY, 2)), move(50, 96, 24)) +
    rect(-60, 280, 466, 6, INK) + g('chrono', rect(-7, -106, 14, 16, INK, 3) + circle(0, -46, 46, INK) + circle(0, -46, 36, WHITE) + times(12, (i) => '<g transform="rotate(' + i * 30 + ' 0 -46)">' + rect(-1.5, -79, 3, 7, INK) + '</g>') + g('aig', rect(-2.5, -74, 5, 32, RED, 2), 'rotate(0 0 -46)') + circle(0, -46, 5, INK), move(288, 280))),
  move: (el) => {
    const r = all(el, '.ruban'), m = one(el, '.mic'), ra = one(el, '.chrono'), ai = one(el, '.aig');
    return (t) => {
      const c = t % 6.5, u = clamp(c / 4), f = clamp((c - 3.9) / .6);
      r.forEach((x) => trace(x, u));
      tr(m, move(50 + Math.sin(t * 30) * (u < 1 ? 1.5 : 0), 96, 24 + Math.sin(t * 6) * (u < 1 ? 3 : 0)));
      tr(ai, 'rotate(' + f1(Math.min(c, 4) * 240) + ' 0 -46)');
      tr(ra, 'translate(334 280) rotate(' + f1(f * f * 90 - Math.sin(clamp((f - 1) * 1) * 3) * 6 + (f >= 1 ? Math.exp(-(c - 4.5) * 5) * Math.sin(c * 30) * 5 : 0)) + ') translate(-46 0)');
    };
  },
};
/** Les dominos tombent un à un ; le dernier vacille et reste debout. */
const dominos: Anim = {
  svg: () => wrap(346, 300, rect(-60, 270, 466, 6, PAPER) + times(6, (i) => g('dom', rect(0, -92, 18, 92, i % 2 ? YELLOW : WHITE, 4) + circle(9, -68, 4, INK) + circle(9, -24, 4, INK), move(2 + i * 40, 270))) + g('grand', rect(0, -196, 44, 196, RED, 7) + rect(6, -100, 32, 4, INK) + times(3, (i) => circle(22, -168 + i * 24, 6, INK) + circle(22, -70 + i * 24, 6, INK)), move(262, 270))),
  move: (el) => {
    const d = all(el, '.dom'), b = one(el, '.grand');
    return (t) => {
      const c = t % 6, back = ease((c - 5.3) / .5);
      d.forEach((x, i) => { const u = clamp((c - .5 - i * .2) / .38); tr(x, 'translate(' + (2 + i * 40) + ' 270) rotate(' + f1((u * u * 64) * (1 - back)) + ' 18 0)'); });
      const s = Math.max(0, c - 1.85), a = s ? Math.exp(-s * .9) * Math.sin(s * 6) * 13 : 0;
      tr(b, 'translate(262 270) rotate(' + f1(a) + ' ' + (a > 0 ? 44 : 0) + ' 0)');
    };
  },
};

/* ---------- Reggae : Sleng Teng ---------- */

const CASIO = rect(0, 0, 306, 128, LIGHT, 12) + rect(16, 14, 64, 34, INK, 4) + times(5, (i) => rect(22 + i * 11, 20, 5, 22, GREY, 2)) + rect(96, 26, 116, 8, INK, 4) + times(5, (i) => rect(100 + i * 26, 14, 3, 8, INK)) + times(3, (i) => rect(228 + i * 24, 18, 16, 24, [RED, YELLOW, GREEN][i], 4)) + times(13, (i) => rect(16 + i * 21.2, 60, 19, 58, WHITE, 3, 'bl')) + times(12, (i) => [2, 6, 9].includes(i) ? '' : rect(29.5 + i * 21.2, 60, 12, 34, INK, 2)) + rect(150, 18, 14, 24, RED, 4, 'curseur');
/** Le curseur cherche son cran, les touches s'allument. */
const casio: Anim = {
  svg: () => wrap(346, 300, g('clav', CASIO, 'translate(-6 80) scale(1.17)')),
  move: (el) => {
    const b = all(el, '.bl'), c0 = one(el, '.curseur'), k = one(el, '.clav');
    return (t) => {
      const c = t % 6, crans = [-52, 26, -26, 52, 0], i = Math.min(4, Math.floor(c / .7)), x = crans[Math.max(0, i - 1)] + (crans[i] - crans[Math.max(0, i - 1)]) * ease((c - i * .7) / .3);
      tr(c0, 'translate(' + f1(x) + ' 0)');
      const go = c > 3.4, n = go ? [0, 0, 4, 2, 0, 0, 5, 4][Math.floor((c - 3.4) * 6) % 8] : Math.floor(t * 14) % 13;
      b.forEach((e, j) => { set(e, 'fill', j === n ? go ? RED : YELLOW : WHITE); tr(e, 'translate(0 ' + (j === n ? 4 : 0) + ')'); });
      tr(k, 'translate(-6 ' + f1(80 - (go ? hit(c - 3.4, 3) * 9 : 0)) + ') scale(1.17)');
    };
  },
};
/** Un doigt appuie, une grosse onde de basse sort et le clavier sautille. */
const basse: Anim = {
  svg: () => wrap(346, 300, times(4, (i) => line('M' + (36 - i * 22) + ' ' + (168 - i * 18) + 'Q173 ' + (120 - i * 62) + ' ' + (310 + i * 22) + ' ' + (168 - i * 18), [YELLOW, RED, GREEN, YELLOW][i], 17 - i * 2, 'onde')) + g('clav', CASIO, 'translate(20 160)') + g('doigt', path('M-17 -4V-150Q-17 -170 0 -170T17 -150V-4Q17 14 0 14T-17 -4z', '#8a5a3a') + rect(-9, -12, 18, 20, '#e7b48c', 8), move(260, 176, 12))),
  move: (el) => {
    const o = all(el, '.onde'), k = one(el, '.clav'), d = one(el, '.doigt');
    return (t) => {
      const c = t % 1.2, h = c > .2 ? Math.exp(-(c - .2) * 5) : 0;
      tr(d, move(262, 184 - (c < .2 ? 34 * (1 - c / .2) : 34 * ease((c - .5) / .5)), 12));
      tr(k, 'translate(20 ' + f1(160 - Math.abs(Math.sin(Math.max(0, c - .2) * 9)) * h * 34) + ') rotate(' + f1(Math.sin(c * 20) * h * 2.4) + ' 153 128)');
      o.forEach((x, i) => { const u = c - .2 - i * .12; show(x, u < 0 ? 0 : 1.2 - u * 1.7); tr(x, 'translate(0 ' + f1(-Math.max(0, u) * 26) + ')'); });
    };
  },
};
/** La basse et la batterie rapetissent et sautent dans le petit clavier. */
const jouet: Anim = {
  svg: () => wrap(346, 300, g('saute', g('b', MANCHE(4, RED)), move(78, 104, -14, .56)) + g('saute', circle(0, 24, 48, WHITE) + circle(0, 24, 37, YELLOW) + rect(-74, -26, 44, 30, RED, 5) + rect(30, -26, 44, 30, RED, 5) + rect(-78, -31, 52, 7, WHITE, 3) + rect(26, -31, 52, 7, WHITE, 3) + line('M-65 -62L-60 40M65 -68L60 40', INK, 4) + rect(-96, -66, 62, 6, YELLOW, 3) + rect(34, -72, 62, 6, YELLOW, 3), move(258, 104)) +
    g('clav', '<g transform="translate(66 196) scale(.7)">' + CASIO + '</g>') + g('capot', rect(66, 184, 214, 14, INK, 6), 'rotate(-28 66 198)')),
  move: (el) => {
    const s = all(el, '.saute'), cp = one(el, '.capot'), k = one(el, '.clav');
    return (t) => {
      const c = t % 5.4, sh = ease((c - 3.3) / .25) * (1 - ease((c - 4.9) / .4));
      s.forEach((x, i) => { const u = clamp((c - .8 - i * 1.1) / .9), x0 = i ? 258 : 78, back = ease((c - 5) / .35), v = u * (1 - back), z = (i ? 1 : .56) * (1 - v * .84); tr(x, move(x0 + (173 - x0) * v, 104 + 100 * v - Math.sin(v * Math.PI) * 96, (i ? 0 : -14) + v * 360 * (i ? -1 : 1), z)); show(x, u >= 1 && !back ? 0 : 1); });
      tr(cp, 'rotate(' + f1(-34 * (1 - sh)) + ' 66 198)');
      const h = sh > .9 ? hit(t, 3) : 0; tr(k, 'translate(0 ' + f1(-h * 8) + ')'); if (h) tr(cp, 'translate(0 ' + f1(-h * 8) + ')');
    };
  },
};

/* ---------- Blues : Boom Boom ---------- */

/** L'aiguille avance ; le tabouret reste vide sous le projecteur. */
const tabouret: Anim = {
  svg: () => wrap(346, 300, path('M240 -40L160 284H320z', YELLOW, 'lum') + rect(-60, 284, 466, 6, PAPER) + circle(86, 92, 80, WOOD) + circle(86, 92, 66, PAPER) + times(12, (i) => '<g transform="rotate(' + i * 30 + ' 86 92)">' + rect(84, 32, 4, i % 3 ? 7 : 13, INK, 2) + '</g>') + g('h', rect(-4, -36, 8, 42, INK, 4), move(86, 92, 260)) + g('m', rect(-2.5, -54, 5, 60, RED, 2.5), move(86, 92, 20)) + circle(86, 92, 7, INK) +
    g('tab', rect(196, 176, 88, 16, RED, 8) + line('M212 192L202 284M268 192L278 284M208 244H272', INK, 8))),
  move: (el) => {
    const h = one(el, '.h'), m = one(el, '.m'), l = one(el, '.lum'), tb = one(el, '.tab');
    return (t) => {
      const n = Math.floor(t * 2), u = Math.min(1, (t * 2 % 1) * 5), k = n + u + Math.sin(u * Math.PI) * .25;
      tr(m, move(86, 92, k * 30 % 360)); tr(h, move(86, 92, 255 + k * 2.5));
      show(l, .8 + Math.sin(t * 13) * .05); tr(tb, 'rotate(' + f1(Math.sin(t * 9) * Math.exp(-(t % 4) * 3) * 2) + ' 240 284)');
    };
  },
};
const VERRE = (c: string): string => path('M-30 -84H30L22 0H-22z', 'rgba(255,255,255,.45)') + path('M-26 -50H26L21 -4H-21z', c) + rect(-32, -88, 64, 6, WHITE, 3);
/** Les verres glissent et se cognent ; à chaque choc, une onde. */
const comptoir: Anim = {
  svg: () => wrap(346, 300, times(3, (i) => '<circle class="onde" cx="194" cy="160" r="' + (40 + i * 36) + '" fill="none" stroke="' + YELLOW + '" stroke-width="' + (11 - i * 3) + '"/>') + rect(-60, 220, 466, 20, WOOD) + rect(-60, 240, 466, 60, '#55331d') + g('v', VERRE(ORANGE), move(158, 220)) + g('v', VERRE(RED), move(230, 220))),
  move: (el) => {
    const v = all(el, '.v'), o = all(el, '.onde');
    return (t) => {
      const c = t % 1.7, d = c < .5 ? 1 - (c / .5) ** 2 : 0, r = c > .5 ? Math.exp(-(c - .5) * 5) * (c - .5) : 0;
      tr(v[0], move(163 - d * 230 - r * 90, 220, d ? 3 : -r * 60)); tr(v[1], move(227 + r * 240, 220, r * 80));
      o.forEach((x, i) => { const u = c - .5 - i * .1; show(x, u < 0 ? 0 : 1.1 - u * 1.6); set(x, 'r', f1(26 + i * 34 + Math.max(0, u) * 70)); });
    };
  },
};
/** Deux coups à la porte ; une note jaillit de la serrure. */
const toctoc: Anim = {
  svg: () => wrap(346, 300, g('porte', rect(76, 4, 194, 290, '#7a2a14', 6) + rect(88, 16, 170, 278, RED) + rect(106, 34, 134, 96, '#c92c10', 4) + rect(106, 178, 134, 98, '#c92c10', 4) + circle(236, 150, 13, YELLOW) + circle(236, 176, 5, INK) + rect(233, 176, 6, 14, INK, 2)) + times(2, (i) => g('note', note(INK), move(286 + i * 26, 120 - i * 60))) + g('coup', times(5, (i) => '<g transform="rotate(' + (i * 28 - 56) + ' 150 140)">' + rect(146, 50, 8, 30, YELLOW, 4) + '</g>'))),
  move: (el) => {
    const p = one(el, '.porte'), n = all(el, '.note'), k = one(el, '.coup');
    return (t) => {
      const c = t % 2.6, a = c < .35 ? c : c < .8 ? c - .35 : 9, h = Math.max(c > .0 && c < .35 ? Math.exp(-c * 12) : 0, c >= .35 ? Math.exp(-(c - .35) * 9) : 0);
      tr(p, 'translate(173 150) scale(' + (1 + h * .09).toFixed(3) + ' ' + (1 + h * .04).toFixed(3) + ') translate(-173 -150)'); show(k, a < 1 ? h * 1.5 : 0);
      n.forEach((x, i) => { const u = clamp((c - i * .35) / 1.7); tr(x, move(236 + u * (70 + i * 30), 176 - Math.sin(u * 2.2) * (130 + i * 40), u * 40, .3 + u)); show(x, u <= 0 ? 0 : 1.6 - u * 1.6); });
    };
  },
};

/* ---------- Punk : Blitzkrieg Bop ---------- */

/** Le mégaphone crache des blocs en cadence. */
const megaphone: Anim = {
  svg: () => wrap(346, 300, times(9, (i) => rect(-15, -15, 30, 30, [INK, YELLOW, WHITE][i % 3], 4, 'bloc').replace('<rect', '<rect transform="translate(' + (230 + i % 3 * 46) + ' ' + (60 + Math.floor(i / 3) * 70) + ') rotate(' + i * 25 + ')"')) + g('mega', rect(-150, -30, 62, 60, INK, 10) + path('M-94 -32L30 -92V92L-94 32z', WHITE) + '<ellipse cx="30" cy="0" rx="24" ry="92" fill="' + INK + '"/>' + '<ellipse cx="30" cy="0" rx="13" ry="70" fill="' + RED + '"/>' + rect(-76, 30, 24, 62, INK, 8), move(146, 158, -10))),
  move: (el) => {
    const b = all(el, '.bloc'), m = one(el, '.mega');
    return (t) => {
      const h = hit(t, 2.6, 6);
      tr(m, move(146 - h * 12, 158, -10 - h * 4, 1 + h * .09, 1 + h * .05));
      b.forEach((x, i) => { const u = (t * .87 + Math.floor(i / 3) / 3) % 1, k = i % 3 - 1; tr(x, move(176 + u * 260, 150 + k * u * 150 - u * 40, u * 300 + i * 40, .4 + u * .9)); show(x, u < .06 ? 0 : 1); });
    };
  },
};
/** Le sac de courses marche au pas : Hey ! Ho ! */
const courses: Anim = {
  svg: () => wrap(346, 300, times(8, (i) => rect(i * 60 - 60, 284, 34, 6, INK, 3, 'trait')) + g('sac', g('prov', rect(-46, -232, 30, 150, '#e0a052', 15) + times(4, (i) => line('M-42 ' + (-206 + i * 28) + 'l22 -10', '#a8682a', 4))) + g('prov', rect(4, -196, 54, 120, WHITE, 3) + path('M4 -196L31 -222L58 -196z', BLUE) + rect(4, -160, 54, 20, BLUE)) + g('prov', circle(-2, -142, 22, RED) + line('M-2 -162q4 -14 14 -16', GREEN, 5)) + path('M-78 -140L-66 -128L-52 -140L-38 -128L-24 -140L-10 -128L4 -140L18 -128L32 -140L46 -128L60 -140L78 -128V0H-78z', '#c9935a') + rect(-78, -40, 156, 5, '#a8713c') + line('M-30 -96q30 34 60 0', '#a8713c', 7), move(173, 262))),
  move: (el) => {
    const s = one(el, '.sac'), p = all(el, '.prov'), l = all(el, '.trait');
    return (t) => {
      const b = t * 2.2, c = b % 1, h = 4 * c * (1 - c), sq = Math.exp(-c * 12) * .08;
      tr(s, move(173, 276 - h * 34, (Math.floor(b) % 2 ? 1 : -1) * 5 * h, 1 + sq, 1 - sq));
      p.forEach((x, i) => { const u = (b - .16 - i * .06) % 1; tr(x, 'translate(0 ' + f1(-Math.max(0, 4 * u * (1 - u)) * (22 + i * 8)) + ')'); });
      l.forEach((x) => tr(x, 'translate(' + f1(-(t * 130 % 60)) + ' 0)'));
    };
  },
};
/** Un titre se décolle de l'ampli, un autre plus gros claque à sa place. */
const titre: Anim = {
  svg: () => wrap(346, 300, g('ampli', rect(20, 20, 306, 264, INK, 14) + rect(36, 36, 274, 44, '#3a3d40', 6) + times(6, (i) => knob(66 + i * 42, 58, 13, i * 40 - 100).replace(INK, GREY)) + rect(36, 92, 274, 176, '#2f3234', 6) + times(9, (i) => rect(36, 104 + i * 18, 274, 3, '#4a4e51'))) + g('vieux', rect(-92, -26, 184, 52, WHITE, 3) + label(0, 9, 26, INK, 'ANIMAL HOP'), move(173, 178)).replace('<g ', '<g opacity="0" ') + g('neuf', rect(-146, -48, 292, 96, RED, 4) + label(0, -4, 38, PAPER, 'BLITZKRIEG') + label(0, 35, 38, PAPER, 'BOP'), move(173, 180, -5))),
  move: (el) => {
    const v = one(el, '.vieux'), n = one(el, '.neuf'), a = one(el, '.ampli');
    return (t) => {
      const c = t % 5.6, f = Math.max(0, c - 1.7), s = clamp((c - 2.5) / .18), k = c > 2.68 ? Math.exp(-(c - 2.68) * 6) : 0, o = ease((c - 5.2) / .3);
      tr(v, 'translate(81 152) rotate(' + f1(c < 1 ? 0 : Math.min(28, (c - 1) * 40) + f * 50) + ') translate(92 ' + f1(26 + f * f * 420) + ')'); show(v, 1 - f * 2.4);
      tr(n, move(173, 180, -5, 2.6 - s * 1.6)); show(n, s * (1 - o)); tr(a, 'translate(' + f1(Math.sin(t * 70) * k * 6) + ' ' + f1(k * 5) + ')');
    };
  },
};

export const SUITE_A = { tampon, metronome, couronne, placard, cassette, prise, etiquette, brouillon, sable, porteClub, eclairs, bulle, hublot, iknow, gomme, charleston, portes, deluge, puzzle, ruban, dominos, casio, basse, jouet, tabouret, comptoir, toctoc, megaphone, courses, titre } satisfies Record<string, Anim>;
