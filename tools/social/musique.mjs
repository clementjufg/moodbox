// Musique du premier reel, montée avec les boucles GarageBand installées sur le Mac (musiciens réels, un même morceau par famille).
// La licence permet une vidéo commerciale, pas la redistribution des boucles seules : ne jamais les mettre dans le dépôt.
// usage : node tools/social/musique.mjs house|club|doux sortie.wav      (15 mesures ; couplet 0 à 7, respiration 7 à 8, refrain 8 à 15)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [, , nom, sortie] = process.argv, SR = 44100;
// [piste, mesure de début, mesure de fin, gain en dB, 1 si la piste s'efface à chaque coup de grosse caisse, coupure des aigus en Hz]
const MORCEAUX = {
  house: { dossier: '22 Skyline Heat', titre: 'Pressure Drop', bpm: 125, pistes: [
    ['Kick', 0, 7, -2], ['Piano Chords 01', 0, 15, 2, 1], ['Hi-Hat 01', 1, 7, 0], ['Clap', 1, 7, 0], ['Sub Bass 01', 3, 7, -6, 1], ['Synth Plucks 01', 5, 8, -3, 1],
    ['Snare Fill', 7, 8, -7], ['Cymbals 01', 8, 10, 0],
    ['Kick', 8, 15, -1], ['Clap', 8, 15, 1], ['Hi-Hat 01', 8, 15, 1], ['Cymbals 02', 8, 15, -3], ['Sub Bass 01', 8, 15, -5, 1],
    ['Synth Plucks 01', 8, 15, -1, 1], ['Synth Chords 01', 8, 15, 2, 1], ['Synth Melody', 12, 15, -3, 1]] },
  club: { dossier: 'Backlight Bounce', titre: 'Melody Of Life', bpm: 128, pistes: [
    ['Kick', 0, 7, -2], ['Synth Arp', 0, 15, 1, 1], ['Hi-Hat', 1, 7, 0], ['Claps', 3, 7, 1], ['Synth Bass 01', 3, 7, -4, 1], ['Synth Pad', 0, 8, -6, 1],
    ['Kick', 8, 15, -1], ['Claps', 8, 15, 3], ['Hi-Hat', 8, 15, 1], ['Topper', 8, 15, 0], ['Percussion', 8, 15, -1], ['Synth Bass 01', 8, 15, -3, 1],
    ['Synth Lead 01', 8, 15, 0, 1], ['Synth Pad', 8, 15, -5, 1], ['Vocal Chop', 12, 15, -4, 1]] },
  // Le même morceau, moins agressif : batterie en retrait, basse et mélodie feutrées, nappes devant, pas de voix.
  doux: { dossier: 'Backlight Bounce', titre: 'Melody Of Life', bpm: 128, niveau: -17, creux: 0.3, pistes: [
    ['Kick', 0, 7, -6, 0, 5000], ['Synth Arp', 0, 15, 0, 1, 4500], ['Hi-Hat', 3, 7, -4, 0, 9000], ['Synth Bass 01', 3, 7, -6, 1, 700], ['Synth Pad', 0, 8, -3, 1, 5000],
    ['Kick', 8, 15, -5, 0, 5000], ['Claps', 8, 15, -1, 0, 6000], ['Hi-Hat', 8, 15, -3, 0, 9000], ['Percussion', 8, 15, -4, 0, 7000], ['Synth Bass 01', 8, 15, -5, 1, 800],
    ['Synth Lead 01', 8, 15, -5, 1, 2200], ['Synth Pad', 8, 15, -2, 1, 5000]] },
};
const M = MORCEAUX[nom], SRC = '/Library/Audio/Apple Loops/Apple/' + M.dossier;
const tmp = mkdtempSync(join(tmpdir(), 'mbx-')), cache = {};
const pcm = (f) => cache[f] ??= (() => {
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@' + SR, '-c', '2', join(SRC, f + '.caf'), join(tmp, 'x.wav')]);
  const b = readFileSync(join(tmp, 'x.wav')); let i = 12;
  while (b.toString('latin1', i, i + 4) !== 'data') i += 8 + b.readUInt32LE(i + 4);
  return Float32Array.from({ length: b.readUInt32LE(i + 4) / 2 }, (_, k) => b.readInt16LE(i + 8 + k * 2) / 32768);
})();
const mesure = (240 / M.bpm) * SR, total = Math.round(mesure * 15), L = new Float64Array(total * 2);
/** Coupe les aigus en douceur (deux filtres du premier ordre). */
const feutre = (x, hz) => {
  const k = 1 - Math.exp((-2 * Math.PI * hz) / SR), y = Float32Array.from(x);
  for (let n = 0; n < 2; n++) for (const c of [0, 1]) { let v = y[y.length - 2 + c]; for (let i = c; i < y.length; i += 2) y[i] = v += k * (y[i] - v); }
  return y;
};
for (const [piste, a, b, db, efface, hz] of M.pistes) {
  const brut = pcm(`${M.titre} ${piste}`), x = hz ? feutre(brut, hz) : brut, i0 = Math.round(a * mesure), i1 = Math.min(total, Math.round(b * mesure)), g = 10 ** (db / 20), len = x.length / 2;
  for (let i = i0; i < i1; i++) {
    const m = i / mesure, creux = efface && !(m >= 7 && m < 8) ? 1 - (M.creux ?? 0.5) * Math.exp(-((m * 4) % 1) * 5) : 1;
    // La boucle reste calée sur le début du morceau ; fondus de 5 ms aux jonctions, sauf à l'attaque.
    const e = Math.min(1, (i1 - i) / 220) * creux * g, j = (i % len) * 2;
    L[i * 2] += x[j] * e; L[i * 2 + 1] += x[j + 1] * e;
  }
}

// Niveau : -15 dB en moyenne sauf mention contraire, crêtes arrondies en douceur sous 0,9, fondu sur la dernière seconde et demie.
const g = 10 ** ((M.niveau ?? -15) / 20) / Math.sqrt(L.reduce((s, v) => s + v * v, 0) / L.length);
const lim = (v) => { const a = Math.abs(v); return a < 0.6 ? v : Math.sign(v) * (0.6 + 0.3 * Math.tanh((a - 0.6) / 0.3)); };
const o = Buffer.alloc(44 + L.length * 2); let pic = 0, ecrete = 0;
L.forEach((v, k) => { const r = (total - (k >> 1)) / SR, y = lim(v * g) * Math.min(1, r / 1.5); pic = Math.max(pic, Math.abs(y)); if (Math.abs(v * g) > 0.6) ecrete++; o.writeInt16LE(Math.round(y * 32767), 44 + k * 2); });
o.write('RIFF', 0); o.writeUInt32LE(36 + L.length * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(2, 22);
o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 4, 28); o.writeUInt16LE(4, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(L.length * 2, 40);
writeFileSync(sortie, o); rmSync(tmp, { recursive: true });
console.log(nom, (total / SR).toFixed(3) + ' s', 'pic', pic.toFixed(2), 'arrondi', (ecrete / L.length * 100).toFixed(1) + ' %', 'k', (120 / M.bpm).toFixed(5));
