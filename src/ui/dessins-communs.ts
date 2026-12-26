import { all, type Anim, BLUE, circle, clamp, CREAM, ease, f1, g, GREEN, GREY, hit, INK, LIGHT, line, move, note, one, ORANGE, PAPER, path, PINK, rect, RED, set, show, TAU, times, tr, vinyl, WHITE, WOOD, wrap, YELLOW } from './dessins-outils';

// Dessins passe-partout : ils servent aux histoires ajoutées depuis le site, sans nouvelle version de l'app (src/core/contenus.ts).
// Pas sur fond noir : leurs contours sont à l'encre (contrôlé par vite.config.ts).
// Ne jamais en renommer ni en retirer un : une app déjà installée l'attend sous ce nom.

/** Notes qui montent et s'effacent, l'une après l'autre. */
const envol = (el: SVGElement, x: number, y: number, h = 110): ((t: number) => void) => {
  const n = all(el, '.envol');
  return (t) => n.forEach((e, i) => { const u = (t * .45 + i / n.length) % 1; tr(e, move(x + i * 26 + Math.sin(u * 6 + i) * 14, y - u * h, Math.sin(u * 5) * 14, .8)); show(e, Math.min(u * 5, (1 - u) * 2)); });
};
const notes = (x: number, y: number, c: string[]): string => c.map((k, i) => g('envol', note(k), move(x + i * 26, y - 30 - i * 26, 0, .8))).join('');

/** Le vinyle tourne, le bras suit le sillon. */
const platine: Anim = {
  svg: () => wrap(346, 300, rect(10, 40, 326, 244, WOOD, 16) + rect(10, 40, 326, 230, CREAM, 16) + circle(136, 156, 104, GREY) + g('disque', vinyl(98, RED), move(136, 156)) + circle(290, 76, 20, INK) + circle(290, 76, 9, LIGHT) +
    g('bras', line('M0 0L0 104L-34 146', INK, 8) + rect(-50, 138, 26, 18, ORANGE, 4), move(290, 76, 8)) + rect(272, 226, 40, 12, LIGHT, 6) + g('curseur', rect(-5, -11, 10, 22, INK, 3), move(292, 232))),
  move: (el) => {
    const d = one(el, '.disque'), b = one(el, '.bras'), c = one(el, '.curseur');
    return (t) => { tr(d, move(136, 156, t * 200)); tr(b, move(290, 76, 8 + ease(t / 1.2) * 10 + (t % 20) * .5 + Math.sin(t * 7) * .4)); tr(c, move(292 + Math.sin(t * .8) * 9, 232)); };
  },
};

/** Les six cordes vibrent sous un médiator. */
const guitare: Anim = {
  svg: () => wrap(346, 300, g('guitare', path('M-150 62C-176 6 -120 -34 -78 -18C-52 -8 -46 -30 -18 -30C16 -30 26 4 26 30C26 58 14 92 -20 92C-48 92 -54 74 -80 86C-112 100 -138 92 -150 62z', RED) + path('M-108 30C-108 4 -66 2 -46 12C-26 22 -14 40 -28 58C-44 76 -108 66 -108 30z', PAPER) +
    rect(10, 14, 170, 30, WOOD, 3) + times(6, (i) => rect(36 + i * 24, 14, 3, 30, LIGHT)) + path('M176 8h44l14 10v22l-14 10h-44z', INK) + times(3, (i) => circle(186 + i * 15, 2, 5, LIGHT) + circle(186 + i * 15, 56, 5, LIGHT)) + rect(-88, 14, 12, 32, INK, 3) + rect(-54, 14, 12, 32, INK, 3) + rect(-116, 12, 10, 36, INK, 3) +
    times(6, (i) => line('M-110 ' + (17 + i * 5) + 'H190', i % 2 ? WHITE : YELLOW, 1.8, 'corde')) + g('mediator', path('M-13 -14Q0 -20 13 -14Q12 6 0 18Q-12 6 -13 -14z', ORANGE), move(-64, 4)), 'translate(146 150) rotate(-18)') + notes(214, 210, [INK, ORANGE, INK])),
  move: (el) => {
    const c = all(el, '.corde'), m = one(el, '.mediator'), n = envol(el, 214, 240, 120);
    return (t) => {
      const u = t * 1.6 % 1, k = Math.floor(t * 1.6) % 2 ? 1 - ease(u / .3) : ease(u / .3);
      tr(m, move(-64, -2 + k * 36, k * 16 - 8));
      c.forEach((x, i) => { const y = 17 + i * 5, a = Math.exp(-u * 4) * 3.2 * Math.sin(t * 70 + i); set(x, 'd', 'M-110 ' + y + 'Q40 ' + f1(y + a * 2) + ' 190 ' + y); });
      n(t);
    };
  },
};

