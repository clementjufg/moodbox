// Reels : chaque image dépend du seul temps t (window.seek), pour un rendu MP4 identique à chaque passage.
// Le texte arrive entier, d'un coup ; seuls le téléphone, les ondes et les dessins bougent.
import { items, ENERGY, PALS } from '../../src/core/constants';
import { paintLive } from '../../src/ui/covers';
import { DESSINS, type Dessin } from '../../src/ui/dessins';
import type { Mood } from '../../src/core/types';

const NUIT = '#131116', PAPIER = '#F3EEE6';
type Up = (el: HTMLElement, t: number) => void;
interface Scene { d: number; html: string; up?: Up }

const byId = (id: string): Mood => { const m = items.find((x) => x.id === id); if (!m) throw new Error('mood inconnu : ' + id); return m; };
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Arrivée franche, sans rebond. */
const out = (t: number, d = 0.45) => 1 - (1 - clamp(t / d)) ** 4;
const nb = (s: string) => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

const wave = (m: Mood, h: number, bg: string, ink: string, o = 1) => `<canvas class="w" data-m="${m.id}" data-pal="${PALS.push([bg, ink]) - 1}" style="width:360px;height:${h}px;opacity:${o}"></canvas>`;
const phone = (m: Mood, w: number, top: number) => `<div class="ph" style="top:${top}px;width:${w}px;margin-left:${-w / 2 - 7}px;border-radius:${w * 0.15}px"><img src="./ecrans/${m.id}.jpg" alt="" style="border-radius:${w * 0.123}px"><i></i></div>`;
const text = (h: string, p: string, size: number, ink: string, top = 84) => `<div class="t" style="top:${top}px;color:${ink}"><h1 class="g" style="font-size:${size}px">${nb(h)}</h1>${p ? `<p class="p" style="margin-top:12px">${nb(p)}</p>` : ''}</div>`;
const bgd = (c: string, inner: string) => `<div style="position:absolute;inset:0;background:${c}">${inner}</div>`;
/** Le téléphone monte du bas puis respire ; `from` : hauteur de départ. */
const rise = (from = 420, rot = -3): Up => (el, t) => {
  const e = el.querySelector<HTMLElement>('.ph')!;
  e.style.transform = `translateY(${(1 - out(t)) * from}px) rotate(${rot + (1 - out(t, 0.7)) * 5 + Math.sin(t * 1.4) * 0.5}deg) scale(${1 + t * 0.018})`;
};
const dessin = (a: Dessin, style: string) => `<div class="art" data-a="${a}" style="${style}">${DESSINS[a].svg()}</div>`;

// Durées en secondes à 120 battements par minute (2 s = une mesure) : les coupes suivent les morceaux de tools/social/musique.mjs, rendu avec &k=….
const FIN: Scene = {
  d: 3,
  html: bgd('#E8C547', `<img data-i src="../media-kit/moodbox-icon-arrondie-1024.png" alt="" style="position:absolute;left:28px;top:150px;width:96px;height:96px">${text('Une humeur,<br>une playlist.', 'Mood Box Music, gratuite sur l’App Store.', 46, NUIT, 272)}`),
  up: (el, t) => { el.querySelector<HTMLElement>('[data-i]')!.style.transform = `scale(${0.7 + 0.3 * out(t, 0.4)})`; },
};

