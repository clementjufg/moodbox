// Sons originaux des reels, synthétisés ici : aucun échantillon, aucun morceau existant.
// usage : node tools/social/sons.mjs <dossier de sortie> [reel…]
import { writeFileSync } from 'node:fs';
import { RYTHME } from '../../store/social/reels-rythme.mjs';

const SR = 44100, TAU = Math.PI * 2;
const hz = (n) => 440 * 2 ** ((n - 69) / 12); // note MIDI
let seed = 7;
const alea = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const saw = (p) => 2 * (p - Math.floor(p + 0.5));

class Piste {
  constructor(s) { this.n = Math.ceil(s * SR); this.sec = new Float32Array(this.n); this.pompe = new Float32Array(this.n); this.g = new Float32Array(this.n); this.d = new Float32Array(this.n); this.kicks = []; }
  /** Écrit une note : f(t) entre -1 et 1. `duck` : s'efface sous la grosse caisse. */
  joue(at, dur, vol, f, { pan = 0, duck = false } = {}) {
    const a = Math.round(at * SR), n = Math.round(dur * SR);
    for (let i = 0; i < n && a + i < this.n; i++) {
      const v = f(i / SR) * vol * Math.min(1, i / 60, (n - i) / 200);
      if (duck) this.pompe[a + i] += v;
      else { this.g[a + i] += v * (1 - Math.max(0, pan)); this.d[a + i] += v * (1 + Math.min(0, pan)); }
    }
  }
  kick(at, vol = 0.72) { this.kicks.push(at); let p = 0; this.joue(at, 0.34, vol, (t) => { p += (46 + 130 * Math.exp(-t * 34)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 8.5) + Math.sin(TAU * 190 * t) * Math.exp(-t * 42) * 0.7 + (t < 0.005 ? alea() * 0.7 : 0); }); }
  bruit(at, dur, vol, decl, haut, pan = 0) { let b = 0; this.joue(at, dur, vol, (t) => { const x = alea(), y = x - b; b += (x - b) * haut; return y * Math.exp(-t * decl); }, { pan }); }
  chh(at, vol = 0.34, pan = 0.2) { this.bruit(at, 0.06, vol, 70, 0.75, pan); }
  ohh(at, vol = 0.32) { this.bruit(at, 0.2, vol, 16, 0.75, -0.15); }
  clap(at, vol = 0.62) { for (const [o, v] of [[0, 0.5], [0.011, 0.6], [0.023, 1]]) this.bruit(at + o, 0.18, vol * v, 26, 0.3); }
  tic(at, haut = true, vol = 0.4) { const f = haut ? 2300 : 1700; this.joue(at, 0.05, vol, (t) => Math.sin(TAU * f * t) * Math.exp(-t * 110)); }
  /** Dent de scie dans un filtre résonant : coupure f0 → f1, `res` entre 0 et 1. */
  filtre(at, dur, vol, notes, f0, f1, decl, res = 0.3, tenue = 0, duck = true) {
    let lo = 0, ba = 0; const ph = notes.map((_, i) => i * 0.37), q = 1.9 * (1 - res) + 0.08;
    this.joue(at, dur, vol, (t) => {
      let x = 0; notes.forEach((n, i) => { ph[i] += hz(n) / SR; x += saw(ph[i]) + saw(ph[i] * 1.006); }); x /= notes.length * 2;
      const c = 2 * Math.sin((Math.PI * Math.min(7000, f1 + (f0 - f1) * Math.exp(-t * decl))) / (SR * 2));
      for (let k = 0; k < 2; k++) { lo += c * ba; const hi = x - lo - q * ba; ba += c * hi; }
      return Math.tanh(lo * 1.6) * (tenue + (1 - tenue) * Math.exp(-t * decl * 0.8));
    }, { duck });
  }
  basse(at, dur, n, vol = 0.36, f = 1100) { this.filtre(at, dur, vol, [n], f, 130, 9, 0.35, 0.35); }
  accord(at, dur, notes, vol = 0.34, f = 2600, decl = 7) { this.filtre(at, dur, vol, notes, f, 350, decl, 0.25, 0); }
  cloche(at, n, vol = 0.22, pan = 0) { const f = hz(n); this.joue(at, 1.1, vol, (t) => (Math.sin(TAU * f * t + 1.6 * Math.exp(-t * 9) * Math.sin(TAU * f * 3 * t))) * Math.exp(-t * 4.5), { pan }); }
  montee(at, dur, vol = 0.22) { let b = 0; this.joue(at, dur, vol, (t) => { const x = alea(), c = 0.02 + 0.5 * (t / dur) ** 2; b += (x - b) * c; return b * (t / dur) ** 1.5 * 1.6; }); }
  impact(at, vol = 0.5) { this.bruit(at, 0.9, vol * 0.5, 5, 0.25); let p = 0; this.joue(at, 0.8, vol, (t) => { p += (38 + 50 * Math.exp(-t * 12)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 4); }); }
  wav(fichier) {
    const env = new Float32Array(this.n).fill(1);
    for (const k of this.kicks) { const a = Math.round(k * SR), n = Math.round(0.22 * SR); for (let i = 0; i < n && a + i < this.n; i++) env[a + i] = Math.min(env[a + i], 0.22 + 0.78 * (i / n) ** 1.3); }
    // Petite salle : deux échos croisés, sur tout sauf la grosse caisse
    const G = new Float32Array(this.n), D = new Float32Array(this.n), e1 = Math.round(0.043 * SR), e2 = Math.round(0.067 * SR);
    for (let i = 0; i < this.n; i++) {
      const p = this.pompe[i] * env[i];
      G[i] = this.g[i] + p + (i >= e1 ? (this.pompe[i - e1] * env[i]) * 0.24 : 0);
      D[i] = this.d[i] + p + (i >= e2 ? (this.pompe[i - e2] * env[i]) * 0.24 : 0);
    }
    // Présence : les aigus ressortent, car un téléphone ne rend presque pas les graves
    for (const x of [G, D]) { let l = 0, m = 0; for (let i = 0; i < this.n; i++) { l += 0.02 * (x[i] - l); m += 0.3 * (x[i] - m); x[i] = 0.75 * l + 1.25 * (m - l) + 2 * (x[i] - m); } }
    // Niveau : saturation douce, crête à -1 dB, fondu final
    let e = 0; for (let i = 0; i < this.n; i++) e += G[i] ** 2 + D[i] ** 2;
    const gain = 0.2 / Math.sqrt(e / (2 * this.n)), fin = Math.round(0.5 * SR), o = Buffer.alloc(44 + this.n * 4);
    o.write('RIFF', 0); o.writeUInt32LE(36 + this.n * 4, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(2, 22);
    o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 4, 28); o.writeUInt16LE(4, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(this.n * 4, 40);
    for (let i = 0; i < this.n; i++) { const f = Math.min(1, (this.n - i) / fin); [G, D].forEach((x, c) => o.writeInt16LE(Math.round(Math.tanh(x[i] * gain) * 0.89 * f * 32767), 44 + i * 4 + c * 2)); }
    writeFileSync(fichier, o);
  }
}

// La mineur : Am7, Fmaj7, C, G
const ACC = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 60, 64, 67], [55, 59, 62, 67]], BAS = [33, 29, 36, 31];

