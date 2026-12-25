import { all, type Anim, BLUE, circle, clamp, CREAM, drop, ease, f1, g, GREEN, GREY, hit, INK, label, LIGHT, line, move, NIGHT, note, one, ORANGE, PAPER, path, PINK, rect, RED, set, show, TAU, times, tr, trace, TRACE, vinyl, wave, WHITE, WOOD, wrap, YELLOW } from './dessins-outils';

/** Cache un groupe sur l'image de départ. */
const cache = (s: string): string => s.replace('<g ', '<g opacity="0" ');
/** Guitare électrique, manche en haut, centrée sur son corps. */
const GUITARE = (c: string, cordes = 6): string => rect(-11, -196, 22, 190, WOOD, 3) + times(7, (i) => rect(-11, -176 + i * 22, 22, 3, LIGHT)) + path('M-13 -194L-20 -236L16 -244L13 -194z', INK) + path('M-52 -40Q-76 -58 -66 -14Q-60 4 -72 32Q-84 82 0 84Q84 82 72 32Q60 4 66 -10Q72 -52 44 -36Q26 -22 12 -26H-12Q-28 -22 -52 -40z', c) + rect(-26, 0, 52, 10, INK, 3) + rect(-26, 24, 52, 10, INK, 3) + rect(-22, 50, 44, 8, LIGHT, 3) +
  times(cordes, (i) => line('M' + f1((i - (cordes - 1) / 2) * (17 / cordes)) + ' -196V54', WHITE, 1.4, 'corde'));

/* ---------- Metal : Children of the Grave ---------- */

/** La presse descend, s'arrête net ; une corde saute. */
const presse: Anim = {
  svg: () => wrap(346, 300, '<defs><clipPath id="hj-pr"><rect x="0" y="14" width="346" height="280"/></clipPath></defs>' + rect(16, 0, 30, 290, INK) + rect(300, 0, 30, 290, INK) + rect(-10, 284, 366, 16, INK) + '<g clip-path="url(#hj-pr)">' + g('presse', rect(153, -160, 40, 150, GREY) + rect(46, -16, 254, 66, INK, 4) + times(7, (i) => path('M' + (52 + i * 36) + ' 50l18 -26h18l-18 26z', YELLOW)) + rect(46, 50, 254, 10, LIGHT), 'translate(0 40)') + '</g>' + rect(6, 0, 334, 18, INK, 4) +
    g('gui', '<g transform="rotate(90)">' + GUITARE(RED, 4) + '</g>', move(92, 218, 0, .92)) + line('M130 214Q200 150 240 176T300 120', WHITE, 3.5, 'saute')),
  move: (el) => {
    const p = one(el, '.presse'), s = one(el, '.saute'), gu = one(el, '.gui');
    return (t) => {
      const c = t % 5.5, d = c < 2.6 ? ease(c / 2.6) * 80 : 80 * (1 - ease((c - 4) / 1.2)), k = c > 2.6 ? c - 2.6 : -1, v = k >= 0 ? Math.exp(-k * 3) : 0;
      tr(p, 'translate(' + f1(v * Math.sin(t * 80) * 3) + ' ' + f1(d - 6) + ')'); tr(gu, move(92, 218 + v * 5, 0, .92));
      show(s, k >= 0 ? 1.5 - k * .6 : 0);
      const w = Math.sin(t * 34) * v * 30; set(s, 'd', 'M130 214Q200 ' + f1(150 + w) + ' 240 ' + f1(176 - w) + 'T300 ' + f1(120 + w));
    };
  },
};
/** Le vinyle tourne, le bras dirige comme un petit chef. */
const django: Anim = {
  svg: () => wrap(346, 300, rect(-4, 20, 354, 268, WOOD, 14) + g('disque', vinyl(122, YELLOW), move(142, 154)) + circle(306, 62, 24, INK) + g('bras', line('M0 0L-16 120L-70 164', LIGHT, 9) + rect(-92, 150, 32, 26, RED, 5), move(306, 62)) + times(3, (i) => g('note', note(PAPER), move(60 + i * 90, 20)))),
  move: (el) => {
    const d = one(el, '.disque'), b = one(el, '.bras'), n = all(el, '.note');
    return (t) => {
      tr(d, move(142, 154, t * 100 % 360));
      const c = t % 6, up = ease((c - 1.5) / .5) * (1 - ease((c - 5.2) / .5));
      tr(b, move(306, 62, up * (42 + Math.sin(c * 7) * 24), 1 + up * .06));
      n.forEach((x, i) => { const u = (t * .4 + i / 3) % 1; tr(x, move(120 + (i - 1) * 90 * u, 130 - u * 190, Math.sin(t * 3 + i) * 16, .5 + u * .6)); show(x, up * Math.sin(u * Math.PI) * 1.4); });
    };
  },
};
const DE = (c: string): string => path('M-20 34V-6Q-20 -34 0 -34T20 -6V34z', c) + rect(-24, 26, 48, 10, INK, 4) + times(3, (i) => circle(-9 + i * 9, -8, 2.4, INK)) + times(3, (i) => circle(-9 + i * 9, 8, 2.4, INK));
/** La bouteille fond en deux capuchons qui viennent pincer la corde. */
const capuchons: Anim = {
  svg: () => wrap(346, 300, line('M-60 236H406', INK, 7, 'corde') + g('bouteille', rect(-13, -150, 26, 30, RED, 4) + path('M-20 -120H20Q50 -98 50 -60V60Q50 74 36 74H-36Q-50 74 -50 60V-60Q-50 -98 -20 -120z', GREEN) + rect(-38, -44, 76, 66, WHITE, 6) + circle(-12, -16, 9, BLUE) + circle(14, -4, 13, BLUE), move(173, 170)) + cache(g('flaque', path('M-86 0Q-80 -22 -30 -20T40 -22T88 0z', GREEN), move(173, 210))) + g('de', DE(GREEN), move(70, 190)) + g('de', DE(GREEN), move(278, 190))),
  move: (el) => {
    const b = one(el, '.bouteille'), f = one(el, '.flaque'), d = all(el, '.de'), k = one(el, '.corde');
    return (t) => {
      const c = t % 7, m = ease((c - .8) / 1.4), out = ease((c - 6.5) / .4), dd = ease((c - 2.2) / .7);
      tr(b, move(173, 244 - 74 * (1 - m), Math.sin(t * 9) * m * 2, 1 + m * .7, Math.max(.02, 1 - m))); show(b, m < .97 ? 1 : 0);
      show(f, (m > .6 ? 1 : 0) * (1 - dd)); tr(f, move(173, 226, 0, 1 - dd * .7));
      const p = c > 3.1 && c < 6.4 ? (c - 3.1) * 1.8 % 1 : 0, pull = p < .4 ? ease(p / .4) : 0, v = p >= .4 ? Math.exp(-(p - .4) * 5) * Math.sin(p * 60) : 0;
      d.forEach((x, i) => { const s = i ? 1 : -1; tr(x, move(173 + s * (20 + 52 * dd), 200 - Math.sin(dd * Math.PI) * 70 + pull * 26, 0, dd)); show(x, dd * (1 - out)); });
      set(k, 'd', 'M-60 236Q173 ' + f1(236 + (pull * 26 + v * 26) * 2) + ' 406 236');
    };
  },
};

/* ---------- Grunge : Smells Like Teen Spirit ---------- */

const GRAFF = 'M20 200q20 -70 44 -10t44 0t44 -10t44 10t44 0t60 -16';
/** Le feutre court sur le mur ; son trait s'envole comme une odeur. */
const feutre: Anim = {
  svg: () => wrap(346, 300, times(6, (r) => times(5, (i) => rect(i * 92 - 70 + r % 2 * 46, r * 54 - 10, 86, 48, '#c9552f', 2))) + times(3, (i) => line('M' + (90 + i * 80) + ' 130q-22 -26 0 -52t0 -52', GREEN, 10, 'odeur')) + line(GRAFF, INK, 14, 'graff', TRACE) + g('feutre', path('M0 0L10 -22L30 -8z', INK) + path('M10 -22L64 -112L96 -92L30 -8z', WHITE) + path('M52 -92L84 -146L116 -126L84 -72z', INK), move(300, 176)), true),
  move: (el) => {
    const l = one(el, '.graff') as SVGPathElement, f = one(el, '.feutre'), o = all(el, '.odeur');
    let long = 0; try { long = l.getTotalLength(); } catch { /* hors écran */ }
    return (t) => {
      const c = t % 6.5, u = ease(c / 2.4), p = long ? l.getPointAtLength(long * u) : { x: 20 + 280 * u, y: 190 };
      trace(l, u); tr(f, move(p.x + (u >= 1 ? ease((c - 2.4) / .6) * 90 : 0), p.y, u < 1 ? Math.sin(t * 22) * 4 : 0));
      o.forEach((x, i) => { const v = (c - 2.3 - i * .25) / 3; show(x, v <= 0 ? 0 : Math.sin(clamp(v) * Math.PI) * 1.6); set(x, 'd', 'M' + (90 + i * 80) + ' ' + f1(140 - v * 60) + 'q' + f1(Math.sin(t * 3 + i) * 26) + ' -26 0 -52t0 -52'); });
    };
  },
};
/** L'ampoule s'allume, la guitare se redresse. */
const ampoule: Anim = {
  svg: () => wrap(346, 300, g('rayons', times(8, (i) => '<g transform="rotate(' + (i * 45) + ')">' + rect(-4, -92, 8, 26, YELLOW, 4) + '</g>'), move(262, 78)) + g('amp', circle(0, 0, 46, YELLOW, 'verre') + path('M-22 36H22V54H-22z', YELLOW, 'verre') + line('M-14 34L-10 0L0 12L10 0L14 34', INK, 4) + rect(-20, 54, 40, 24, INK, 5) + rect(-20, 62, 40, 4, GREY), move(262, 78)) + rect(-60, 286, 466, 6, INK) + g('gui', GUITARE(BLUE), move(108, 208, -8, .92))),
  move: (el) => {
    const r = one(el, '.rayons'), v = all(el, '.verre'), a = one(el, '.amp'), k = one(el, '.gui');
    return (t) => {
      const c = t % 5, on = c > 1.2 && !(c < 1.6 && Math.floor(c * 18) % 2) && c < 4.7, u = ease((c - 1.4) / .5) * (1 - ease((c - 4.7) / .3));
      v.forEach((x) => set(x, 'fill', on ? YELLOW : '#9aa0a3')); show(r, on ? 1 : 0); tr(r, move(262, 78, t * 40, 1 + Math.sin(t * 6) * .06));
      tr(a, move(262, 78, 0, 1 + (on ? .05 : 0)));
      tr(k, 'translate(108 286) rotate(' + f1(-34 + 34 * u + (u > .9 ? Math.sin(t * 5) * 3 : 0)) + ') translate(0 -78) scale(.92 ' + (.86 + .08 * u).toFixed(3) + ')');
    };
  },
};
/** Le capuchon saute, une petite fleur sort du stick. */
const stick: Anim = {
  svg: () => wrap(346, 300, g('fleur', line('M0 0V-70', GREEN, 8) + path('M0 -20Q-34 -26 -36 -50Q-8 -48 0 -20z', GREEN) + g('tete', times(6, (i) => '<ellipse cx="0" cy="-24" rx="13" ry="20" fill="' + WHITE + '" transform="rotate(' + i * 60 + ')"/>') + circle(0, 0, 14, YELLOW), 'translate(0 -84)'), move(173, 168)) + rect(123, 142, 100, 34, WHITE, 14) + rect(113, 160, 120, 130, BLUE, 14) + rect(113, 196, 120, 58, PINK) + line('M134 225q10 -14 20 0t20 0t20 0t18 0', WHITE, 7) + rect(105, 280, 136, 14, INK, 5) + g('capuchon', rect(-60, -74, 120, 78, INK, 16) + rect(-60, -12, 120, 8, GREY), move(276, 70, 32))),
  move: (el) => {
    const f = one(el, '.fleur'), te = one(el, '.tete'), k = one(el, '.capuchon');
    return (t) => {
      const c = t % 5, j = Math.max(0, c - 1), sh = c < 1 ? Math.sin(t * 60) * c * 4 : 0, back = ease((c - 4.5) / .4), u = ease((c - 1.1) / .5) * (1 - ease((c - 4.2) / .3));
      const y = 164 - j * 330 + j * j * 300;
      tr(k, back ? move(173, 164 - 240 * (1 - back)) : move(173 + sh + j * 110, y, j * 240)); show(k, y > 420 && !back ? 0 : 1);
      tr(f, move(173, 178 - u * 8, Math.sin(t * 2.6) * 7 * u, Math.max(.02, u * 1.15))); tr(te, 'translate(0 -84) rotate(' + f1(Math.sin(t * 2) * 24) + ')');
    };
  },
};

