// Banque de visuels réseaux sociaux : un visuel par ?v=<id> (liste : catalog() dans bank-data.mjs).
import { items, ROW_NAMES, ROW_SKINS, SW, ENERGY, LETTERS, RS } from '../../src/core/constants';
import { drawCover } from '../../src/ui/covers';
import type { Mood } from '../../src/core/types';
import { DAYS, DUELS, QUIZ, SITUATIONS, QUOTES, QUESTIONS, VIDEOS } from './bank-data.mjs';

// Pochettes nettes au rendu ×3
Object.defineProperty(window, 'devicePixelRatio', { get: () => 3 });

const E = ['var(--e1)', 'var(--e2)', 'var(--e3)', 'var(--e4)', 'var(--e5)'];
const meter = (s: number, h = [2, 4, 5, 3, 2]) =>
  `<svg width="${s}" height="${s}" viewBox="18 18 84 84" style="overflow:visible" aria-hidden="true">${h.map((n, i) => Array.from({ length: n }, (_, j) => `<circle cx="${24 + 18 * i}" cy="${92 - 16 * j}" r="6" fill="${E[i]}"/>`).join('')).join('')}</svg>`;
const dots = (e: number, s = 9, off = '#2e2a33') =>
  `<span style="display:inline-flex;gap:${s / 3}px">${[0, 1, 2, 3, 4].map((i) => `<i style="width:${s}px;height:${s}px;border-radius:50%;background:${i < e ? E[e - 1] : off}"></i>`).join('')}</span>`;
const wm = (c = 'var(--papier)', s = 14) => `<div class="wm" style="color:${c};font-size:${s}px">${meter(s * 1.15)}mood box</div>`;
const pg = (a: number, b: number, c = 'var(--soft)') => `<div class="pg m" style="color:${c}">${a} / ${b}</div>`;
const cv = (m: Mood, w: number, h: number) => `<canvas class="cv" data-m="${m.id}" style="width:${w}px;height:${h}px"></canvas>`;
const byId = (id: string): Mood => {
  const m = items.find((x) => x.id === id);
  if (!m) throw new Error('mood inconnu : ' + id);
  return m;
};
const idx = (m: Mood) => items.indexOf(m);
const row = (m: Mood) => Math.floor(idx(m) / RS);
const artists = (m: Mood, n = 3) => [...new Set(m.tracks.map((t) => t.artist))].slice(0, n);
const meta = (m: Mood, c = 'var(--soft)') => `<div style="display:flex;align-items:center;gap:10px">${dots(m.energy, 10)}<span class="m" style="color:${c}">${ENERGY[m.energy]} · ${m.bpm} bpm</span></div>`;
const num = (m: Mood) => 'N°' + String(idx(m) + 1).padStart(3, '0');