const AIR = [0, 4, 7, 9, 7, 4, 2, 5, 9, 11, 9, 5];
/** Le synthé joue seul : touches, diodes et onde à l'écran. */
const synthe: Anim = {
  svg: () => wrap(346, 260, rect(4, 24, 338, 220, INK, 14) + rect(4, 24, 338, 212, BLUE, 14) + rect(22, 42, 128, 64, INK, 6) + line('M30 74H142', YELLOW, 4, 'onde') + times(4, (i) => rect(172 + i * 40, 44, 8, 60, INK, 4) + rect(164 + i * 40, 62, 24, 12, i % 2 ? ORANGE : PAPER, 3, 'pot')) +
    times(8, (i) => circle(30 + i * 41, 122, 5, GREY, 'diode')) + times(12, (i) => rect(20 + i * 25.6, 138, 23, 90, WHITE, 3, 'touche')) + times(11, (i) => ([2, 6, 9].includes(i) ? '' : rect(36 + i * 25.6, 138, 15, 52, INK, 2)))),
  move: (el) => {
    const o = one(el, '.onde'), p = all(el, '.pot'), d = all(el, '.diode'), k = all(el, '.touche');
    return (t) => {
      const pas = Math.floor(t * 5), on = AIR[pas % AIR.length];
      k.forEach((x, i) => { set(x, 'fill', i === on ? YELLOW : WHITE); set(x, 'y', i === on ? '142' : '138'); });
      d.forEach((x, i) => set(x, 'fill', i === pas % 8 ? RED : GREY));
      p.forEach((x, i) => set(x, 'y', f1(70 + Math.sin(t * (.7 + i * .3) + i * 2) * 20)));
      let w = ''; for (let x = 30; x <= 142; x += 4) w += (w ? 'L' : 'M') + x + ' ' + f1(74 + Math.sin(x * (.08 + on * .012) + t * 9) * 20 * Math.sin((x - 30) / 112 * Math.PI)); set(o, 'd', w);
    };
  },
};

/** Le casque bat la mesure, les ondes partent des deux oreilles. */
const casque: Anim = {
  svg: () => wrap(346, 300, times(3, (i) => line('M' + (62 - i * 18) + ' ' + (160 - i * 12) + 'Q' + (44 - i * 20) + ' 196 ' + (62 - i * 18) + ' ' + (232 + i * 12), ORANGE, 7, 'onde') + line('M' + (284 + i * 18) + ' ' + (160 - i * 12) + 'Q' + (302 + i * 20) + ' 196 ' + (284 + i * 18) + ' ' + (232 + i * 12), ORANGE, 7, 'onde')) +
    g('casque', line('M-76 40V-10A76 82 0 0 1 76 -10V40', INK, 20) + line('M-52 -58Q0 -92 52 -58', RED, 9) + rect(-98, 14, 44, 84, RED, 18) + rect(-66, 6, 22, 100, INK, 10) + rect(54, 14, 44, 84, RED, 18) + rect(44, 6, 22, 100, INK, 10), move(173, 140))),
  move: (el) => {
    const c = one(el, '.casque'), o = all(el, '.onde');
    return (t) => { const h = hit(t, 1.9); tr(c, move(173, 140 + h * 7, Math.sin(t * 1.9 * Math.PI) * 3, 1 + h * .035)); o.forEach((x, i) => show(x, 1 - Math.abs((t * 1.9 % 1) * 3.4 - Math.floor(i / 2)) * .8)); };
  },
};