/* ---------- Pop : Take On Me ---------- */

/** Le disque coule en trois bulles, puis remonte d'un coup. */
const naufrage: Anim = {
  svg: () => wrap(346, 300, circle(286, 36, 30, YELLOW) + g('disque', '<g transform="scale(1 .96)">' + vinyl(92, RED) + '</g>', move(173, 128, -14)) + times(3, (i) => '<circle class="bulle" cx="' + (150 + i * 24) + '" cy="' + (210 - i * 20) + '" r="' + (8 + i * 4) + '" fill="none" stroke="' + WHITE + '" stroke-width="5"/>') + path(wave(166, 8, 0) + 'V460H-80z', '#2f6fd0', 'eau') + path(wave(206, 7, 2) + 'V460H-80z', '#1f4fa8', 'eau2'), true),
  move: (el) => {
    const d = one(el, '.disque'), b = all(el, '.bulle'), e = one(el, '.eau'), e2 = one(el, '.eau2');
    return (t) => {
      const c = t % 6.5, s = ease((c - 1.2) / 1.6), r = clamp((c - 4.3) / .5), up = r ? 1 - (1 - r) ** 2 : 0, saut = c > 4.3 ? Math.exp(-(c - 4.3) * 1.8) * Math.sin((c - 4.3) * 5) * 60 : 0;
      tr(d, move(173, 122 + 210 * s * (1 - up) - saut + Math.sin(t * 2) * 5, -14 + s * 60 * (1 - up) + up * t * 0 + Math.sin(t * 1.6) * 5));
      b.forEach((x, i) => { const u = (c - 2.7 - i * .3) / 1; show(x, u > 0 && u < 1 ? 1 : 0); tr(x, 'translate(' + f1(Math.sin(u * 8) * 6) + ' ' + f1(-10 - u * 60) + ')'); });
      set(e, 'd', wave(166, 8, t * 1.8) + 'V460H-80z'); set(e2, 'd', wave(206, 7, 2 - t * 1.4) + 'V460H-80z');
    };
  },
};
const SPIRALE = ((): string => { let d = 'M0 0'; for (let i = 1; i <= 90; i++) { const a = i * .2, r = i * .95; d += 'L' + f1(Math.cos(a) * r) + ' ' + f1(Math.sin(a) * r); } return d; })();
/** Le crayon tourne dans le taille-crayon, le copeau dessine une spirale. */
const crayon: Anim = {
  svg: () => wrap(346, 300, g('copeau', line(SPIRALE, WOOD, 13, 'cop', TRACE) + line(SPIRALE, YELLOW, 4, 'cop', TRACE), move(100, 96)) + g('crayon', rect(-6, -22, 260, 44, YELLOW) + times(4, (i) => rect(-6, -22 + i * 15 - (i ? 3 : 0), 260, 5, i % 2 ? '#e0a800' : '#ffe48a', 0, 'pan')) + rect(254, -22, 18, 44, LIGHT) + rect(272, -22, 26, 44, '#ff8f8f', 6), move(150, 204, -14)) + g('taille', path('M-62 -56H48L34 56H-48z', INK) + rect(-46, -30, 76, 14, LIGHT, 3) + circle(-8, -23, 5, INK), move(122, 212, -14))),
  move: (el) => {
    const k = all(el, '.cop'), c0 = one(el, '.crayon'), p = all(el, '.pan'), ta = one(el, '.taille'), co = one(el, '.copeau');
    return (t) => {
      const c = t % 5.5, u = clamp(c / 4.2), push = Math.sin(t * 9);
      k.forEach((x) => trace(x, u));
      tr(co, move(100, 96, -u * 200, 1 - ease((c - 4.9) / .5) * .98));
      tr(c0, move(152 - u * 22 + push * 2, 204 + push, -14)); p.forEach((x, i) => tr(x, 'translate(0 ' + f1((i * 11 + t * 30) % 39 - i * 15 + (i ? 3 : 0)) + ')')); tr(ta, move(122, 212, -14 + push * 1.6));
    };
  },
};
const POSES = times(6, (i) => { const a = i / 6 * TAU, k = Math.sin(a) * 26; return g('pose', circle(0, -64, 17, 'none').replace('/>', ' stroke="' + INK + '" stroke-width="5"/>') + line('M0 -46V6M0 6L' + f1(-k) + ' 32L' + f1(-k * 1.5 - 5) + ' 60M0 6L' + f1(k) + ' 34L' + f1(k * 1.5 - 5) + ' 60M0 -32L' + f1(k) + ' -12L' + f1(k * 1.2 + 14) + ' -20M0 -32L' + f1(-k) + ' -10L' + f1(-k * 1.2 + 14) + ' -14', INK, 6), i ? 'scale(0)' : ''); });
/** Le folioscope défile, le dessin court et prend de la couleur. */
const folio: Anim = {
  svg: () => wrap(346, 300, times(6, (i) => rect(58 + i * 4, 40 + i * 6, 220, 230, i % 2 ? '#d9cfbd' : WHITE, 4)) + rect(58, 34, 220, 230, WHITE, 4) + times(5, (i) => line('M' + (90 + i * 44) + ' 236h' + (18 + i % 2 * 8), GREY, 4, 'sol')) + '<g transform="translate(168 158) scale(1.25)"><g class="couleur">' + circle(0, -64, 17, YELLOW) + rect(-13, -46, 26, 54, RED, 9) + '</g>' + POSES + '</g>' + path('M58 34H278V264Q168 250 58 264z', PAPER, 'page')),
  move: (el) => {
    const p = all(el, '.pose'), pg = one(el, '.page'), s = all(el, '.sol'), c0 = one(el, '.couleur');
    return (t) => {
      const n = Math.floor(t * 11) % 6, u = t * 5.5 % 1;
      p.forEach((x, i) => tr(x, i === n ? 'scale(1)' : 'scale(0)'));
      tr(pg, 'translate(58 34) skewX(' + f1(-u * 16) + ') scale(1 ' + (u < .5 ? 1 - u * 2 : 0).toFixed(3) + ') translate(-58 -34)'); show(pg, u < .5 ? .85 : 0);
      s.forEach((x, i) => { const x0 = 90 + i * 44; tr(x, 'translate(' + f1(((x0 - 80 - t * 90) % 180 + 180) % 180 + 76 - x0) + ' 0)'); });
      show(c0, ease((t % 6 - 1.5) / 1.5));
    };
  },
};

/* ---------- Classique : Boléro ---------- */