// Contraste (pour les couleurs d'univers)
const lum = (hex: string) => {
  const c = hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const skinColors = (r: number) => {
  const [bg, ink, acc] = SW[ROW_SKINS[r]];
  const text = contrast(ink, bg) >= 4.5 ? ink : lum(bg) > 0.4 ? '#131116' : '#F3EEE6';
  const kick = contrast(acc, bg) >= 3 ? acc : text;
  const soft = text + 'b3';
  return { bg, text, kick, soft };
};

const V: Record<string, () => string> = {};

// ---------- Ta semaine en moods ----------
DAYS.forEach(([d, title, sub, slots]: [string, string, string, [string, string][]]) => {
  // Les 5 moods du jour en égaliseur : une colonne par mood, haute selon son énergie
  const eq = `<div class="eq" style="display:flex;align-items:flex-end;gap:8px;height:190px;margin-top:20px">${slots.map(([, id]) => { const m = byId(id); return cv(m, 54, 50 + 35 * (m.energy - 1)); }).join('')}</div>`;
  const cover = (k: string, t: string, s: string) => `<div class="in">${wm()}${k ? eq : ''}<div style="margin-top:auto">${k ? `<div class="m" style="color:var(--signal);margin-bottom:14px">${k}</div>` : ''}<h1 class="g" style="font-size:44px">${t}</h1><p class="p" style="margin-top:16px;max-width:270px">${s}</p></div></div>`;
  V[`jour-${d}-1`] = () => cover('Ta semaine en moods · ' + d, title, sub) + pg(1, 7);
  // Variante pour un vendredi 1er janvier (2027)
  if (d === 'vendredi') V['jour-vendredi-1-jour-de-l-an'] = () => cover('Ta semaine en moods · ' + d, title, 'Premier jour de l\u2019année, zéro réunion.') + pg(1, 7);
  slots.forEach(([h, id], i) => {
    V[`jour-${d}-${i + 2}`] = () => {
      const m = byId(id);
      return `<div class="in"><div class="g" style="font-size:80px;color:${E[m.energy - 1]}">${h}</div>
        <div style="margin-top:auto">${meta(m)}<h2 class="g" style="font-size:40px;margin-top:14px">${m.name}</h2><p class="p" style="margin-top:12px">${m.desc}</p></div></div>` + pg(i + 2, 7);
    };
  });
  V[`jour-${d}-7`] = () => cover('', 'Et toi, c\u2019est<br>quoi ton mood ?', 'Enregistre pour ' + d + ' prochain. 100 moods de 100 titres, lien en bio.') + pg(7, 7);
});

// ---------- Mood du jour (post 4:5 et story 9:16) ----------
items.forEach((m) => {
  const r = row(m);
  V['mood-' + m.id] = () => `<div class="in"><div class="top">${wm()}<span class="m" style="color:var(--soft)">${num(m)} / 100</span></div>
    <div style="margin-top:16px">${cv(m, 304, 150)}</div>
    <div class="m" style="color:${E[m.energy - 1]};margin-top:18px">Mood du jour · ${LETTERS[r]} ${ROW_NAMES[r]}</div>
    <h1 class="g" style="font-size:${m.name.length > 22 ? 28 : 34}px;margin-top:10px">${m.name}</h1>
    <p class="p" style="margin-top:10px">${m.desc}</p>
    <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">${meta(m)}</div>
    <p class="p" style="margin-top:10px;font-size:12px">Avec ${artists(m).join(', ')}…</p></div>`;
  V['smood-' + m.id] = () => `<div class="in" style="padding:56px 28px 100px">${wm('var(--papier)', 16)}
    <div class="m" style="color:${E[m.energy - 1]};margin-top:30px">Mood du jour · ${num(m)}</div>
    <h1 class="g" style="font-size:${m.name.length > 22 ? 32 : 40}px;margin-top:12px">${m.name}</h1>
    <div style="margin-top:20px">${cv(m, 304, 240)}</div>
    <div style="margin-top:18px">${meta(m)}</div>
    <p class="p" style="margin-top:12px">${m.desc}</p>
    <p class="p" style="margin-top:8px;font-size:12px">Avec ${artists(m).join(', ')}…</p></div>`;
});

// ---------- Univers (carrousels de 7) ----------
for (let r = 0; r < 10; r++) {
  const c = skinColors(r), picks = [0, 2, 4, 6, 8].map((k) => items[r * RS + k]);
  const shell = (inner: string, n: number) => `<div class="in" style="background:${c.bg};color:${c.text}">${inner}</div>` + pg(n, 7, c.soft);
  V[`u${r}-1`] = () => shell(`${wm(c.text)}<div style="margin-top:auto"><div class="m" style="color:${c.kick};margin-bottom:14px">Univers ${LETTERS[r]}</div>
    <h1 class="g" style="font-size:${ROW_NAMES[r].length > 20 ? 34 : 44}px">${ROW_NAMES[r]}</h1><p class="p" style="margin-top:16px;color:${c.soft}">10 moods de 100 titres, une interface à part. Voici 5 moods de l\u2019univers.</p></div>`, 1);
  picks.forEach((m, i) => {
    V[`u${r}-${i + 2}`] = () => shell(`<div class="m" style="color:${c.kick}">${LETTERS[r]}${(idx(m) % RS) + 1} · ${ROW_NAMES[r]}</div>
      <div style="margin-top:16px">${cv(m, 304, 200)}</div>
      <h2 class="g" style="font-size:${m.name.length > 22 ? 28 : 34}px;margin-top:22px">${m.name}</h2>
      <p class="p" style="margin-top:10px;color:${c.soft}">${m.desc}</p>
      <div style="margin-top:auto">${meta(m, c.soft)}</div>
      <p class="p" style="margin-top:10px;font-size:12px;color:${c.soft}">Avec ${artists(m).join(', ')}…</p>`, i + 2);
  });
  V[`u${r}-7`] = () => shell(`${wm(c.text)}<div style="margin-top:auto"><h1 class="g" style="font-size:40px">Et 5 autres<br>à écouter.</h1>
    <p class="p" style="margin-top:16px;color:${c.soft}">${[1, 3, 5, 7, 9].map((k) => items[r * RS + k].name).join(' · ')}</p>
    <div style="margin-top:22px"><span class="pill">Lien en bio</span></div></div>`, 7);
}

// ---------- Duels ----------
DUELS.forEach(([a, b]: [string, string], i: number) => {
  const A = byId(a), B = byId(b);
  const side = (m: Mood, w: number, h: number) => `<div style="flex:1;display:flex;flex-direction:column;gap:10px">${cv(m, w, h)}<h2 class="g" style="font-size:${m.name.length > 16 ? 19 : 23}px">${m.name}</h2>${dots(m.energy, 9)}<span class="m" style="color:var(--soft)">${m.bpm} bpm</span></div>`;
  V['duel-' + (i + 1)] = () => `<div class="in">${wm()}<h1 class="g" style="font-size:32px;margin-top:18px">Tu choisis lequel ?</h1>
    <div style="margin-top:auto;display:flex;gap:12px;align-items:flex-start">${side(A, 132, 132)}<div class="g" style="font-size:16px;color:var(--signal);margin-top:58px">ou</div>${side(B, 132, 132)}</div>
    <p class="p" style="margin-top:18px">Réponds en commentaire : ${A.name} ou ${B.name} ?</p></div>`;
  V['sduel-' + (i + 1)] = () => `<div class="in" style="padding:56px 28px 40px">${wm('var(--papier)', 16)}<div class="m" style="color:var(--signal);margin-top:40px">Duel · vote en story</div><h1 class="g" style="font-size:40px;margin-top:12px">Ce soir, tu mets lequel ?</h1>
    <div style="margin-top:34px;display:flex;gap:14px">${side(A, 145, 180)}${side(B, 145, 180)}</div>
    </div>`;
  V['xduel-' + (i + 1)] = () => `<div class="in" style="flex-direction:row;gap:26px;align-items:center;padding:30px 34px">
    <div style="flex:1.1">${wm()}<h1 class="g" style="font-size:38px;margin-top:26px">${A.name}<br><span style="color:var(--signal)">ou</span><br>${B.name} ?</h1></div>
    ${cv(A, 140, 220)}${cv(B, 140, 220)}</div>`;
});

// ---------- Quiz ----------
QUIZ.forEach((id: string, i: number) => {
  const m = byId(id), ar = artists(m, 3);
  V[`quiz-${i + 1}-q`] = () => `<div class="in">${wm()}<div class="m" style="color:var(--signal);margin-top:34px">Quiz · devine le mood</div>
    <h1 class="g" style="font-size:36px;margin-top:12px">Ils sont tous dans le même mood. Lequel ?</h1>
    <div style="margin-top:auto;display:flex;flex-direction:column;gap:12px">${ar.map((a, k) => `<div style="display:flex;gap:14px;align-items:baseline"><span class="m" style="color:${E[k + 1]}">0${k + 1}</span><span class="g" style="font-size:26px">${a}</span></div>`).join('')}</div>
    <p class="p" style="margin-top:20px">Ta réponse en commentaire, puis glisse →</p></div>` + pg(1, 2);
  V[`quiz-${i + 1}-r`] = () => `<div class="in">${wm()}<div class="m" style="color:var(--signal);margin-top:34px">La réponse</div>
    <h1 class="g" style="font-size:${m.name.length > 18 ? 32 : 40}px;margin-top:12px">${m.name}</h1>
    <div style="margin-top:20px">${cv(m, 304, 160)}</div>
    <div style="margin-top:auto">${meta(m)}</div><p class="p" style="margin-top:10px">${m.desc}</p></div>` + pg(2, 2);
});

// ---------- Pour quand… ----------
SITUATIONS.forEach(([s, id]: [string, string], i: number) => {
  const m = byId(id);
  V['pq-' + (i + 1)] = () => `<div class="in">${wm()}<div class="m" style="color:var(--soft);margin-top:34px">Pour quand…</div>
    <h1 class="g" style="font-size:${s.length > 28 ? 34 : 40}px;margin-top:12px">${s}.</h1>
    <div style="margin-top:auto;display:flex;gap:16px;align-items:center">${cv(m, 96, 96)}<div><div class="m" style="color:${E[m.energy - 1]}">Le mood</div><h2 class="g" style="font-size:24px;margin-top:6px">${m.name}</h2><div style="margin-top:8px">${dots(m.energy, 9)}</div></div></div></div>`;
});

// ---------- Accroches ----------
QUOTES.forEach((q: string, i: number) => {
  const theme = i % 6 === 5 ? ['var(--signal)', 'var(--nuit)'] : i % 3 === 1 ? ['var(--papier)', 'var(--nuit)'] : ['var(--nuit)', 'var(--papier)'];
  const len = q.replace(/<br>/g, ' ').length, fs = len > 50 ? 32 : len > 30 ? 40 : 48;
  V['quote-' + (i + 1)] = () => `<div class="in" style="background:${theme[0]};color:${theme[1]}">${wm(theme[1])}<h1 class="g" style="font-size:${fs}px;margin-top:auto">${q}</h1><div class="m" style="margin-top:24px;opacity:.7">Le jukebox à humeurs</div></div>`;
  V['xquote-' + (i + 1)] = () => `<div class="in" style="background:${theme[0]};color:${theme[1]};padding:34px 40px">${wm(theme[1])}<h1 class="g" style="font-size:${fs + 4}px;margin-top:auto;max-width:520px">${q}</h1></div>`;
});

// ---------- Stories question ----------
QUESTIONS.forEach((q: string, i: number) => {
  V['sq-' + (i + 1)] = () => `<div class="in" style="padding:56px 28px 40px">${wm('var(--papier)', 16)}<div style="margin-top:60px">${meter(90)}</div>
    <h1 class="g" style="font-size:44px;margin-top:28px">${q}</h1><p class="p" style="margin-top:14px">Réponds ici, on fait la playlist de la communauté.</p></div>`;
});

// ---------- Gabarits des vidéos story (l'écran de l'appli est incrusté à 52,150 / 256 × 455) ----------
Object.values(VIDEOS).flat().forEach(([id, k, t]: [string, string, string]) => {
  V['vid-' + id] = () => `<div class="in" style="padding:44px 28px 0">${wm('var(--papier)', 15)}
    <div class="m" style="color:var(--signal);margin-top:20px">${k}</div><h1 class="g" style="font-size:27px;margin-top:8px;white-space:nowrap">${t}</h1>
    <div style="position:absolute;left:52px;top:150px;width:256px;height:455px;border-radius:18px;background:#000;box-shadow:0 0 0 5px #2a262e,0 24px 50px rgba(0,0,0,.6)"></div></div>`;
});
V['vid-end'] = () => `<div class="in" style="padding:56px 28px 120px;align-items:center;text-align:center;justify-content:center">
  <div>${meter(150)}</div><h1 class="g" style="font-size:44px;margin-top:34px">Une humeur,<br>une playlist.</h1>
  <p class="p" style="margin-top:14px">100 moods · 100 titres chacun · 10 univers</p><div style="margin-top:30px"><span class="pill">Lien en bio</span></div></div>`;

const v = new URLSearchParams(location.search).get('v') ?? '';
const f = document.getElementById('f')!;
// Espaces insécables avant la ponctuation haute
f.innerHTML = (V[v] ?? (() => '?' + v))().replace(/ ([?!:;])/g, '&nbsp;$1');
document.querySelectorAll<HTMLCanvasElement>('canvas[data-m]').forEach((c) => drawCover(c, byId(c.dataset.m!)));