/** Une mesure de house (4 temps) à partir du temps b0. */
function house(p, b, b0, i, { kick = 1, clap = 1, hat = 1, basse = 1, acc = 1, f = 2600 } = {}) {
  for (let k = 0; k < 4; k++) {
    const t = (b0 + k) * b;
    if (kick) p.kick(t);
    if (clap && k % 2) p.clap(t);
    if (hat) { p.ohh(t + b / 2); p.chh(t + b / 4); p.chh(t + b * 0.75); }
    if (basse) [0.5, 0.75].forEach((o, j) => p.basse(t + o * b, b * 0.24, BAS[i % 4] + (j && k === 3 ? 12 : 0)));
  }
  if (acc) [0, 0.75, 1.5, 2.75].forEach((o) => p.accord((b0 + o) * b, b * 0.6, ACC[i % 4], 0.56, f));
}

const FIN = (p, b, a) => { p.kick(a * b); p.impact(a * b, 0.4); p.accord(a * b, b * 4.6, ACC[0], 0.8, 4200, 1.3); [69, 72, 76, 81].forEach((n, i) => p.cloche((a + i * 0.5) * b, n, 0.36, i % 2 ? 0.4 : -0.4)); };

const SONS = {
  // Un accent à chaque changement de look
  univers(p, b) {
    for (let m = 0; m < 5; m++) house(p, b, m * 4, m, { basse: m > 0, clap: m > 0, f: 1500 + m * 700 });
    for (let k = 0; k < 2; k++) p.accord((20 + k) * b, b * 0.6, ACC[1], 0.36, 4500);
    p.kick(20 * b); p.kick(21 * b); p.montee(18 * b, 4 * b);
    for (let i = 0; i < 9; i++) p.cloche((4 + i * 2) * b, [69, 72, 74, 76, 79, 81, 84, 86, 88][i], 0.2, i % 2 ? 0.5 : -0.5);
    FIN(p, b, 22);
  },
  // Le réveil s'emballe, silence gêné, puis la fête
  situation(p, b) {
    for (let k = 0; k < 4; k++) { const n = [2, 2, 4, 8][k]; for (let j = 0; j < n; j++) p.tic((k + j / n) * b, j % 2 === 0, 0.8); }
    p.montee(0, 4 * b, 0.4); p.impact(4 * b, 0.45);
    [4.5, 5.5, 6.5].forEach((x) => p.tic(x * b, false, 0.6)); p.montee(6 * b, 2 * b, 0.5);
    p.impact(8 * b, 0.4); house(p, b, 8, 1, { f: 3200 }); house(p, b, 12, 3, { f: 4200 }); FIN(p, b, 16);
  },
  // L'énergie monte avec les heures
  vendredi(p, b) {
    p.accord(0, b * 3.6, ACC[0], 0.8, 3000, 1.1); p.montee(2 * b, 2 * b);
    [69, 72, 76, 79].forEach((n, i) => p.cloche(i * b, n, 0.4));
    house(p, b, 4, 1, { kick: 0, clap: 0, basse: 0, f: 2200 }); [4, 6].forEach((x) => p.kick(x * b, 0.6));
    house(p, b, 8, 2, { clap: 0, f: 1700 }); house(p, b, 12, 3, { f: 2500 }); house(p, b, 16, 0, { f: 4200 });
    house(p, b, 20, 0, { acc: 0, basse: 0 });
    for (let j = 0; j < 16; j++) p.filtre((20 + j / 4) * b, b * 0.24, 0.5, [[33, 33, 45, 33, 36, 33, 48, 33][j % 8]], 900 + j * 160, 200, 14, 0.8, 0.1);
    FIN(p, b, 24);
  },
  // Le filtre s'ouvre à chaque indice, tout sort à la réponse
  devine(p, b) {
    house(p, b, 0, 0, { kick: 0, clap: 0, basse: 0, hat: 0, f: 1300 }); [69, 76, 72, 81].forEach((n, k) => { p.cloche(k * b, n, 0.4); p.tic(k * b, k === 0, 0.3); }); p.montee(2 * b, 2 * b, 0.3);
    [700, 1000, 1500].forEach((f, i) => { house(p, b, 4 + i * 4, i + 1, { kick: 1, clap: 0, basse: i > 0, hat: i > 1, f }); for (let k = 0; k < 4; k++) p.tic((4 + i * 4 + k) * b, k === 0, 0.22); });
    p.montee(12 * b, 4 * b, 0.32); p.impact(16 * b, 0.4);
    house(p, b, 16, 1, { f: 4200 }); house(p, b, 20, 3, { f: 5000 }); FIN(p, b, 24);
  },
  // Une ligne acid originale : étouffée, puis les boutons tournent, puis la salle devient folle
  histoire(p, b) {
    const MO = [33, 33, 45, 0, 33, 36, 33, 48, 0, 33, 31, 43, 33, 0, 45, 40];
    const acid = (b0, n, f0, f1, res, vol = 0.46) => { for (let j = 0; j < n * 4; j++) { const m = MO[j % 16]; if (m) p.filtre((b0 + j / 4) * b, b * 0.25, vol * (j % 4 === 2 ? 1.2 : 1), [m], f0 + ((f1 - f0) * j) / (n * 4), 180, 13, res, 0.08); } };
    p.impact(0, 0.4); acid(0, 6, 500, 1300, 0.7); [0, 1, 2, 3, 4, 5].forEach((k) => p.kick(k * b, 0.8));
    // 1981 : la petite boîte toute seule, un peu bête
    for (let j = 0; j < 16; j++) if (j % 4 !== 3) p.filtre((6 + j / 2) * b, b * 0.3, 0.4, [[45, 48, 45, 0, 43, 45, 40, 0][j % 8] || 45], 700, 400, 6, 0.1, 0.3);
    for (let k = 0; k < 8; k++) p.chh((6 + k) * b, 0.3);
    acid(14, 8, 500, 5200, 0.88); for (let k = 0; k < 8; k++) { p.chh((14 + k + 0.5) * b, 0.34); if (k > 3) p.kick((14 + k) * b, 0.8); }
    // Quatre passages
    house(p, b, 22, 0, { acc: 0, basse: 0, clap: 0 }); house(p, b, 26, 0, { acc: 0, basse: 0 }); acid(22, 8, 1500, 6500, 0.9, 0.5);
    p.montee(26 * b, 4 * b, 0.3); p.impact(30 * b, 0.35);
    house(p, b, 30, 0, { basse: 0, f: 2600 }); acid(30, 6, 3000, 1200, 0.75, 0.32); p.kick(34 * b); p.kick(35 * b); p.accord(34 * b, b * 1.6, ACC[1], 0.36, 2600, 3);
    FIN(p, b, 36);
  },
};

const [dossier, ...choix] = process.argv.slice(2);
for (const n of choix.length ? choix : Object.keys(RYTHME)) {
  const { bpm, temps } = RYTHME[n], b = 60 / bpm, p = new Piste(temps.reduce((a, x) => a + x, 0) * b);
  SONS[n](p, b); p.wav(`${dossier}/${n}.wav`);
}