/** Le bouton tourne tout doucement, la barre grandit jusqu'à sortir. */
const volume: Anim = {
  svg: () => wrap(346, 300, times(9, (i) => { const a = (-135 + i * 33.75) * Math.PI / 180; return circle(112 + Math.sin(a) * 112, 174 - Math.cos(a) * 112, 5, INK); }) + '<g transform="translate(112 174)">' + circle(0, 0, 90, INK) + g('k', rect(-6, -80, 12, 46, PAPER, 6), 'rotate(40)') + '</g>' + rect(258, 26, 70, 268, 'rgba(255,255,255,.35)', 6) + rect(258, 120, 70, 174, RED, 6, 'barre')),
  move: (el) => {
    const k = one(el, '.k'), b = one(el, '.barre');
    return (t) => {
      const c = t % 9, u = clamp(c / 8), f = ease((c - 8.4) / .5), v = u * (1 - f), h = Math.min(268, 12 + v * v * 262 + hit(t, 1.2, 6) * (6 + v * 14));
      tr(k, 'rotate(' + f1(-135 + v * 270) + ')'); set(b, 'y', f1(294 - h)); set(b, 'height', f1(h));
    };
  },
};
const RYTHME = [0, .333, .444, .555, .667, 1, 1.333, 1.444, 1.555, 1.667]; // une noire, un triolet : le rythme du Boléro
/** Les baguettes répètent, le compteur court jusqu'à 169. */
const caisse: Anim = {
  svg: () => wrap(346, 300, g('cpt', rect(92, 4, 162, 72, INK, 10) + times(3, (i) => rect(104 + i * 48, 14, 42, 52, PAPER, 4) + label(125 + i * 48, 56, 44, INK, String([1, 6, 9][i]), 'chiffre'))) + g('tambour', path('M44 176V246Q173 306 302 246V176z', RED) + times(7, (i) => line('M' + (56 + i * 39) + ' ' + (206 + Math.sin(i / 6 * Math.PI) * 14) + 'l0 44', LIGHT, 6)) + '<ellipse cx="173" cy="176" rx="136" ry="38" fill="' + LIGHT + '"/><ellipse cx="173" cy="173" rx="124" ry="31" fill="' + WHITE + '"/>') + g('bag', rect(-3.5, -150, 9, 150, WOOD, 4) + circle(1, 0, 8, WOOD), move(150, 170, -42)) + g('bag', rect(-3.5, -150, 9, 150, WOOD, 4) + circle(1, 0, 8, WOOD), move(198, 170, 42))),
  move: (el) => {
    const b = all(el, '.bag'), ch = all(el, '.chiffre'), ta = one(el, '.tambour');
    return (t) => {
      const q = t * 1.3 % 2, i = RYTHME.reduce((a, r, j) => (r <= q ? j : a), 0), since = q - RYTHME[i], h = Math.exp(-since * 12);
      b.forEach((x, j) => tr(x, move(j ? 198 : 150, 170 - (i % 2 === j ? 1 - h : 1) * 30, (j ? 42 : -42) + (i % 2 === j ? (1 - h) : 1) * (j ? 12 : -12))));
      tr(ta, 'translate(0 ' + f1(h * 3) + ')');
      const n = String(Math.min(169, Math.floor(t * 16) % 190)).padStart(3, '0'); ch.forEach((x, j) => { if (x.textContent !== n[j]) x.textContent = n[j]; });
    };
  },
};
/** Les notes tombent de la partition, la page fait la révérence. */
const partition: Anim = {
  svg: () => wrap(346, 300, g('page', rect(63, 6, 220, 262, WHITE, 4) + times(3, (r) => times(5, (i) => rect(83, 44 + r * 74 + i * 9, 180, 2, INK)))) + times(9, (i) => g('n', '<g transform="scale(.8)">' + note(i % 4 ? INK : RED) + '</g>', move(104 + i % 3 * 62, 70 + Math.floor(i / 3) * 74))) + rect(-60, 288, 466, 6, INK)),
  move: (el) => {
    const p = one(el, '.page'), n = all(el, '.n');
    return (t) => {
      const c = t % 6.5, b = Math.sin(clamp((c - 3.6) / 1.4) * Math.PI);
      tr(p, 'translate(173 268) skewX(' + f1(-b * 14) + ') scale(1 ' + (1 - b * .42).toFixed(3) + ') translate(-173 -268)');
      n.forEach((x, i) => { const y0 = 70 + Math.floor(i / 3) * 74, u = clamp((c - .8 - (i * 5 % 9) * .18) / .9), out = ease((c - 5.7) / .4); tr(x, move(104 + i % 3 * 62 + u * (i % 2 ? 14 : -14), out ? y0 : 282 - (282 - y0) * drop(u), out ? 0 : u * (i % 2 ? 80 : -70))); show(x, out ? out : 1); });
    };
  },
};

/* ---------- Bossa nova : Chega de Saudade ---------- */

const ACOUSTIQUE = rect(-9, -150, 18, 120, WOOD, 3) + rect(-13, -178, 26, 32, INK, 4) + path('M0 -46Q44 -46 40 -10Q36 10 54 32Q66 84 0 86Q-66 84 -54 32Q-36 10 -40 -10Q-44 -46 0 -46z', '#e0a052') + circle(0, 8, 17, INK) + rect(-22, 48, 44, 8, INK, 3) + times(4, (i) => line('M' + (-5 + i * 3.4) + ' -150V50', PAPER, 1.3));
/** La guitare descend la rue avec sa valise, jusqu'à la petite maison. */
const ruelle: Anim = {
  svg: () => wrap(346, 300, circle(56, 44, 32, YELLOW) + path('M-80 150L420 280V460H-80z', '#8a5a3a') + times(9, (i) => rect(-60 + i * 56, 170 + i * 14.5, 26, 7, '#6b3f22', 3)) + path('M236 142H330V262L236 238z', WHITE) + path('M222 146L283 88L346 146z', RED) + rect(268, 180, 34, 72, BLUE) + rect(244, 160, 18, 22, YELLOW) + rect(308, 160, 18, 22, YELLOW) + g('gui', ACOUSTIQUE + rect(16, -138, 56, 42, RED, 6) + line('M32 -138v-12h24v12', INK, 5), move(110, 150, 14, .82)), true),
  move: (el) => {
    const k = one(el, '.gui');
    return (t) => {
      const c = t % 6, u = 1 - (1 - clamp(c / 3.4)) ** 1.6, x = -60 + u * 230, v = u < 1 ? 1 : 0, y = 150 + (x + 80) * .26 - 78;
      tr(k, move(x + ease((c - 5.4) / .5) * 90, y - Math.abs(Math.sin(c * 7)) * 16 * v, 15 + Math.sin(c * 7) * 9 * v, .82 * (1 - ease((c - 5.4) / .5) * .9)));
    };
  },
};
/** La douche laisse tomber des notes, qui rebondissent sur le carrelage. */
const douche: Anim = {
  svg: () => wrap(346, 300, times(8, (r) => times(9, (i) => rect(-60 + i * 54, -110 + r * 54, 50, 50, (r + i) % 5 ? '#bfe6df' : WHITE, 3))) + line('M320 -60V40Q320 56 304 56H196Q173 56 173 76', INK, 12) + path('M108 108Q112 70 173 70T238 108z', LIGHT) + rect(102, 104, 142, 12, INK, 6) + times(9, (i) => g('goutte', '<g transform="scale(.8)">' + note([INK, RED, BLUE][i % 3]) + '</g>', move(112 + i % 3 * 58, 158 + Math.floor(i / 3) * 52))) + rect(-60, 288, 466, 40, INK), true),
  move: (el) => {
    const go = all(el, '.goutte');
    return (t) => go.forEach((x, i) => {
      const u = (t * .52 + (i * 4 % 9) / 9) % 1, x0 = 116 + (i * 5 % 9) * 14, s = (x0 - 173) / 57, y = u < .5 ? 126 + 152 * (u / .5) ** 2 : 278 - Math.sin((u - .5) / .5 * Math.PI) * 66;
      tr(x, move(x0 + s * u * 40 + (u > .5 ? s * (u - .5) * 130 : 0), y, u > .5 ? (u - .5) * 240 * (s < 0 ? -1 : 1) : 0)); show(x, u < .04 ? 0 : (1 - u) * 6);
    });
  },
};
const tranche = (i: number): string => '<defs><clipPath id="hj-tr' + i + '"><path d="' + ['M0 0L-20 -160H-200V120L-60 90z', 'M0 0L-20 -160H200V40L70 20z', 'M0 0L70 20L200 40V200H-200V120L-60 90z'][i] + '"/></clipPath></defs><g clip-path="url(#hj-tr' + i + ')">' + vinyl(124, YELLOW) + '</g>';
/** Le disque se casse en trois, les morceaux dansent, puis se recollent. */
const brise: Anim = {
  svg: () => wrap(346, 300, times(3, (i) => g('part', tranche(i), move(173 + [-14, 16, 0][i], 148 + [-6, -8, 14][i], [-6, 7, 3][i])))),
  move: (el) => {
    const p = all(el, '.part'), dx = [-34, 36, 2], dy = [-14, -18, 34];
    return (t) => {
      const c = t % 6, u = clamp((c - .8) / .16) * (1 - ease((c - 4.8) / .4)), d = u * ease((c - 1.3) / .4);
      p.forEach((x, i) => tr(x, move(173 + dx[i] * u + Math.sin(t * 5 + i * 2) * 8 * d, 148 + dy[i] * u - Math.abs(Math.sin(t * 5 + i)) * 16 * d, u * [-10, 12, 5][i] + Math.sin(t * 5 + i * 2) * 11 * d)));
    };
  },
};

/* ---------- Acid house : Voodoo Ray ---------- */