/* ---------- 0. C'est quoi, Mood Box ? (tout premier post) ---------- */
/** Téléphone avec un ou deux écrans de l'app superposés. */
const demo = (ecrans: string[]) => `<div class="ph" style="top:186px;width:232px;margin-left:-123px;border-radius:35px">${ecrans.map((e, i) => `<img data-e="${i}" src="./ecrans/${e}.jpg" alt="" style="border-radius:28px${i ? ';position:absolute;left:7px;top:7px;width:232px;opacity:0' : ''}">`).join('')}<i style="z-index:1"></i></div>`;
/** Zone touchée, en points d'un écran de 390 × 812 ; c : couleurs du fond juste au-dessus et juste en dessous. */
interface Cible { ecran: string; x: number; y: number; w: number; h: number; r: number; z: number; c: [string, string]; touche?: boolean }
const CIBLES: Record<'univers' | 'mood' | 'playlist', Cible> = {
  univers: { ecran: 'hd-univers', x: 16, y: 347, w: 358, h: 50, r: 3, z: 1.9, c: ['#d0d3d5', '#cbced1'] },
  mood: { ecran: 'hd-moods', x: 13, y: 351, w: 178, h: 179, r: 3, z: 1.9, c: ['#d0d3d5', '#c0c3c6'] },
  playlist: { ecran: 'hd-mood', x: 14, y: 539, w: 102, h: 40, r: 7, z: 2.5, c: ['#bfc3c5', '#bbbfc1'], touche: true },
};
const U = 232 / 390; // largeur de l'écran dans le téléphone
/** Téléphone filmé : l'élément touché est redécoupé dans la capture, pour pouvoir s'enfoncer. */
const plan = (c: Cible) => `<div style="position:absolute;inset:178px 0 0;overflow:hidden"><div class="ph" style="top:0;left:0;margin:0;width:232px;border-radius:35px;transform-origin:0 0"><img src="./ecrans/${c.ecran}.jpg" alt="" style="border-radius:28px">` +
  `<div data-fond style="position:absolute;visibility:hidden;left:${7 + (c.x - 0.7) * U}px;top:${7 + (c.y - 0.7) * U}px;width:${(c.w + 1.4) * U}px;height:${(c.h + 1.4) * U}px;background:linear-gradient(${c.c[0]},${c.touche ? c.c[0] : c.c[1]})"></div>` +
  `<div data-p style="position:absolute;visibility:hidden;left:${7 + c.x * U}px;top:${7 + c.y * U}px;width:${c.w * U}px;height:${c.h * U}px;border-radius:${c.r * U}px;overflow:hidden"><img src="./ecrans/${c.ecran}.jpg" alt="" style="position:absolute;width:232px;max-width:none;left:${-c.x * U}px;top:${-c.y * U}px"></div><i style="z-index:1"></i></div></div>`;
/** Le téléphone monte, la caméra s'approche à partir de `a` (0,8 s), l'élément s'enfonce à `b`. */
const filme = (c: Cible, a: number, b: number): Up => (el, t) => {
  const v = clamp((t - a) / 0.8), e = v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2, z = c.z ** e, f = (z - 1) / (c.z - 1);
  const large = 232 * c.z, cx = (c.x + c.w / 2) * U, cy = (c.y + c.h / 2) * U;
  const gauche = (c.w * U * c.z > 360 ? 0 : Math.min(0, Math.max(360 - large, 180 - cx * c.z))) - 7 * c.z, haut = 205 - cy * c.z - 7 * c.z;
  const x = 57 + (gauche - 57) * f, y = 8 + (1 - out(t)) * 420 + (haut - 8) * f;
  el.querySelector<HTMLElement>('.ph')!.style.transform = `translate(${x}px, ${y}px) rotate(${-2 * (1 - e)}deg) scale(${z})`;
  // Descente franche, retour plus doux.
  const u = t - b, n = u < 0 ? 0 : u < 0.07 ? u / 0.07 : 1 - out(u - 0.2, 0.3), p = el.querySelector<HTMLElement>('[data-p]')!;
  p.style.visibility = el.querySelector<HTMLElement>('[data-fond]')!.style.visibility = n > 0 ? 'inherit' : 'hidden';
  p.style.transform = c.touche ? `translateY(${n * 3 * U}px)` : `scale(${1 - n * 0.045})`;
  p.style.filter = `brightness(${1 - n * 0.18})`;
};
const HUMEURS: [string, string][] = [['pluie', '#7C8CFF'], ['fete-maison', '#E8413C'], ['deep-work', '#FF8A3D'], ['apero-soleil', '#E8C547'], ['jazz-club', '#EFE2D6'], ['noel', '#4FB8B0']];
// Durées en secondes à 120 battements par minute : chaque coupe tombe sur un temps, l'appui sur « Playlist » lance le refrain.
const cestquoi: Scene[] = [
  { d: 3, html: bgd('#7C8CFF', wave(byId('funk'), 330, '#7C8CFF', NUIT) + text('C’est quoi, Mood Box ?', 'L’app qui choisit ta musique selon ton humeur.', 54, NUIT)) },
  { d: 3, html: bgd(PAPIER, text('Tu pars de ton humeur, pas d’un titre.', '', 38, NUIT) + `<div style="position:absolute;left:28px;right:28px;top:226px;display:grid;grid-template-columns:1fr 1fr;gap:12px 10px">${HUMEURS.map(([id, c]) => `<div data-h><canvas data-m="${id}" data-pal="${PALS.push([c, NUIT]) - 1}" style="display:block;width:100%;height:66px;border-radius:12px"></canvas><p class="p" style="margin:4px 0 0;font-size:14px;font-weight:600;color:${NUIT}">${byId(id).name}</p></div>`).join('')}</div>`),
    up: (el, t) => el.querySelectorAll<HTMLElement>('[data-h]').forEach((h, i) => { h.style.visibility = t > 0.35 + i * 0.16 ? 'visible' : 'hidden'; }) },
  { d: 4, html: bgd('#4FB8B0', text('1. Choisis un univers', 'Il y en a 10, du calme au rock.', 32, NUIT) + plan(CIBLES.univers)), up: filme(CIBLES.univers, 1.4, 3) },
  { d: 4, html: bgd('#F7B6C8', text('2. Choisis un mood', 'Il y en a 10 par univers, 100 en tout.', 32, NUIT) + plan(CIBLES.mood)), up: filme(CIBLES.mood, 1.4, 3) },
  { d: 4, html: bgd('#E8C547', text('3. Lance la musique', '100 titres prêts pour ce mood.', 32, NUIT) + plan(CIBLES.playlist)), up: filme(CIBLES.playlist, 0.9, 2) },
  { d: 3, html: bgd('#E8413C', wave(byId('french-touch'), 330, '#E8413C', NUIT) + text('Avec Apple Music, Spotify ou Deezer.', 'Garde l’appli de musique que tu as déjà.', 46, NUIT)) },
  { d: 5, html: bgd('#FF8A3D', text('Une soirée à préparer ?', '3 questions, et tu as un mix de 100 titres.', 28, NUIT) + demo(['mix-styles', 'mix-resultat'])),
    up: (el, t) => { rise(420, -2)(el, t); el.querySelector<HTMLElement>('[data-e="1"]')!.style.opacity = t > 3 ? '1' : '0'; } },
  { ...FIN, d: 4, html: FIN.html.replace('Mood Box Music, gratuite sur l’App Store.', 'Gratuite et sans pub.<br>Sur l’App Store : Mood\u00a0Box\u00a0Music.') },
];