/** Le poste cherche sa station, puis la trouve. */
const radio: Anim = {
  svg: () => wrap(346, 300, line('M250 92L304 14', GREY, 6) + circle(304, 14, 7, RED) + rect(16, 88, 314, 188, INK, 22) + rect(16, 88, 314, 180, GREEN, 22) + g('hp', circle(0, 0, 66, INK) + times(3, (i) => '<circle r="' + (52 - i * 16) + '" fill="none" stroke="' + GREY + '" stroke-width="4"/>') + circle(0, 0, 10, ORANGE), move(102, 178)) +
    rect(188, 112, 122, 54, CREAM, 6) + times(9, (i) => rect(198 + i * 12.5, 122, 3, i % 4 ? 10 : 20, INK)) + g('aiguille', rect(-2, 116, 5, 46, RED, 2), 'translate(248 0)') + circle(218, 214, 24, INK) + circle(280, 214, 24, INK) + g('bouton', rect(-3, -20, 6, 18, PAPER, 2), move(218, 214)) + g('bouton', rect(-3, -20, 6, 18, PAPER, 2), move(280, 214)) + notes(40, 88, [INK, RED, INK])),
  move: (el) => {
    const h = one(el, '.hp'), a = one(el, '.aiguille'), b = all(el, '.bouton'), n = envol(el, 40, 84, 80), e = all(el, '.envol');
    return (t) => {
      const c = t % 7, u = c < 2.4 ? .5 + Math.sin(c * 2.6) * .45 : .5 + Math.sin(2.4 * 2.6) * .45 * (1 - ease((c - 2.4) / .5)), ok = c > 2.9;
      tr(a, 'translate(' + f1(196 + u * 106) + ' 0)'); tr(b[0], move(218, 214, u * 260 - 130)); tr(b[1], move(280, 214, 30 + (ok ? hit(t, 2) * 8 : 0)));
      tr(h, move(102, 178, 0, 1 + (ok ? hit(t, 2) * .06 : Math.sin(t * 60) * .012)));
      n(t); if (!ok) e.forEach((x) => show(x, 0));
    };
  },
};

/** Les bras se lèvent sous les projecteurs. */
const foule: Anim = {
  svg: () => wrap(346, 300, times(3, (i) => g('faisceau', path('M-10 0L-70 290H70L10 0z', [YELLOW, PINK, YELLOW][i]), move(58 + i * 115, 10, (i - 1) * -14))) + rect(0, 0, 346, 14, INK, 4) + times(3, (i) => rect(40 + i * 115, 6, 36, 20, INK, 4)) +
    times(9, (i) => g('fan', line('M-13 40L-20 2', INK, 9, 'bras') + line('M13 40L20 2', INK, 9, 'bras') + circle(0, 22, 15, INK) + path('M-24 84V62Q-24 42 0 42Q24 42 24 62V84z', INK), move(13 + i * 40, 212 + i % 2 * 22))) + rect(-14, 266, 374, 54, INK, 8)),
  move: (el) => {
    const f = all(el, '.fan'), s = all(el, '.faisceau');
    return (t) => {
      f.forEach((x, i) => tr(x, move(13 + i * 40, 212 + i % 2 * 22 - Math.abs(Math.sin(t * 5 + (i % 3) * .7)) * 24, Math.sin(t * 2.5 + i) * 5)));
      s.forEach((x, i) => { tr(x, move(58 + i * 115, 10, (i - 1) * -14 + Math.sin(t * 1.1 + i * 2) * 20)); show(x, .35 + .45 * hit(t + i * .2, 1.6, 2)); });
    };
  },
};

/** L’écran grésille, puis montre un égaliseur. */
const tele: Anim = {
  svg: () => wrap(346, 300, line('M173 62L112 8M173 62L240 14', INK, 7) + rect(24, 58, 298, 214, WOOD, 20) + rect(62, 268, 22, 26, INK, 4) + rect(262, 268, 22, 26, INK, 4) + rect(44, 78, 206, 172, INK, 18) + times(6, (i) => rect(64 + i * 29, 130, 20, 100, [RED, ORANGE, YELLOW, GREEN, BLUE, PINK][i], 2, 'barre')) +
    times(8, (i) => rect(50, 92 + i * 19, 194, 9, PAPER, 0, 'neige" opacity="0')) + times(2, (i) => circle(286, 112 + i * 48, 16, INK) + rect(284, 98 + i * 48, 4, 14, PAPER)) + times(4, (i) => rect(270, 198 + i * 12, 32, 5, INK, 2))),
  move: (el) => {
    const b = all(el, '.barre'), n = all(el, '.neige');
    return (t) => {
      const c = t % 6, s = c < .9 ? 1 - ease((c - .5) / .4) : c > 5.7 ? 1 : 0;
      n.forEach((x, i) => { show(x, s * (.3 + .6 * Math.abs(Math.sin(t * 41 + i * 5)))); set(x, 'y', f1(92 + (i * 19 + t * 130) % 148)); });
      b.forEach((x, i) => { const h = 24 + 104 * Math.abs(Math.sin(t * (2.2 + i * .37) + i * 1.3)); set(x, 'height', f1(h)); set(x, 'y', f1(236 - h)); });
    };
  },
};