/** Du disque de sketchs sortent des éclats de rire. */
const rires: Anim = {
  svg: () => wrap(346, 300, g('disque', vinyl(118, ORANGE), move(173, 170)) + times(9, (i) => g('rire', path('M-34 -10Q0 6 34 -10Q30 28 0 28T-34 -10z', [RED, YELLOW, WHITE][i % 3]) + (i % 3 ? '' : path('M-24 -5Q0 5 24 -5L22 3Q0 12 -22 3z', WHITE)), move(60 + i % 3 * 112, 40 + Math.floor(i / 3) * 90, i * 30 - 90, .8)))),
  move: (el) => {
    const d = one(el, '.disque'), r = all(el, '.rire');
    return (t) => {
      tr(d, move(173, 170 - hit(t, 3) * 7, t * 130 % 360));
      r.forEach((x, i) => { const u = (t * .4 + i / 9) % 1, a = i * 2.4 + t * .2, z = 40 + u * 170; tr(x, move(173 + Math.cos(a) * z, 160 + Math.sin(a) * z * .95 - u * 20, Math.sin(t * 9 + i) * 16, .35 + u * .85)); show(x, Math.min(1, u * 7) * (1 - ease((u - .8) / .2))); });
    };
  },
};
const ONDE_RUBAN = (n: number, x0: number, c: string): string => times(n, (i) => { const h = 14 + (i * 37 % 34); return rect(x0 + i * 13, 128 - h / 2, 7, f1n(h), c, 3); });
const f1n = (n: number): number => Math.round(n);
/** Le ruban entre dans la petite boîte ; le couvercle claque et coupe le bout. */
const boite: Anim = {
  svg: () => wrap(346, 300, g('ruban', rect(-150, 98, 344, 60, YELLOW) + ONDE_RUBAN(25, -138, INK)) + g('bout', rect(0, -30, 92, 60, YELLOW) + '<g transform="translate(0 -128)">' + ONDE_RUBAN(6, 10, INK) + '</g>', move(96, 128)) + rect(194, 78, 160, 170, INK, 12) + rect(210, 176, 128, 50, '#3a3d40', 5) + times(3, (i) => circle(232 + i * 42, 201, 12, [RED, YELLOW, GREEN][i], 'led')) + rect(188, 92, 16, 72, '#55595c', 4) + g('lame', rect(-6, -76, 22, 76, RED, 4), move(188, 92))),
  move: (el) => {
    const r = one(el, '.ruban'), b = one(el, '.bout'), l = one(el, '.lame'), d = all(el, '.led');
    return (t) => {
      const c = t % 5.4, u = clamp(c / 2.6), cut = clamp((c - 2.6) / .1) * (1 - ease((c - 4.8) / .4)), f = Math.max(0, c - 2.75);
      tr(r, 'translate(' + f1(c < 2.6 ? -210 + u * 210 : 0) + ' 0)'); show(r, c < 2.65 ? 1 : 0);
      tr(b, move(96 - f * 26, Math.min(256, 128 + f * f * 420), Math.max(-18, -f * 60))); show(b, c < 2.65 ? 0 : 1 - ease((c - 4.8) / .4));
      tr(l, move(188, 92 + cut * 74)); d.forEach((x, i) => set(x, 'fill', c > 2.6 ? RED : u * 3 > i ? [GREEN, YELLOW, RED][i] : '#55595c'));
    };
  },
};
const BARRES = [70, 120, 176, 130, 190, 150, 110, 160];
/** Le son perd son dernier bout ; le reste se met à briller et à onduler. */
const barres: Anim = {
  svg: () => wrap(346, 300, BARRES.map((h, i) => rect(4 + i * 43, 140 - h / 2, 30, h, i > 5 ? GREY : [RED, ORANGE, YELLOW][i % 3], 8, 'barre')).join('')),
  move: (el) => {
    const b = all(el, '.barre');
    return (t) => {
      const c = t % 6, f = Math.max(0, c - 1.2), on = ease((c - 1.6) / .5) * (1 - ease((c - 5.6) / .3));
      b.forEach((x, i) => {
        if (i > 5) { const k = c > 5.6 ? -260 * (1 - ease((c - 5.6) / .4)) : f * f * 520; tr(x, 'translate(' + f1(c > 5.6 ? 0 : f * 30) + ' ' + f1(k) + ') rotate(' + f1(c > 5.6 ? 0 : f * 34) + ' ' + (19 + i * 43) + ' 140)'); show(x, c > 5.6 ? ease((c - 5.6) / .4) : 1.2 - f * 2.4); return; }
        tr(x, 'translate(0 ' + f1(Math.sin(t * 5 - i * .9) * 24 * on) + ')'); set(x, 'fill', on > .4 ? ['#ff5a3a', YELLOW, '#fff0b8'][(i + Math.floor(t * 4)) % 3] : [RED, ORANGE, YELLOW][i % 3]);
      });
    };
  },
};

/* ---------- Hip-hop : Walk This Way ---------- */

/** La bobine tourne, le film s'en va en boitant. */
const film: Anim = {
  svg: () => wrap(346, 300, line('M110 206H252', INK, 34, 'pell') + line('M110 206H252', PAPER, 8, 'pell2', 'stroke-dasharray="1 15"') + g('fleche', path('M0 -46L74 0L0 46z', INK), move(258, 206)) + g('bob', circle(0, 0, 98, INK) + times(5, (i) => circle(Math.sin(i * TAU / 5) * 56, -Math.cos(i * TAU / 5) * 56, 24, YELLOW)) + circle(0, 0, 13, YELLOW), move(110, 126)) + rect(-60, 262, 466, 6, INK)),
  move: (el) => {
    const b = one(el, '.bob'), f = one(el, '.fleche'), p = one(el, '.pell'), p2 = one(el, '.pell2');
    return (t) => {
      const c = t * 1.5 % 2, long = c < 1.3, h = long ? Math.sin(c / 1.3 * Math.PI) * 8 : Math.sin((c - 1.3) / .7 * Math.PI) * 28, y = 208 - h, d = 'M110 208C160 ' + f1(208 + h) + ' 200 ' + f1(208 - h * 1.4) + ' 252 ' + f1(y);
      tr(b, move(110, 126, t * 90 % 360)); set(p, 'd', d); set(p2, 'd', d); set(p2, 'stroke-dashoffset', f1(-t * 60 % 16)); tr(f, move(252, y, long ? 4 : -16));
    };
  },
};
/** Le DJ ramène toujours le disque au même endroit : juste la batterie. */
const boucle: Anim = {
  svg: () => wrap(346, 300, g('disque', circle(0, 0, 168, INK) + times(5, (i) => '<circle r="' + (156 - i * 15) + '" fill="none" stroke="#4a4e51" stroke-width="2"/>') + path('M0 0L' + f1(Math.sin(-.42) * 168) + ' ' + f1(-Math.cos(.42) * 168) + 'A168 168 0 0 1 ' + f1(Math.sin(.42) * 168) + ' ' + f1(-Math.cos(.42) * 168) + 'z', RED) + circle(0, 0, 58, YELLOW) + rect(-4, -50, 8, 26, INK) + circle(0, 0, 6, INK), move(173, 176)) + path('M173 32L152 -8H194z', WHITE) + rect(166, -26, 14, 24, WHITE) + g('main', times(4, (i) => rect(-34 + i * 18, -58 + Math.abs(i - 1.5) * 6, 15, 60, '#8a5a3a', 7.5)) + rect(-36, -14, 74, 62, '#8a5a3a', 22) + rect(-32, 40, 66, 120, YELLOW, 6), move(264, 220, -30))),
  move: (el) => {
    const d = one(el, '.disque'), m = one(el, '.main');
    return (t) => {
      const c = t % 1.6, a = c < 1.15 ? -24 + c / 1.15 * 48 : 24 - ease((c - 1.15) / .4) * 48, r = c > 1.1 ? 1 : 0;
      tr(d, move(173, 176, a)); tr(m, 'translate(173 176) rotate(' + f1(r ? a - 4 : 20) + ') translate(' + (r ? 91 : 118) + ' 44) rotate(-30)');
    };
  },
};
/** Le mur se fissure et le micro passe au travers. */
const mur: Anim = {
  svg: () => wrap(346, 300, g('gui', GUITARE(BLUE), move(286, 216, 8, .92)) + times(28, (i) => { const r = Math.floor(i / 4); return rect(104 + i % 4 * 34 - r % 2 * 16, 6 + r * 42, 31, 38, i % 3 ? '#c9552f' : ORANGE, 2, 'brique'); }) + line('M168 0L150 60L186 110L148 160L180 210L160 300', INK, 6, 'fente', TRACE) + g('mic', rect(-120, -13, 100, 26, INK, 9) + rect(-32, -22, 14, 44, YELLOW, 5) + rect(-24, -32, 74, 64, INK, 30) + times(3, (i) => rect(-4 + i * 15, -27, 4, 54, GREY)), move(80, 150))),
  move: (el) => {
    const b = all(el, '.brique'), f = one(el, '.fente'), m = one(el, '.mic'), k = one(el, '.gui');
    return (t) => {
      const c = t % 5.6, n = c < 2.1 ? c % .7 : 9, coup = n < .2 ? (n / .2) ** 2 : n < .7 ? 1 - ease((n - .2) / .4) : 0, go = c - 2.25, w = clamp(go / .5), end = ease((c - 5) / .5);
      tr(m, move(c < 2.1 ? 30 + coup * 26 : 30 + ease(w) * 160 * (1 - end), 150));
      trace(f, clamp((Math.floor(c / .7) + (n > .2 ? 1 : 0)) / 3)); show(f, go > 0 ? 0 : 1);
      b.forEach((x, i) => { const r = Math.floor(i / 4), dy = r - 3, dx = i % 4 - 1.5, mid = Math.abs(dy) < 2, u = mid && go > .1 ? go - .1 : 0; tr(x, u && !end ? 'translate(' + f1((60 + dx * 40) * u * 1.6) + ' ' + f1(dy * 80 * u + u * u * 330) + ') rotate(' + f1(u * (dx * 90)) + ' ' + (120 + i % 4 * 34) + ' ' + (25 + r * 42) + ')' : 'translate(' + (n > .18 && n < .3 ? 3 : 0) + ' 0)'); show(x, end ? 1 : 1.3 - u * 1.9); });
      tr(k, move(286, 216 - (w ? hit(t, 2.4) * 12 * (1 - end) : 0), 8, .92));
    };
  },
};

/* ---------- Rock : Smoke on the Water ---------- */