/* ---------- 1. Dix univers, dix looks ---------- */
const UNIVERS: [string, string, string, string][] = [
  ['reveil', 'Calme', '#7C8CFF', NUIT], ['funk', 'Soul et funk', '#E8C547', NUIT], ['apero-soleil', 'Love making', '#F7B6C8', NUIT], ['french-touch', 'Électronique', '#FF8A3D', NUIT],
  ['headbang', 'Rock', '#E8413C', NUIT], ['western', 'Cinéma', '#F5C518', NUIT], ['jazz-club', 'Jazz et classique', '#EFE2D6', NUIT], ['noel', 'Fêtes', '#4FB8B0', NUIT],
  ['annees-80', 'Années 50 à 2020', '#FF4F9A', NUIT], ['g-funk', 'Urbain', '#D7FF1F', NUIT],
];
const univers: Scene[] = [
  ...UNIVERS.map(([id, nom, bg, ink], i): Scene => ({
    d: i ? 1.5 : 2.5,
    html: bgd(bg, wave(byId(id), 300, bg, ink, 0.22) + text(i ? nom : '10 univers,<br>10 looks.', '', i ? 40 : 46, ink) + phone(byId(id), 232, 200)),
    up: i ? (el, t) => { el.querySelector<HTMLElement>('.ph')!.style.transform = `translateX(${(1 - out(t, 0.28)) * 90}px) rotate(${-3 + (1 - out(t, 0.3)) * 6}deg) scale(${1 + t * 0.025})`; } : rise(300),
  })),
  { d: 3, html: bgd(NUIT, text('Et toi, c’est lequel ?', '', 50, PAPIER) + `<div style="position:absolute;left:28px;right:28px;top:226px;display:grid;grid-template-columns:repeat(2,1fr);gap:8px">${UNIVERS.map(([id, , bg]) => `<canvas data-m="${id}" data-pal="${PALS.push([bg, NUIT]) - 1}" style="width:100%;height:50px;border-radius:12px"></canvas>`).join('')}</div>`) },
  FIN,
];