/** La une tombe des rotatives, un exemplaire après l'autre. */
const journal: Anim = {
  svg: () => { const une = rect(-112, -128, 224, 262, WHITE, 4) + rect(-94, -110, 188, 30, INK, 2) + rect(-94, -66, 108, 84, ORANGE, 2) + circle(-40, -24, 26, INK) + circle(-40, -24, 8, ORANGE) + times(4, (i) => rect(28, -64 + i * 21, 66, 9, GREY, 2)) + times(4, (i) => rect(-94, 36 + i * 22, i === 3 ? 120 : 188, 9, GREY, 2)); return wrap(346, 300, g('pile', rect(-112, -128, 224, 262, LIGHT, 4), move(182, 160, 6)) + g('pile', rect(-112, -128, 224, 262, CREAM, 4), move(166, 156, -5)) + g('une', une, move(173, 154, -2))); },
  move: (el) => {
    const u = one(el, '.une'), p = all(el, '.pile');
    return (t) => {
      const c = t % 4.2, a = ease(c / .7), s = 1 - ease((c - 3.7) / .5);
      tr(u, move(173, 154, -2 - (1 - a) * 380 + Math.sin(t * 1.4) * 1.4, .12 + a * .88)); show(u, Math.min(c * 5, s));
      p.forEach((x, i) => tr(x, move(i ? 166 : 182, i ? 156 : 160, (i ? -5 : 6) + 4 * (i ? -1 : 1) * Math.exp(-Math.max(0, c - .6) * 5) * (c > .6 ? 1 : 0))));
    };
  },
};

/** Le disque d'or descend dans son cadre et brille. */
const disqueOr: Anim = {
  svg: () => wrap(346, 300, line('M100 40L173 4L246 40', GREY, 4) + g('cadre', rect(-112, -118, 224, 252, INK, 8) + rect(-98, -104, 196, 224, CREAM, 4) + circle(0, -18, 80, ORANGE) + circle(0, -18, 74, YELLOW) + times(3, (i) => '<circle cy="-18" r="' + (62 - i * 12) + '" fill="none" stroke="' + ORANGE + '" stroke-width="2"/>') + circle(0, -18, 24, INK) + circle(0, -18, 4, YELLOW) +
    g('reflet', path('M0 -18L-14 -90A74 74 0 0 1 14 -90z', WHITE) + path('M0 -18L14 54A74 74 0 0 1 -14 54z', WHITE)) + rect(-52, 78, 104, 26, INK, 4) + rect(-36, 88, 72, 6, YELLOW, 3), move(173, 156)) + times(4, (i) => g('eclat', path('M0 -20L5 -5L20 0L5 5L0 20L-5 5L-20 0L-5 -5z', WHITE), move([88, 262, 244, 104][i], [70, 96, 206, 196][i])))),
  move: (el) => {
    const c = one(el, '.cadre'), r = one(el, '.reflet'), e = all(el, '.eclat');
    return (t) => { tr(c, move(173, 156, Math.sin(t * 1.5) * 3.5 * Math.exp(-(t % 9) * .3))); tr(r, 'rotate(' + f1(t * 50) + ' 0 -18)'); show(r, .55); e.forEach((x, i) => { const u = (t * .7 + i * .27) % 1; tr(x, move([88, 262, 244, 104][i], [70, 96, 206, 196][i], u * 90, Math.max(.01, Math.sin(u * Math.PI)))); }); };
  },
};