/** La fusée monte en vrille et s'ouvre en gerbe d'étincelles. */
const fusee: Anim = {
  svg: () => wrap(346, 300, rect(-60, 0, 466, 10, YELLOW) + line('M70 296C240 250 60 190 190 150S150 60 214 26', ORANGE, 9, 'trainee', TRACE) + times(12, (i) => { const a = (i + .5) / 12 * Math.PI; return line('M' + f1(214 + Math.cos(a) * 26) + ' ' + f1(30 + Math.sin(a) * 26) + 'L' + f1(214 + Math.cos(a) * (70 + i % 3 * 26)) + ' ' + f1(30 + Math.sin(a) * (70 + i % 3 * 26)), i % 2 ? YELLOW : RED, 7, 'et'); }) + g('fusee', rect(-9, -20, 18, 44, RED, 4) + path('M-9 -20L0 -42L9 -20z', WHITE), move(70, 290))),
  move: (el) => {
    const l = one(el, '.trainee') as SVGPathElement, f = one(el, '.fusee'), e = all(el, '.et');
    let long = 0; try { long = l.getTotalLength(); } catch { /* hors écran */ }
    return (t) => {
      const c = t % 3.4, u = clamp(c / 1.4) ** 1.4, p = long ? l.getPointAtLength(long * u) : { x: 214, y: 30 }, q = long ? l.getPointAtLength(Math.min(long, long * u + 4)) : p, x = c - 1.4;
      trace(l, u); show(l, x > 0 ? 1 - x * .7 : 1);
      tr(f, move(p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90)); show(f, x > 0 ? 0 : 1);
      e.forEach((s, i) => { const v = x - i % 4 * .05; show(s, v < 0 ? 0 : 1.7 - v * .9 - (Math.floor(t * 18 + i) % 3 ? 0 : .3)); const k = .2 + (1 - Math.exp(-Math.max(0, v) * 3)) * 1.1; tr(s, 'translate(214 ' + f1(30 + Math.max(0, v) ** 2 * 22) + ') scale(' + k.toFixed(2) + ') translate(-214 -30)'); });
    };
  },
};
const bande = (y: number, e: number, a: number, ph: number): string => { let h = '', b = ''; for (let x = -80; x <= 426; x += 14) { h += (h ? 'L' : 'M') + x + ' ' + f1(y - e + Math.sin(x / 34 + ph) * a); b = 'L' + x + ' ' + f1(y + e + Math.sin(x / 41 + ph * 1.2) * a) + b; } return h + b + 'z'; };
/** La fumée s'étale sur le lac et devient un manche de guitare. */
const fumee: Anim = {
  svg: () => wrap(346, 300, path('M-80 215V190L20 96L84 150L176 60L262 146L330 90L430 190V215z', '#3a4a72') + path(bande(116, 32, 12, 0), LIGHT, 'fum') + g('manche', times(8, (i) => rect(-30 + i * 56, 84, 6, 64, GREY)) + times(4, (i) => circle(54 + i * 84, 116, 7, INK)) + times(4, (i) => rect(-80, 92 + i * 15, 506, 2, INK))) + path(wave(196, 6, 0) + 'V460H-80z', '#3f7fbf', 'eau') + path(wave(236, 6, 2) + 'V460H-80z', '#2a5f9a', 'eau2'), true),
  move: (el) => {
    const f = one(el, '.fum'), m = one(el, '.manche'), e = one(el, '.eau'), e2 = one(el, '.eau2');
    return (t) => {
      const c = t % 8, u = ease((c - 2.4) / 1.4) * (1 - ease((c - 7) / .8));
      set(f, 'd', bande(116, 32, 20 * (1 - u), t * 1.1)); show(m, u * u); tr(m, 'translate(' + f1(Math.sin(t * .8) * 8) + ' 0)'); tr(f, 'translate(0 ' + f1(Math.sin(t * .9) * 5 * (1 - u)) + ')');
      set(e, 'd', wave(196, 6, t * 1.4) + 'V460H-80z'); set(e2, 'd', wave(236, 6, 2 - t * 1.1) + 'V460H-80z');
    };
  },
};
/** Le câble court du camion jusqu'au bout du couloir ; l'ampli sursaute. */
const couloir: Anim = {
  svg: () => wrap(346, 300, rect(96, 30, 270, 222, CREAM) + times(3, (i) => rect(122 + i * 58, 82, 40, 122, RED, 2) + circle(154 + i * 58, 146, 3.5, YELLOW)) + rect(-60, 252, 466, 6, INK) + line('M64 226C96 292 130 214 172 236S236 262 262 232', INK, 7, 'cable', TRACE) + g('ampli', rect(-40, -82, 80, 82, INK, 7) + circle(0, -34, 26, '#55595c') + circle(0, -34, 11, INK) + times(3, (i) => circle(-20 + i * 20, -71, 4.5, YELLOW)), move(300, 252)) + g('camion', rect(-60, 130, 126, 96, BLUE, 6) + path('M66 160H92Q100 160 102 170L106 196V226H66z', YELLOW) + rect(74, 168, 20, 22, NIGHT, 3) + circle(-20, 230, 21, INK) + circle(-20, 230, 9, LIGHT) + circle(76, 230, 21, INK) + circle(76, 230, 9, LIGHT)) + times(3, (i) => line('M' + (270 + i * 30) + ' 150l' + (i - 1) * 10 + ' -26', RED, 8, 'son'))),
  move: (el) => {
    const l = one(el, '.cable'), a = one(el, '.ampli'), s = all(el, '.son'), k = one(el, '.camion');
    return (t) => {
      const c = t % 6, u = ease((c - .3) / 1.7), on = c > 2 && c < 5.6, h = on ? [1, 0, .8, 0, 1, .6, 0, 0][Math.floor((c - 2) * 5) % 8] * hit((c - 2), 5, 2.4) : 0;
      trace(l, u * (1 - ease((c - 5.6) / .3))); const j = c > 2 ? Math.exp(-(c - 2) * 5) : 0;
      tr(a, move(300, 252 - Math.sin(clamp((c - 2) / .4) * Math.PI) * 36 - h * 5, Math.sin(t * 50) * (j * 5 + h * 2), 1 + h * .07)); s.forEach((x) => show(x, h * 1.6)); tr(k, 'translate(0 ' + f1(Math.sin(t * 30) * 1.2) + ')');
    };
  },
};

/* ---------- Salsa : Pedro Navaja ---------- */

const CHAPEAU = '<ellipse cx="0" cy="0" rx="78" ry="15" fill="' + INK + '"/>' + path('M-42 -2Q-46 -58 -26 -60Q0 -46 26 -60Q46 -58 42 -2z', INK) + path('M-43 -20Q0 -10 43 -20L42 -4Q0 6 -42 -4z', RED);
/** Un chapeau file le long du mur, sous un lampadaire fatigué. */
const lampadaire: Anim = {
  svg: () => wrap(346, 300, times(7, (r) => times(6, (i) => rect(i * 76 - 70 + r % 2 * 38, r * 36 + 6, 71, 31, '#7a3a2a', 2))) + path('M210 34L70 300H350z', YELLOW, 'lum') + rect(280, 10, 10, 280, INK) + path('M285 14Q285 -8 250 -4L210 4V18z', INK) + rect(190, 14, 48, 16, INK, 6) + g('chap', CHAPEAU + path('M-30 10H30L44 104H-44z', NIGHT) + circle(-13, 6, 0, PAPER), move(120, 194)) + rect(-60, 288, 466, 40, INK), true),
  move: (el) => {
    const l = one(el, '.lum'), c0 = one(el, '.chap');
    return (t) => {
      const c = t % 5.5, x = c < 1.7 ? -110 + ease(c / 1.7) * 310 : c < 3.6 ? 200 : 200 + ease((c - 3.6) / 1.5) * 260, still = c > 1.7 && c < 3.6;
      show(l, (t % 2.3 > 1.7 && Math.floor(t * 17) % 2 ? .08 : .78)); tr(c0, move(x, 194 - (still ? 0 : Math.abs(Math.sin(c * 8)) * 7), still ? Math.sin((c - 1.7) * 3.3) * 7 : 6));
    };
  },
};
/** Le sable coule, déborde et recouvre les boutons de la radio. */
const sablier: Anim = {
  svg: () => wrap(346, 300, rect(40, 176, 266, 116, RED, 12) + circle(100, 234, 40, INK) + circle(100, 234, 24, GREY) + rect(160, 196, 126, 26, YELLOW, 4) + rect(226, 192, 5, 34, INK) + times(3, (i) => circle(178 + i * 44, 252, 13, INK)) + path('M132 20H214Q214 78 180 96Q214 114 214 172H132Q132 114 166 96Q132 78 132 20z', 'rgba(255,255,255,.55)') + path('M139 40H207Q202 76 173 92Q144 76 139 40z', '#e0a052', 'haut') + rect(171, 92, 4, 78, '#e0a052') + path('M140 172Q173 120 206 172z', '#e0a052', 'bas') + rect(122, 10, 102, 12, WOOD, 4) + rect(122, 170, 102, 12, WOOD, 4) + path('M60 176H286Q250 210 173 200T60 176z', '#e0a052', 'coule') + times(12, (i) => circle(140 + i * 6, 184, 4, '#e0a052', 'grain'))),
  move: (el) => {
    const h = one(el, '.haut'), b = one(el, '.bas'), k = one(el, '.coule'), gr = all(el, '.grain');
    return (t) => {
      const c = t % 7, u = clamp(c / 5.5) * (1 - ease((c - 6.4) / .5)), y = 40 + 46 * u;
      set(h, 'd', 'M' + f1(139 + 26 * u * u) + ' ' + f1(y) + 'H' + f1(207 - 26 * u * u) + 'Q' + f1(202 - 20 * u) + ' ' + f1(76 + 12 * u) + ' 173 92Q' + f1(144 + 20 * u) + ' ' + f1(76 + 12 * u) + ' ' + f1(139 + 26 * u * u) + ' ' + f1(y) + 'z');
      set(b, 'd', 'M136 172Q173 ' + f1(166 - 120 * u) + ' 210 172z');
      const o = ease((u - .25) / .75); const g0 = f1(130 - 96 * o), d0 = f1(216 + 96 * o), y0 = f1(178 + 110 * o); set(k, 'd', 'M' + g0 + ' 178Q173 ' + f1(176 - o * 26) + ' ' + d0 + ' 178C' + d0 + ' ' + y0 + ' ' + g0 + ' ' + y0 + ' ' + g0 + ' 178z');
      gr.forEach((x, i) => { const v = (t * 1.1 + i / 12) % 1, s = i % 2 ? 1 : -1; tr(x, 'translate(' + f1(173 + s * (30 + o * 70 + v * 26) - +x.getAttribute('cx')!) + ' ' + f1(v * v * 110 - 4) + ')'); show(x, o > .1 ? 1 - v : 0); });
    };
  },
};
/** Le chapeau posé au sol se soulève, regarde autour de lui, et file. */
const coucou: Anim = {
  svg: () => wrap(346, 300, rect(-60, 262, 466, 6, INK) + g('yeux', rect(-34, -34, 68, 44, INK, 14) + times(2, (i) => circle(-15 + i * 30, -14, 12, WHITE) + circle(-15 + i * 30, -14, 5.5, INK, 'oeil')), move(173, 250)) + times(3, (i) => line('M' + (40 - i * 12) + ' ' + (196 + i * 24) + 'h' + (56 - i * 8), PAPER, 6, 'vent')) + g('chap', '<g transform="scale(1.35)">' + CHAPEAU + '</g>', move(173, 214, -5))),
  move: (el) => {
    const h = one(el, '.chap'), y = one(el, '.yeux'), o = all(el, '.oeil'), v = all(el, '.vent');
    return (t) => {
      const c = t % 6.2, up = ease((c - 1.4) / .3) * (1 - ease((c - 4.4) / .2)), l = c < 2 ? 0 : c < 2.9 ? -1 : c < 3.8 ? 1 : 0, run = Math.max(0, c - 4.7), x = 173 + run * run * 420, back = c > 5.9 ? 1 : 0;
      tr(h, move(x, 246 - up * 62 - (run ? Math.abs(Math.sin(c * 20)) * 8 : 0), up * l * 7 + (run ? 7 : 0))); tr(y, move(x, 250 - up * 2)); show(y, up > .05 || run ? 1 : 0);
      o.forEach((e) => tr(e, 'translate(' + l * 6 + ' 0)')); v.forEach((e, i) => { show(e, run > .1 ? 1.4 - run * 1.6 : 0); tr(e, 'translate(' + f1(60 + run * 120 + i * 6) + ' 0)'); });
      if (back) { const u = ease((c - 5.9) / .3); tr(h, move(173, 246 - 300 * (1 - u))); show(y, 0); }
    };
  },
};

