// Musique du premier reel, montée avec les boucles GarageBand installées sur le Mac (musiciens réels, un même morceau par famille).
// La licence permet une vidéo commerciale, pas la redistribution des boucles seules : ne jamais les mettre dans le dépôt.
// usage : node tools/social/musique.mjs "Disco Dreams" sortie.wav      (15 mesures ; une boucle = 4 mesures)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SRC = '/Library/Audio/Apple Loops/Apple/Cory Wong', [, , nom, sortie] = process.argv, SR = 44100;
const dispo = new Set(readdirSync(SRC).map((f) => f.replace('.caf', '')));
const tmp = mkdtempSync(join(tmpdir(), 'mbx-')), cache = {};
const pcm = (f) => cache[f] ??= (() => {
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@' + SR, '-c', '2', join(SRC, f + '.caf'), join(tmp, 'x.wav')]);
  const b = readFileSync(join(tmp, 'x.wav')); let i = 12;
  while (b.toString('latin1', i, i + 4) !== 'data') i += 8 + b.readUInt32LE(i + 4);
  return Float32Array.from({ length: b.readUInt32LE(i + 4) / 2 }, (_, k) => b.readInt16LE(i + 8 + k * 2) / 32768);
})();
const N = pcm(nom + ' Verse Drums').length / 2, mesure = N / 4, total = Math.round(mesure * 15);
const L = new Float64Array(total * 2);
/** Pose une piste de la mesure `a` à la mesure `b` ; la boucle reste calée sur le début du morceau. */
const pose = (piste, a, b, g = 1) => {
  const f = `${nom} ${piste}`;
  if (!dispo.has(f)) { console.log('absent :', f); return; }
  const x = pcm(f), i0 = Math.round(a * mesure), i1 = Math.min(total, Math.round(b * mesure)), fondu = 220;
  for (let i = i0; i < i1; i++) {
    const e = Math.min(1, (i - i0 + 1) / (i0 ? fondu : 1), (i1 - i) / fondu) * g, j = (i % (x.length / 2)) * 2;
    L[i * 2] += x[j] * e; L[i * 2 + 1] += x[j + 1] * e;
  }
};
// Couplet : 0 à 7. Respiration sans batterie ni basse : 7 à 8. Refrain au moment où le doigt touche « Playlist » : 8 à 15.
for (const p of ['Drums', 'Bass']) pose('Verse ' + p, 0, 7);
pose('Verse Rhythm Guitar', 0, 8); pose('Verse Percussion', 0, 7); pose('Shaker', 3, 7);
pose('Verse Electric Piano', 3, 8); pose('Verse Bubble Guitar', 3, 7); pose('Verse Horns', 5, 7);
for (const p of ['Drums', 'Bass', 'Rhythm Guitar', 'Electric Piano', 'Percussion', 'Tambourine', 'Bubble Guitar', 'Horns']) pose('Chorus ' + p, 8, 15);
pose('Chorus Synth', 8, 15, 0.7); pose('Chorus Pad', 8, 15, 0.7); pose('Chorus Guitar Fill 01', 12, 15, 0.8);

// Niveau : -15 dB en moyenne, crêtes arrondies en douceur sous 0,9, fondu sur la dernière seconde et demie.
const g = 10 ** (-15 / 20) / Math.sqrt(L.reduce((s, v) => s + v * v, 0) / L.length);
const lim = (v) => { const a = Math.abs(v); return a < 0.6 ? v : Math.sign(v) * (0.6 + 0.3 * Math.tanh((a - 0.6) / 0.3)); };
const o = Buffer.alloc(44 + L.length * 2); let pic = 0, ecrete = 0;
L.forEach((v, k) => { const r = (total - (k >> 1)) / SR, y = lim(v * g) * Math.min(1, r / 1.5); pic = Math.max(pic, Math.abs(y)); if (Math.abs(v * g) > 0.6) ecrete++; o.writeInt16LE(Math.round(y * 32767), 44 + k * 2); });
o.write('RIFF', 0); o.writeUInt32LE(36 + L.length * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(2, 22);
o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 4, 28); o.writeUInt16LE(4, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(L.length * 2, 40);
writeFileSync(sortie, o); rmSync(tmp, { recursive: true });
console.log(nom, (total / SR).toFixed(3) + ' s', 'pic', pic.toFixed(2), 'arrondi', (ecrete / L.length * 100).toFixed(1) + ' %', 'k', (N / SR / 8).toFixed(5));
