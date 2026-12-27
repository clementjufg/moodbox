// Musiques des reels, montées avec les boucles GarageBand installées sur le Mac (musiciens réels, un même morceau par famille).
// La licence permet une vidéo commerciale, pas la redistribution des boucles seules : ne jamais les mettre dans le dépôt.
// usage : node tools/social/musique.mjs doux|univers|situation|vendredi|devine|histoire sortie.wav   (doux : premier reel ; house et club : essais écartés)
// NIVEAUX=1 affiche le niveau de chaque piste.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [, , nom, sortie] = process.argv, SR = 44100;
// [piste, mesure de début, mesure de fin, gain en dB, 1 si la piste s'efface à chaque coup de grosse caisse, coupure des aigus en Hz, ou [début, fin] pour un filtre qui s'ouvre]
// equilibre : les gains deviennent des niveaux absolus, repris du mélange `doux` validé. Une mesure = 2 s de scène dans reels.ts.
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
  // Le compte à rebours en tension, la fête à 2 ; respiration sur la pluie et sur le dossier.
  situation: { dossier: '22 Skyline Heat', titre: 'Pressure Drop', bpm: 125, niveau: -17, creux: 0.3, equilibre: 1, mesures: 11.5, pauses: [[0, 2], [4, 5], [6.5, 7.5]], pistes: [
    ['Piano Chords 01', 0, 2, -21, 1, [500, 4000]], ['Hi-Hat 01', 0, 2, -35, 0, 9000], ['Sub Bass 01', 1, 2, -26, 1],
    ['Piano Chords 01', 2, 11.5, -20, 1, 5000], ['Synth Plucks 01', 4, 11.5, -25, 1, 3000],
    ...[[2, 4], [5, 6.5], [7.5, 11.5]].flatMap(([a, b]) => [['Kick', a, b, -21, 0, 5000], ['Clap', a, b, -31, 0, 6000], ['Hi-Hat 01', a, b, -33.5, 0, 9000], ['Sub Bass 01', a, b, -21, 1]]),
    ['Synth Chords 01', 7.5, 11.5, -26, 1, 4000]] },
  // La journée monte : 9 h à 1,5, 15 h à 3, 19 h à 4,5, 23 h à 6, 4 h à 7,5 ; retour au calme à 9.
  vendredi: { dossier: 'Backlight Bounce', titre: 'Up All Night', bpm: 124, niveau: -17, creux: 0.3, equilibre: 1, mesures: 12, pauses: [[0, 3], [9, 12]], pistes: [
    ['Synth Pluck', 0, 7.5, -21, 1, [900, 4500]], ['Snaps', 1.5, 6, -33, 0, 7000], ['Kick 02', 3, 6, -22, 0, 4000], ['Synth Bass 01', 4.5, 9, -21, 1, 700], ['Percussion', 4.5, 9, -33, 0, 8000],
    ['Kick 02', 6, 9, -21, 0, 5000], ['Claps', 6, 9, -31, 0, 6000], ['Pumping Bells', 6, 12, -21, 1, 4500], ['Synth Pluck', 9, 12, -21, 1, 3500], ['Snaps', 9, 12, -34, 0, 7000]] },
  // French touch : la boucle s'ouvre d'indice en indice, tout s'arrête à 6, la réponse tombe à 7.
  devine: { dossier: '21 Prismatica', titre: 'Prismatica', bpm: 119, niveau: -17, creux: 0.35, equilibre: 1, mesures: 10.5, pauses: [[6, 7]], pistes: [
    ['Synth Chords 01', 0, 7, -20, 1, [350, 3500]], ['Beat 07', 0, 6, -21, 0, [150, 2500]], ['Synth Bass 05', 3, 6, -22, 1, 600], ['Synth Pluck 01', 4.5, 7, -25, 1, 2500],
    ['Beat 07', 7, 10.5, -20, 0, 5500], ['Synth Bass 05', 7, 10.5, -20.5, 1, 800], ['Synth Chords 01', 7, 10.5, -20, 1, 5000], ['Synth Pluck 01', 7, 10.5, -25, 1, 3000], ['Synth Arpeggio 01', 7, 10.5, -30, 1, 4000]] },
  // La basse ronde en 1981 (2), le filtre qu'on ouvre à Chicago (4,5), la piste à 7.
  histoire: { dossier: 'Backlight Bounce', titre: 'Hypnotic Halo', bpm: 126, niveau: -17, creux: 0.3, equilibre: 1, mesures: 15, pauses: [[0, 2], [12, 13.5]], pistes: [
    ['Synth Pluck 01', 0, 2, -21, 1, 3000], ['Hi-Hat 01', 0, 7, -36, 0, 8000], ['Kick', 2, 7, -22, 0, 4000], ['Synth Bass 04', 2, 4.5, -20, 1, 600], ['Synth Bass 01', 4.5, 7, -20, 1, [250, 3000]],
    ['Kick', 7, 12, -21, 0, 5000], ['Claps', 7, 12, -31, 0, 6000], ['Topper', 7, 12, -33, 0, 8000], ['Synth Bass 01', 7, 12, -21, 1, 1800], ['Synth Pluck 01', 7, 15, -23, 1, 4000],
    ['Synth Lead', 10, 12, -27, 1, 2500], ['Synth Bass 04', 12, 15, -22, 1, 600], ['Kick', 13.5, 15, -22, 0, 4000], ['Hi-Hat 01', 12, 15, -35, 0, 8000]] },
  // Un univers toutes les 0,75 mesure ; respiration sur « Et toi, c'est lequel ? » à 8.
  univers: { dossier: '06 Deep House', titre: 'Underground States', bpm: 124, niveau: -17, creux: 0.3, equilibre: 1, mesures: 11, pauses: [[8, 9.5]], pistes: [
    ['Chord Layers 01', 0, 11, -20, 1, 4000], ['Beat', 0, 1.25, -23, 0, 600], ['Beat', 1.25, 8, -20, 0, 5000], ['Synth Bass 01', 1.25, 8, -21, 1, 700], ['Topper', 4, 8, -33, 0, 8000], ['Synth Bells', 4, 11, -25, 1, 3000],
    ['Beat', 9.5, 11, -21, 0, 5000], ['Synth Bass 01', 9.5, 11, -21, 1, 700]] },
};
const M = MORCEAUX[nom], SRC = '/Library/Audio/Apple Loops/Apple/' + M.dossier;
const tmp = mkdtempSync(join(tmpdir(), 'mbx-')), cache = {};
const pcm = (f) => cache[f] ??= (() => {
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@' + SR, '-c', '2', join(SRC, f + '.caf'), join(tmp, 'x.wav')]);
  const b = readFileSync(join(tmp, 'x.wav')); let i = 12;
  while (b.toString('latin1', i, i + 4) !== 'data') i += 8 + b.readUInt32LE(i + 4);
  return Float32Array.from({ length: b.readUInt32LE(i + 4) / 2 }, (_, k) => b.readInt16LE(i + 8 + k * 2) / 32768);
})();
const mesure = (240 / M.bpm) * SR, total = Math.round(mesure * (M.mesures ?? 15)), pauses = M.pauses ?? [[7, 8]], L = new Float64Array(total * 2);
/** Coupe les aigus en douceur (deux filtres du premier ordre) ; hz peut glisser du début à la fin. */
const feutre = (x, hz) => {
  const [h0, h1] = [hz].flat(), y = Float32Array.from(x), pas = (i) => 1 - Math.exp((-2 * Math.PI * h0 * ((h1 ?? h0) / h0) ** (i / y.length)) / SR);
  let k = pas(0);
  for (let n = 0; n < 2; n++) for (const c of [0, 1]) { let v = y[y.length - 2 + c]; for (let i = c; i < y.length; i += 2) { if (h1 && (i & 511) < 2) k = pas(i); y[i] = v += k * (y[i] - v); } }
  return y;
};
for (const [piste, a, b, db, efface, hz] of M.pistes) {
  const i0 = Math.round(a * mesure), i1 = Math.min(total, Math.round(b * mesure)), source = pcm(`${M.titre} ${piste}`);
  // Filtre glissant : la boucle est d'abord déroulée sur toute sa durée.
  const deroule = Array.isArray(hz), brut = deroule ? Float32Array.from({ length: (i1 - i0) * 2 }, (_, n) => source[(i0 * 2 + n) % source.length]) : source;
  const x = hz ? feutre(brut, hz) : brut, rms = 10 * Math.log10(x.reduce((s, v) => s + v * v, 0) / x.length);
  if (process.env.NIVEAUX) console.log(piste.padEnd(18), a, b, (M.equilibre ? db : rms + db).toFixed(1));
  const g = 10 ** ((M.equilibre ? db - rms : db) / 20), len = x.length / 2;
  for (let i = i0; i < i1; i++) {
    const m = i / mesure, creux = efface && !pauses.some(([p, q]) => m >= p && m < q) ? 1 - (M.creux ?? 0.5) * Math.exp(-((m * 4) % 1) * 5) : 1;
    // La boucle reste calée sur le début du morceau ; fondus de 5 ms aux jonctions, sauf à l'attaque.
    const e = Math.min(1, (i1 - i) / 220) * creux * g, j = ((deroule ? i - i0 : i) % len) * 2;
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