/* ---------- Musiques de film : Les Dents de la mer ---------- */

/** Le requin mécanique avance, crache un boulon et coule tout droit. */
const requin: Anim = {
  svg: () => wrap(346, 300, path(wave(56, 6, 0) + 'V460H-80z', '#3f8fc0', 'eau') + g('requin', path('M-140 6Q-60 -62 60 -34Q124 -20 146 4Q120 40 40 44Q-60 50 -140 6z', LIGHT) + path('M-10 -46L26 -104L48 -38z', GREY) + path('M-128 6L-176 -44L-158 8L-176 52z', GREY) + path('M20 42L4 84L58 40z', GREY) + path('M146 4Q110 14 78 12L88 30Q124 26 146 4z', INK) + times(5, (i) => path('M' + (84 + i * 11) + ' 13l5 10l5 -11z', WHITE)) + circle(84, -12, 8, INK) + circle(86, -14, 2.5, WHITE) + rect(-60, -34, 54, 40, '#b4babd', 3) + [[-54, -28], [-12, -28], [-54, 0], [-12, 0]].map(([x, y]) => circle(x, y, 3, INK)).join('') + line('M-104 -4l8 -14l8 26l8 -26l8 26l8 -20', RED, 4, 'ressort'), move(173, 130)) + g('boulon', '<g transform="scale(.95)">' + path('M-14 -8L0 -16L14 -8V8L0 16L-14 8z', YELLOW) + circle(0, 0, 6, INK) + '</g>', move(300, 90)) + times(5, (i) => '<circle class="b" cx="' + (150 + i * 12) + '" cy="120" r="' + (5 + i * 2) + '" fill="none" stroke="' + WHITE + '" stroke-width="4"/>'), true),
  move: (el) => {
    const r = one(el, '.requin'), b = one(el, '.boulon'), e = one(el, '.eau'), bu = all(el, '.b');
    return (t) => {
      const c = t % 6.5, x = -130 + ease(c / 2.2) * 303, k = c > 2.2 && c < 3.1 ? Math.sin(t * 40) * 6 : 0, s = Math.max(0, c - 3.1), j = c - 2.6;
      tr(r, move(x + k, 136 + Math.sin(t * 3) * 6 * (s ? 0 : 1) + s * s * 90, s ? Math.min(90, s * 120) * 0 - Math.min(74, s * 90) : Math.sin(t * 5) * 3));
      tr(b, move(270 + j * 60, 120 - j * 210 + j * j * 260, j * 400)); show(b, j > 0 && j < 2 ? 1 : 0); set(e, 'd', wave(56, 6, t * 1.6) + 'V460H-80z');
      bu.forEach((q, i) => { const u = (c - 3.4 - i * .16) / 1.6; show(q, u > 0 && u < 1 ? 1 : 0); tr(q, 'translate(' + f1(Math.sin(u * 9 + i) * 8) + ' ' + f1(130 - u * 190) + ')'); });
    };
  },
};
/** Deux touches s'enfoncent à tour de rôle ; un aileron passe derrière. */
const aileron: Anim = {
  svg: () => wrap(346, 300, g('ail', path('M-44 0Q-14 -14 -2 -92Q44 -60 50 0z', GREY), move(220, 122)) + path(wave(116, 5, 0) + 'V150H-80z', '#3f8fc0', 'eau') + rect(-60, 128, 466, 20, RED) + times(8, (i) => rect(i * 47 - 14, 148, 44, 170, WHITE, 5, 'bl')) + times(7, (i) => [2, 6].includes(i) ? '' : rect(18 + i * 47, 148, 27, 96, INK, 3))),
  move: (el) => {
    const a = one(el, '.ail'), b = all(el, '.bl'), e = one(el, '.eau');
    return (t) => {
      const c = t % 8, sp = .9 + c * .32, ph = c * sp, n = Math.floor(ph) % 2, h = Math.exp(-(ph % 1) * 3);
      b.forEach((x, i) => { const on = i === 3 + n; tr(x, 'translate(0 ' + f1(on ? 11 * h : 0) + ')'); set(x, 'fill', on && h > .3 ? YELLOW : WHITE); });
      tr(a, move(-60 + (c / 8) * 480, 124 - h * 16, Math.sin(t * 3) * 4)); set(e, 'd', wave(116, 5, t * 2) + 'V150H-80z');
    };
  },
};
/** Deux ronds dans l'eau, de plus en plus proches et rapides. */
const ronds: Anim = {
  svg: () => wrap(346, 300, times(6, (i) => '<ellipse class="rond" cx="173" cy="' + (60 + i * 42) + '" rx="' + (30 + i * 24) + '" ry="' + (8 + i * 6) + '" fill="none" stroke="' + PAPER + '" stroke-width="' + (3 + i) + '"/>') + times(5, (i) => line('M' + (30 + i * 61 % 260) + ' ' + (30 + i * 56) + 'h34', '#3f6f96', 4)), true),
  move: (el) => {
    const r = all(el, '.rond');
    return (t) => {
      const c = t % 8.5, ph = 1.6 + c * (.9 + c * .16), n = Math.floor(ph);
      r.forEach((x, i) => {
        const k = n - ((n - i) % 6 + 6) % 6, age = (ph - k) / (.9 + c * .32), z = clamp(k / 16), s = k % 2 ? 1 : -1; // le k-ième rond : plus bas, plus gros
        show(x, k < 0 ? 0 : 1.3 - age * .62); set(x, 'cx', f1(173 + s * (74 - z * 40))); set(x, 'cy', f1(50 + z * 200)); set(x, 'rx', f1((14 + age * 58) * (.6 + z * 1.4))); set(x, 'ry', f1((4 + age * 17) * (.6 + z * 1.4)));
      });
    };
  },
};

/* ---------- Jeux vidéo : Tetris ---------- */

const ETOFFE = (c: string, c2: string, w: number): string => rect(-w / 2, -40, w, 40, c, 5) + rect(-w / 2, -24, w, 7, c2) + line('M' + (w / 2 - 8) + ' -36v32', 'rgba(0,0,0,.25)', 3);
/** Du panier du colporteur sortent des étoffes qui s'empilent comme des blocs. */
const colporteur: Anim = {
  svg: () => wrap(346, 300, rect(-60, 286, 466, 6, INK) + g('panier', path('M-70 -84H70L54 0H-54z', '#a8682a') + times(3, (i) => line('M' + (-64 + i * 5) + ' ' + (-62 + i * 24) + 'H' + (64 - i * 5), '#e0a052', 6)) + path('M-60 -84Q0 -170 60 -84', 'none') + line('M-58 -84Q0 -168 58 -84', '#a8682a', 9), move(86, 286)) + [[210, 0, 84], [294, 0, 84], [252, 1, 126], [210, 2, 84], [294, 2, 84], [252, 3, 126]].map(([x, r, w], i) => g('et', ETOFFE([RED, BLUE, YELLOW, GREEN, PINK, RED][i], [YELLOW, WHITE, RED, YELLOW, WHITE, WHITE][i], w), move(x, 286 - r * 41))).join('')),
  move: (el) => {
    const e = all(el, '.et'), p = one(el, '.panier'), pos = [[210, 0], [294, 0], [252, 1], [210, 2], [294, 2], [252, 3]];
    return (t) => {
      const c = t % 7, out = ease((c - 6.4) / .5); let k = 0;
      e.forEach((x, i) => { const a = c - .3 - i * .85, u = clamp(a / .5), v = clamp((a - .5) / .28), [px, r] = pos[i], y = 286 - r * 41; if (a > 0 && a < .3) k = Math.sin(a / .3 * Math.PI); tr(x, move(86 + (px - 86) * ease(u), u < 1 ? 220 - Math.sin(u * Math.PI / 2) * 150 : 70 + (y - 70) * v * v, 0, (.4 + u * .6) * (1 - out))); show(x, a > 0 ? 1 : 0); });
      tr(p, move(86, 286, Math.sin(t * 20) * k * 3, 1 + k * .05, 1 - k * .08));
    };
  },
};
/** Des notes carrées tombent sur l'écran et s'emboîtent. */
const console_: Anim = {
  svg: () => wrap(346, 300, g('cons', rect(70, -12, 206, 320, LIGHT, 18) + rect(86, 6, 174, 156, '#55595c', 10) + rect(104, 18, 138, 132, '#a8b84a', 0) + times(18, (i) => rect(104 + i % 6 * 23, 104 + Math.floor(i / 6) * 0 + (i > 11 ? 23 : i > 5 ? 0 : 0), 21, 21, i > 11 || i === 7 || i === 9 ? '#3f5a24' : 'none', 2, 'pile')) + g('n', rect(0, 0, 21, 21, '#24380f', 2) + rect(15, -42, 6, 44, '#24380f') + rect(15, -42, 24, 12, '#24380f'), 'translate(150 70)') + rect(98, 200, 58, 20, INK, 4) + rect(117, 181, 20, 58, INK, 4) + circle(204, 224, 18, RED, 'a') + circle(246, 200, 18, RED, 'b') + times(4, (i) => line('M' + (206 + i * 15) + ' 288l12 -22', GREY, 6)))),
  move: (el) => {
    const n = one(el, '.n'), p = all(el, '.pile'), a = one(el, '.a'), b = one(el, '.b'), c0 = one(el, '.cons');
    return (t) => {
      const c = t % 7.2, i = Math.min(6, Math.floor(c / 1.0)), u = Math.floor((c - i) * 8) / 8, cols = [0, 2, 4, 1, 3, 5, 2], full = c > 6;
      show(n, full ? 0 : 1); if (!full) tr(n, 'translate(' + (104 + cols[i] * 23) + ' ' + f1(62 + u * 65) + ')');
      p.forEach((x, k) => { const col = k % 6, idx = cols.indexOf(col); set(x, 'fill', k > 11 && idx < i ? full && Math.floor(t * 8) % 2 ? '#e4f08a' : '#3f5a24' : 'none'); });
      set(a, 'r', (c % 1 < .15 ? 15 : 18) + ''); set(b, 'r', (c % .5 < .12 ? 15 : 18) + ''); tr(c0, 'rotate(' + f1(Math.sin(t * 2) * 2.4) + ' 173 150)');
    };
  },
};
/** La blouse du docteur tourne ; à chaque tour, un bloc tombe de sa poche. */
const blouse: Anim = {
  svg: () => wrap(346, 300, rect(-60, 288, 466, 6, PAPER) + times(6, (i) => g('bloc', rect(-15, -30, 30, 30, [RED, YELLOW, BLUE, GREEN, PINK, ORANGE][i], 4), move(20 + i * 61, 288))) + g('blouse', path('M-44 -120L-96 -92L-116 20L-84 28L-70 -30V130H70V-30L84 28L116 20L96 -92L44 -120Q0 -96 -44 -120z', WHITE) + line('M0 -104V130', LIGHT, 5) + path('M-44 -120L0 -44L44 -120L24 -124L0 -100L-24 -124z', LIGHT) + rect(20, 40, 38, 44, LIGHT, 4) + rect(-58, 40, 38, 44, LIGHT, 4) + times(3, (i) => circle(10, -20 + i * 34, 4.5, INK)) + line('M-30 -96Q-34 -20 -6 -14Q24 -10 30 -96', INK, 6) + circle(-4, -8, 9, RED), move(173, 138))),
  move: (el) => {
    const b = one(el, '.blouse'), k = all(el, '.bloc');
    return (t) => {
      const s = Math.cos(t * 3.4); tr(b, move(173, 138 + Math.sin(t * 2) * 4, Math.sin(t * 1.7) * 5, Math.abs(s) < .06 ? .06 : s, 1));
      const T = 1.848, tot = T * 6;
      k.forEach((x, i) => { const a = (t + tot - i * T * .5) % (tot / 2), u = clamp(a / .55), end = [30, 316, 84, 262, 128, 218][i]; tr(x, move(173 + (end - 173) * u, 288 - 90 * drop(a / .8), u * 90 * 0)); show(x, a < 5 ? 1 : 1 - (a - 5) * 2); });
    };
  },
};