/** Les curseurs de la table de mixage cherchent l'équilibre ; les vumètres suivent. */
const studio: Anim = {
  svg: () => wrap(346, 300, path('M22 30H324L342 284H4z', INK) + times(2, (i) => rect(48 + i * 130, 44, 118, 62, CREAM, 6) + line('M' + (62 + i * 130) + ' 74Q' + (107 + i * 130) + ' 46 ' + (152 + i * 130) + ' 74', GREY, 4) + g('vu', rect(-2, -44, 4, 46, RED, 2), move(107 + i * 130, 102, -40))) +
    times(7, (i) => circle(43 + i * 43.3, 132, 11, [ORANGE, BLUE, PINK][i % 3]) + rect(40 + i * 43.3, 158, 6, 108, GREY, 3) + rect(27 + i * 43.3, 200, 32, 18, PAPER, 4, 'curseur'))),
  move: (el) => {
    const v = all(el, '.vu'), c = all(el, '.curseur');
    return (t) => { v.forEach((x, i) => tr(x, move(107 + i * 130, 102, -44 + 74 * (.35 + .5 * hit(t + i * .14, 1.8, 3) + .1 * Math.sin(t * 9 + i))))); c.forEach((x, i) => set(x, 'y', f1(202 + Math.sin(t * (.6 + i * .17) + i * 1.9) * 40))); };
  },
};

/** Le téléphone sonne, saute sur son socle et décroche presque. */
const telephone: Anim = {
  svg: () => wrap(346, 300, times(3, (i) => line('M' + (56 - i * 16) + ' ' + (98 + i * 6) + 'Q' + (60 - i * 16) + ' ' + (62 - i * 12) + ' ' + (92 - i * 10) + ' ' + (46 - i * 14), INK, 6, 'sonne') + line('M' + (290 + i * 16) + ' ' + (98 + i * 6) + 'Q' + (286 + i * 16) + ' ' + (62 - i * 12) + ' ' + (254 + i * 10) + ' ' + (46 - i * 14), INK, 6, 'sonne')) +
    path('M112 126H234L292 262Q294 280 276 280H70Q52 280 54 262z', RED) + rect(132, 108, 18, 26, INK, 4) + rect(196, 108, 18, 26, INK, 4) + circle(173, 208, 52, INK) + g('cadran', circle(0, 0, 46, PAPER) + times(10, (i) => { const a = (i * 30 - 60) / 360 * TAU; return circle(Math.cos(a) * 33, Math.sin(a) * 33, 7, INK); }) + circle(0, 0, 14, RED), move(173, 208)) +
    g('combine', path('M-108 -6Q-108 -34 -78 -34H78Q108 -34 108 -6V14H62V-4Q62 -10 54 -10H-54Q-62 -10 -62 -4V14H-108z', INK), move(173, 104))),
  move: (el) => {
    const c = one(el, '.combine'), d = one(el, '.cadran'), s = all(el, '.sonne');
    return (t) => { const u = t % 2.6, on = u < 1.5 ? 1 : 0, k = Math.sin(t * 52); tr(c, move(173, 104 - on * (5 + Math.abs(k) * 6), on * k * 3)); tr(d, move(173, 208, on ? k * 2 : Math.sin(clamp((u - 1.5) / 1.1) * Math.PI) * 120)); s.forEach((x, i) => show(x, on * (.25 + .75 * Math.abs(Math.sin(t * 13 - Math.floor(i / 2) * .9))))); };
  },
};

/** Un cœur qui bat au tempo, dans ses ondes. */
const coeur: Anim = {
  svg: () => { const C = 'M0 84C-120 8 -96 -74 -44 -74C-18 -74 -4 -56 0 -42C4 -56 18 -74 44 -74C96 -74 120 8 0 84z'; return wrap(346, 300, times(2, () => '<path class="halo" d="' + C + '" fill="none" stroke="' + RED + '" stroke-width="5" transform="' + move(173, 150, 0, 1.3) + '"/>') + g('coeur', path(C, RED) + line('M-84 -2H-44L-28 -34L-6 34L14 -16L26 -2H84', PAPER, 8, 'pouls', 'pathLength="100" stroke-dasharray="100 100"'), move(173, 150))); },
  move: (el) => {
    const c = one(el, '.coeur'), h = all(el, '.halo'), p = one(el, '.pouls');
    return (t) => { const b = hit(t, 1.4, 6) + .5 * hit(t + .5, 1.4, 9); tr(c, move(173, 150, 0, 1 + b * .1)); h.forEach((x, i) => { const u = (t * .7 + i * .5) % 1; tr(x, move(173, 150, 0, 1 + u * .7)); show(x, 1 - u); }); set(p, 'stroke-dashoffset', f1(100 - (t * 1.4 % 2) * 100)); };
  },
};

export const COMMUNS = { platine, guitare, synthe, casque, radio, foule, tele, journal, disqueOr, studio, telephone, coeur } satisfies Record<string, Anim>;