/* ---------- 2. Pour quand… ---------- */
const quand = (sub: string, id: string, bg: string, d: number): Scene => ({ d, html: bgd(bg, wave(byId(id), 330, bg, NUIT, 0.3) + text(byId(id).name, sub, 42, NUIT) + phone(byId(id), 236, 236)), up: rise() });
const pose = (h: string, id: string, bg: string, d = 2, sub = ''): Scene => ({ d, html: bgd(bg, wave(byId(id), 330, bg, NUIT) + text(h, sub, 50, NUIT)) });
const situation: Scene[] = [
  { d: 4, html: bgd('#E8413C', text('Tes invités arrivent dans 10 minutes.', '', 52, NUIT) + `<div data-c class="g" style="position:absolute;left:28px;bottom:128px;font-size:112px;letter-spacing:-.05em;color:${PAPIER};font-variant-numeric:tabular-nums"></div>`),
    up: (el, t) => { const s = Math.max(0, 600 - Math.floor(t ** 2 * 42)); el.querySelector('[data-c]')!.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); } },
  quand('100 titres, prêts à lancer.', 'fete-maison', '#4FB8B0', 4),
  pose('C’est dimanche et il pleut.', 'pluie', '#7C8CFF'),
  quand('100 titres, prêts à lancer.', 'pluie', '#F7B6C8', 3),
  pose('Le dossier est pour demain matin.', 'deep-work', '#FF8A3D'),
  quand('100 titres, prêts à lancer.', 'deep-work', '#4FB8B0', 3),
  pose('Il y a un mood pour ça.', 'funk', '#E8C547', 2, 'Il y en a même 100 dans l’appli.'),
  FIN,
];

/* ---------- 3. Ton vendredi en 5 moods ---------- */
const JOUR: [string, string, string][] = [['9 h', 'nostalgie-80s', '#7C8CFF'], ['15 h', 'french-touch', '#4FB8B0'], ['19 h', 'apero-soleil', '#E8C547'], ['23 h', 'rave-90s', '#FF8A3D'], ['4 h', 'warehouse', '#E8413C']];
const vendredi: Scene[] = [
  { d: 3, html: bgd('#E8C547', wave(byId('apero-soleil'), 330, '#E8C547', NUIT) + text('Ton vendredi<br>en 5 moods.', '', 50, NUIT)) },
  ...JOUR.map(([h, id, bg]): Scene => ({ d: 3, html: bgd(bg, wave(byId(id), 300, bg, NUIT, 0.25) + `<div class="t" style="color:${NUIT}"><div class="g" style="font-size:78px">${h}</div><h2 class="g" style="font-size:29px;margin-top:8px;white-space:nowrap">${nb(byId(id).name)}</h2></div>` + phone(byId(id), 232, 226)), up: rise(260) })),
  { d: 3, html: bgd('#F7B6C8', wave(byId('piano-solo'), 330, '#F7B6C8', NUIT) + text('Et toi, il ressemble à quoi, ton vendredi ?', '', 46, NUIT)) },
  FIN,
];

/* ---------- 4. Devine le mood ---------- */
const TEMPS4 = 3;
const m4 = byId('french-touch');
const INDICES = ['Paris, fin des années 90.', 'Des boucles de disco, passées au filtre.', 'Entre 115 et 128 battements par minute.'];
const FONDS = ['#7C8CFF', '#FF8A3D', '#F7B6C8'];
const compte = `<svg data-r viewBox="0 0 120 120" style="position:absolute;left:28px;bottom:128px;width:120px;height:120px"><circle cx="60" cy="60" r="50" fill="none" stroke="${NUIT}" stroke-opacity=".18" stroke-width="14"/><circle class="a" cx="60" cy="60" r="50" fill="none" stroke="${NUIT}" stroke-width="14" pathLength="1" stroke-dasharray="1 1" transform="rotate(-90 60 60)"/></svg>`;
const devine: Scene[] = [
  { d: 3, html: bgd('#E8C547', wave(m4, 330, '#E8C547', NUIT) + text('Devine le mood en 3 indices.', '', 50, NUIT)) },
  ...INDICES.map((x, i): Scene => ({ d: TEMPS4, html: bgd(FONDS[i], `<div class="g" style="position:absolute;right:20px;bottom:104px;font-size:210px;color:${NUIT};opacity:.14">${i + 1}</div>` + compte + text(x, '', 44, NUIT)),
    up: (el, t) => { el.querySelector('.a')!.setAttribute('stroke-dashoffset', String((i + t / TEMPS4) / 3)); } })),
  { d: 2, html: bgd('#E8413C', wave(m4, 330, '#E8413C', NUIT) + text('Alors, tu as trouvé ?', '', 52, NUIT)) },
  { d: 4, html: bgd('#4FB8B0', wave(m4, 330, '#4FB8B0', NUIT, 0.3) + text(m4.name, 'Tu l’avais au combientième indice ?', 46, NUIT) + phone(m4, 236, 236)), up: rise() },
  FIN,
];