/* ---------- Jazz : Take Five ---------- */

const PENTA = 'M' + Array.from({ length: 5 }, (_, i) => f1(Math.sin(i * TAU / 5) * 96) + ' ' + f1(-Math.cos(i * TAU / 5) * 96)).join('L') + 'z';
/** Une roue à cinq côtés : elle bascule, un choc par temps. */
const pentagone: Anim = {
  svg: () => wrap(346, 300, rect(-60, 268, 466, 6, INK) + g('p', path(PENTA, RED) + times(5, (i) => label(Math.round(Math.sin(i * TAU / 5 + TAU / 10) * 54), Math.round(-Math.cos(i * TAU / 5 + TAU / 10) * 54) + 12, 34, PAPER, String(i + 1), 'nb')) + circle(0, 0, 12, INK), move(173, 190)) + times(5, (i) => circle(53 + i * 60, 24, 13, INK, 'pt'))),
  move: (el) => {
    const p = one(el, '.p'), d = all(el, '.pt'), R = 96, ap = R * Math.cos(Math.PI / 5);
    return (t) => {
      const b = t * 1.9, n = Math.floor(b), u = b - n, r = u < .55 ? 0 : ((u - .55) / .45) ** 2, k = Math.exp(-u * 7);
      // Il pivote sur un coin : son centre décrit un arc avant de retomber à plat.
      const a = (r - .5) * 72 * Math.PI / 180, h = R * Math.cos(a);
      tr(p, move(173 + Math.sin(a) * R + (.5 - r) * 0 + (r ? 56 * (1 - 2 * r) * 0 : 0) + 56 * (r ? 1 - r * 2 : 1), 268 - (r ? h : ap) + k * 3, (n + r) * 72, 1 + k * .03, 1 - k * .04));
      d.forEach((x, i) => { set(x, 'fill', i === n % 5 ? RED : INK); set(x, 'r', f1(13 + (i === n % 5 ? k * 8 : 0))); });
    };
  },
};
/** Un rasoir contre un saxophone : la balance hésite, puis bascule. */
const balance: Anim = {
  svg: () => wrap(346, 300, path('M150 284H196L180 60H166z', INK) + rect(108, 280, 130, 12, INK, 5) + g('fleau', rect(-122, -5, 244, 10, INK, 5), move(173, 66)) + times(2, (i) => g('plat', line('M0 0L-50 104M0 0L50 104', INK, 3) + path('M-62 104H62Q50 132 0 132T-62 104z', YELLOW) + (i ? '<g transform="translate(4 48) scale(1.05)">' + line('M-30 -34Q-6 -42 -4 -20L4 30Q8 52 26 44T38 6', ORANGE, 17) + path('M22 8L56 -2L46 24z', ORANGE) + times(4, (k) => circle(-3 + k * 3, -14 + k * 14, 4, INK)) + rect(-42, -38, 14, 8, INK, 3) + '</g>' : '<g transform="translate(0 64)">' + rect(-20, -34, 40, 74, INK, 12) + rect(-22, -48, 44, 20, LIGHT, 6) + times(5, (k) => rect(-17 + k * 7.6, -45, 3.4, 13, GREY)) + rect(-6, -10, 12, 22, RED, 5) + '</g>'), move(i ? 293 : 53, 66)))),
  move: (el) => {
    const f = one(el, '.fleau'), p = all(el, '.plat');
    return (t) => {
      const c = t % 6.5, a = c < 3.2 ? Math.sin(c * 3) * 7 * Math.exp(-c * .1) : 17 * (1 - Math.exp(-(c - 3.2) * 3) * Math.cos((c - 3.2) * 6)) * (1 - ease((c - 6) / .5)), r = a * Math.PI / 180;
      tr(f, move(173, 66, a)); p.forEach((x, i) => { const s = i ? 1 : -1; tr(x, move(173 + s * Math.cos(r) * 120, 66 + s * Math.sin(r) * 120, Math.sin(t * 3 + i) * 1.6)); });
    };
  },
};
/** Les pièces tombent par cinq ; le seau devient une mallette de secours. */
const pieces: Anim = {
  svg: () => wrap(346, 300, times(5, (i) => g('piece', circle(0, 0, 21, YELLOW) + circle(0, 0, 14, ORANGE) + rect(-2.5, -8, 5, 16, YELLOW, 2), move(93 + i * 40, 40 + i % 2 * 26))) + g('seau', path('M-92 -120H92L70 0H-70z', LIGHT) + rect(-100, -130, 200, 18, GREY, 8) + rect(-78, -40, 156, 8, GREY), move(173, 288)) + cache(g('mallette', line('M-34 -118V-136Q-34 -148 -22 -148H22Q34 -148 34 -136V-118', INK, 11) + rect(-104, -120, 208, 120, WHITE, 14) + path('M0 -22C-50 -52 -38 -96 -12 -92Q-2 -90 0 -78Q2 -90 12 -92C38 -96 50 -52 0 -22z', RED, 'coeur'), move(173, 288))) + rect(-60, 288, 466, 6, INK)),
  move: (el) => {
    const p = all(el, '.piece'), s = one(el, '.seau'), m = one(el, '.mallette');
    return (t) => {
      const c = t % 7, u = clamp((c - 4.2) / .3), v = clamp((c - 4.5) / .3) * (1 - ease((c - 6.6) / .3)), k = c < 4 ? hit(c, 3.5) : 0;
      p.forEach((x, i) => { const a = c - i * .2857, w = a % 1.43 / .6, on = a > 0 && a < 3.6 && w < 1; tr(x, move(133 + i * 20, -20 + w * w * 210, w * 300)); show(x, on ? 1 : 0); });
      tr(s, move(173, 288, 0, (1 + k * .04) * (1 - u * .98), 1 - k * .05)); show(s, v > 0 || u >= 1 ? (c > 6.85 ? 1 : 0) : 1); if (c > 6.85) tr(s, move(173, 288));
      tr(m, move(173, 288, 0, Math.max(.02, v) * (1 + Math.sin(c * 8) * .02 * v), 1 + Math.sin(v * Math.PI) * .12)); show(m, v > 0 ? 1 : 0);
    };
  },
};

/* ---------- Funk : Superstition ---------- */

/** La batterie joue seule ; la guitare posée à côté bat la mesure. */
const batterie: Anim = {
  svg: () => wrap(346, 300, rect(-60, 284, 466, 6, INK) + line('M52 108L62 284M226 84L222 284', INK, 6) + g('gui', GUITARE(RED), move(300, 214, 10, .82)) + circle(140, 214, 70, WHITE, 'gc') + circle(140, 214, 56, BLUE) + circle(140, 214, 18, INK) + rect(66, 118, 64, 48, YELLOW, 6) + rect(148, 118, 64, 48, YELLOW, 6) + rect(62, 112, 72, 8, INK, 3) + rect(144, 112, 72, 8, INK, 3) + rect(14, 180, 66, 36, RED, 5) + rect(10, 174, 74, 8, INK, 3) + g('cym', '<ellipse rx="54" ry="9" fill="' + ORANGE + '"/>' + circle(0, -5, 7, INK), move(52, 104, -8)) + g('cym', '<ellipse rx="58" ry="9" fill="' + ORANGE + '"/>' + circle(0, -5, 7, INK), move(226, 80, 8))),
  move: (el) => {
    const c = all(el, '.cym'), k = one(el, '.gui'), b = one(el, '.gc');
    return (t) => {
      const h = hit(t, 3.3, 3), h2 = hit(t + .6, .83, 2.5);
      tr(c[0], move(52, 104 + h * 4, -8 + Math.sin(t * 26) * h * 12)); tr(c[1], move(226, 80, 8 + Math.sin(t * 20) * h2 * 18)); set(b, 'r', f1(70 + hit(t, 1.65) * 5));
      tr(k, 'translate(300 284) rotate(' + f1(10 + Math.sin(t * 5.18) * 7) + ') translate(0 ' + f1(-70 - Math.abs(Math.sin(t * 5.18)) * 8) + ') scale(.82)');
    };
  },
};
/** Les touches du clavinet sautent comme du pop-corn. */
const popcorn: Anim = {
  svg: () => wrap(346, 300, rect(-8, 190, 362, 100, INK, 10) + times(11, (i) => g('t', rect(-14, -98, 28, 98, i % 4 === 2 ? INK : WHITE, 4) + (i % 4 === 2 ? rect(-9, -92, 18, 76, '#3a3d40', 3) : rect(-14, -14, 28, 14, LIGHT, 3)), move(18 + i * 31, 232 - [0, 60, 14, 96, 30, 0, 120, 40, 10, 76, 0][i], [0, 12, 0, -16, 6, 0, 20, -8, 0, 10, 0][i]))) + rect(-8, 226, 362, 64, WOOD, 10) + rect(8, 246, 90, 12, YELLOW, 5) + times(3, (i) => circle(270 + i * 28, 254, 8, RED))),
  move: (el) => {
    const k = all(el, '.t');
    return (t) => k.forEach((x, i) => { const T = 1.2 + i * 5 % 4 * .3, c = (t + i * 7 % 11 * .17) % T, u = c / .62, h = u < 1 ? 4 * u * (1 - u) : 0; tr(x, move(18 + i * 31, 232 - h * (70 + i * 3 % 5 * 13), h * (i % 2 ? 22 : -22) * Math.sin(u * 3))); });
  },
};
/** Le cadeau glisse vers l'ami ; un élastique le ramène d'un coup sec. */
const cadeau: Anim = {
  svg: () => wrap(346, 300, rect(-60, 262, 466, 6, INK) + rect(-6, 90, 20, 172, INK, 5) + line('M10 190Q90 230 150 190', RED, 8, 'el') + g('cad', rect(-62, -110, 124, 110, YELLOW, 5) + rect(-70, -128, 140, 30, '#ffe48a', 5) + rect(-12, -128, 24, 128, RED) + path('M0 -128Q-54 -176 -58 -140Q-54 -122 0 -128Q54 -176 58 -140Q54 -122 0 -128z', RED), move(214, 262))),
  move: (el) => {
    const k = one(el, '.cad'), l = one(el, '.el');
    return (t) => {
      const c = t % 4.2, u = clamp((c - .5) / 2), x0 = 92, x = c < 2.6 ? x0 + 196 * (1 - (1 - u) ** 2) + (c > 2.2 ? Math.sin(t * 60) * 3 : 0) : c < 2.78 ? 288 - (c - 2.6) / .18 * 196 : x0 + Math.exp(-(c - 2.78) * 5) * Math.abs(Math.sin((c - 2.78) * 14)) * 30, s = (x - x0) / 196;
      tr(k, move(x, 262, c > 2.6 && c < 2.8 ? 10 : c > 2.78 ? Math.sin((c - 2.78) * 20) * Math.exp(-(c - 2.78) * 5) * 9 : 0));
      set(l, 'd', 'M12 190Q' + f1((12 + x - 62) / 2) + ' ' + f1(190 + (1 - s) * 40 + (c > 2.6 ? Math.sin(t * 50) * 14 * Math.exp(-(c - 2.6) * 4) : 0)) + ' ' + f1(x - 62) + ' 196'); set(l, 'stroke-width', f1(10 - s * 5));
    };
  },
};

/* ---------- Chanson française : La Mer ---------- */

/** Par la fenêtre du train, les vagues s'alignent sur une portée. */
const train: Anim = {
  svg: () => wrap(346, 300, '<defs><clipPath id="hj-train"><rect x="28" y="24" width="290" height="216" rx="28"/></clipPath></defs>' + rect(-60, -60, 466, 420, '#7a2a14') + rect(14, 10, 318, 244, YELLOW, 38) + '<g clip-path="url(#hj-train)">' + rect(20, 10, 310, 240, '#bfe3ee') + circle(250, 70, 28, ORANGE) + rect(20, 120, 310, 130, '#3f8fc0') + times(5, (i) => line(wave(136 + i * 20, 5, i), WHITE, 4, 'v')) + times(4, (i) => g('n', '<g transform="scale(.95)">' + note(INK) + '</g>', move(70 + i * 70, 176))) + g('poteau', rect(0, 0, 10, 260, '#55331d') + rect(-18, 40, 46, 8, '#55331d'), 'translate(200 0)') + '</g>' + rect(14, 268, 318, 12, YELLOW, 4), true),
  move: (el) => {
    const v = all(el, '.v'), n = all(el, '.n'), p = one(el, '.poteau');
    return (t) => {
      const c = t % 8, u = ease((c - 2) / 1.8) * (1 - ease((c - 7.3) / .6));
      v.forEach((x, i) => set(x, 'd', wave(136 + i * 20, 11 * (1 - u) + .4, t * (3 + i * .4) + i)));
      n.forEach((x, i) => { const w = ((70 + i * 80 - t * 46) % 330 + 330) % 330 + 10; tr(x, move(w, 176 + [10, -10, 20, 0][i] + 90 * (1 - u))); show(x, u); });
      tr(p, 'translate(' + f1(400 - (t * 420 % 900)) + ' 0)');
    };
  },
};
/** La bouteille arrive sur la plage ; une vague la renvoie au large. */
const bouteille: Anim = {
  svg: () => wrap(346, 300, circle(70, 44, 30, YELLOW) + path('M160 460L230 214Q300 176 430 180V460z', '#f0d59a') + path(wave(196, 9, 0) + 'V460H-80z', '#3f8fc0', 'eau') + g('bout', rect(-14, -116, 28, 40, '#bfe6c9', 5) + rect(-11, -132, 22, 22, WOOD, 4) + path('M-14 -80Q-40 -66 -40 -36V34Q-40 46 -28 46H28Q40 46 40 34V-36Q40 -66 14 -80z', '#bfe6c9') + '<g transform="rotate(-10)">' + rect(-20, -32, 40, 60, WHITE, 3) + times(3, (i) => line('M-11 ' + (-16 + i * 15) + 'h' + (22 - i * 5), INK, 3.5)) + '</g>', move(238, 178, 30)) + path(wave(230, 8, 2) + 'V460H-80z', '#2a6f9f', 'eau2'), true),
  move: (el) => {
    const b = one(el, '.bout'), e = one(el, '.eau'), e2 = one(el, '.eau2');
    return (t) => {
      const c = t % 6, a = ease(c / 2.4), r = ease((c - 3.4) / .9), x = 20 + a * 226 - r * 300 + ease((c - 5) / 1) * 74, w = Math.sin(clamp((c - 2.9) / 1.4) * Math.PI);
      tr(b, move(x, 178 + Math.sin(t * 2.4) * 8 * (1 - a * (1 - r)) - a * 8 - Math.sin(r * Math.PI) * 60, 16 + Math.sin(t * 2) * 10 * (1 - a) + a * 22 * (1 - r) - r * 50 * (1 - ease((c - 4.6) / 1))));
      set(e, 'd', wave(196 - w * 10, 9, t * 1.8) + 'V460H-80z'); set(e2, 'd', wave(236 - w * 34, 8 + w * 8, 2 + t * 1.4) + 'V460H-80z');
    };
  },
};
/** Un bateau plié dans une partition hisse sa voile et file. */
const bateau: Anim = {
  svg: () => wrap(346, 300, circle(262, 70, 40, RED) + g('bat', g('voile', path('M6 -8V-138L84 -8z', WHITE) + times(4, (i) => line('M16 ' + (-28 - i * 16) + 'h' + (46 - i * 10), INK, 2)) + path('M-6 -8V-112L-62 -8z', YELLOW)) + rect(-4, -146, 7, 146, WOOD, 3) + path('M-112 -8H112L66 44H-66z', WHITE) + times(4, (i) => line('M' + (-92 + i * 9) + ' ' + (2 + i * 9) + 'H' + (92 - i * 9), INK, 2)) + [-44, 0, 44].map((x, i) => circle(x, 10 + i % 2 * 12, 6, INK) + rect(x + 4, -14 + i % 2 * 12, 2.5, 24, INK)).join(''), move(150, 176)) + path(wave(206, 8, 0) + 'V460H-80z', '#3f8fc0', 'eau') + path(wave(240, 7, 2) + 'V460H-80z', '#2a6f9f', 'eau2'), true),
  move: (el) => {
    const b = one(el, '.bat'), v = one(el, '.voile'), e = one(el, '.eau'), e2 = one(el, '.eau2');
    return (t) => {
      const c = t % 8, h = ease((c - .6) / 1.2), go = Math.max(0, c - 3), z = 1 - ease(go / 5) * .55, inn = ease(c / .6);
      tr(v, 'scale(' + (1 + Math.sin(t * 3) * .04 * h).toFixed(3) + ' ' + Math.max(.02, h).toFixed(3) + ')');
      tr(b, move(140 - 260 * (1 - inn) + go * go * 11, 176 + Math.sin(t * 2) * 6 + (1 - z) * 32, Math.sin(t * 1.7) * 6, z)); set(e, 'd', wave(206, 8, t * 1.8) + 'V460H-80z'); set(e2, 'd', wave(240, 7, 2 + t * 1.3) + 'V460H-80z');
    };
  },
};

export const SUITE_B = { presse, django, capuchons, feutre, ampoule, stick, naufrage, crayon, folio, volume, caisse, partition, ruelle, douche, brise, rires, boite, barres, film, boucle, mur, fusee, fumee, couloir, lampadaire, sablier, coucou, requin, aileron, ronds, colporteur, console: console_, blouse, pentagone, balance, pieces, batterie, popcorn, cadeau, train, bouteille, bateau } satisfies Record<string, Anim>;