/* ---------- 5. L'histoire du jour ---------- */
const m5 = byId('acid-a-fond');
const histoire: Scene[] = [
  { d: 4, html: bgd('#E8413C', wave(m5, 330, '#E8413C', NUIT) + text('La machine ratée qui a inventé l’acid house.', '', 44, NUIT)) },
  { d: 5, html: bgd('#F28C28', text('1981', 'Cette boîte doit remplacer un bassiste. Elle ne sonne pas du tout comme une basse.', 62, NUIT) + dessin('tb303', 'top:262px;height:270px;margin:0 -30px 0 10px;transform:rotate(-6deg)')) },
  { d: 5, html: bgd('#D3D6D8', text('Chicago, 1985', 'Trois amis en trouvent une d’occasion. Ils jouent avec les boutons. Elle se met à hurler.', 44, NUIT) + dessin('knob', 'top:270px;height:270px;margin:0 -90px 0 20px')) },
  { d: 6, html: bgd('#1B1D1F', text('Quatre fois', 'Un DJ passe leur morceau. La piste se vide. Au quatrième passage, la salle devient folle.', 46, PAPIER) + dessin('floor', 'top:270px;height:230px;left:28px;right:28px')) },
  { d: 4, html: bgd('#F28C28', wave(m5, 330, '#F28C28', NUIT) + text('1987', 'Le disque sort enfin. L’acid house est lancée.', 62, NUIT)) },
  { d: 3, html: bgd('#4FB8B0', wave(m5, 330, '#4FB8B0', NUIT) + text('Une histoire comme ça, chaque jour.', 'Dans l’appli, avec le morceau à écouter.', 44, NUIT)) },
  FIN,
];

export const REELS: Record<string, Scene[]> = { cestquoi, univers, situation, vendredi, devine, histoire };

const q = new URLSearchParams(location.search), sc = REELS[q.get('v') ?? 'univers'], f = document.getElementById('f')!;
f.innerHTML = sc.map((s) => `<section class="s">${s.html}</section>`).join('');
const els = [...f.querySelectorAll<HTMLElement>('.s')];
const moves = new Map<HTMLElement, (t: number) => void>();
f.querySelectorAll<HTMLElement>('[data-a]').forEach((a) => moves.set(a, DESSINS[a.dataset.a as Dessin].move(a.querySelector('svg')!)));
f.querySelectorAll('canvas').forEach((c) => { c.width = c.clientWidth * 3; c.height = c.clientHeight * 3; c.getContext('2d')!.setTransform(3, 0, 0, 3, 0, 0); });
const total = sc.reduce((n, s) => n + s.d, 0);

function seek(t: number): void {
  let a = 0;
  sc.forEach((s, i) => {
    const on = t >= a && (t < a + s.d || i === sc.length - 1), u = t - a, el = els[i];
    el.style.visibility = on ? 'visible' : 'hidden';
    if (on) {
      s.up?.(el, u);
      el.querySelectorAll('canvas').forEach((c) => paintLive(c.getContext('2d')!, c.clientWidth, c.clientHeight, { ...byId(c.dataset.m!), pal: +c.dataset.pal! }, t, 0.6));
      el.querySelectorAll<HTMLElement>('[data-a]').forEach((d) => moves.get(d)!(d.dataset.a === 'floor' ? u * 1.1 : u)); // la piste se remplit avant la fin de la scène
    }
    a += s.d;
  });
}

const w = window as unknown as { seek: typeof seek; total: number; ready: boolean };
const k = +(q.get('k') ?? 1); // étire toute la vidéo pour suivre un tempo voisin de 120
w.seek = (t) => seek(t / k); w.total = total * k;
await Promise.all([...document.images].map((i) => i.decode()));
await Promise.all(['700 40px "Space Grotesk"', '500 16px Inter', '400 16px Inter'].map((x) => document.fonts.load(x)));
seek(0); w.ready = true;
if (!q.has('fixe')) { const z = performance.now(); const go = () => { seek(((performance.now() - z) / 1000) % total); requestAnimationFrame(go); }; go(); }
