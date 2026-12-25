// Écrit site/moods.js : énergie, tempo, nom et description des 100 moods en trois langues, pour la page vitrine.
import { readFileSync, writeFileSync } from 'node:fs';
const lis = (f) => JSON.parse(readFileSync(new URL('../src/data/' + f, import.meta.url), 'utf8'));
const L = lis('moods.lang.json');
const M = lis('moods.json').map((m) => {
  const { en, es } = L[m.id];
  return [m.energy, m.bpm, m.name, m.desc, en[0], en[1], es[0], es[1]];
});
writeFileSync(new URL('../site/moods.js', import.meta.url), '// Généré par tools/site-moods.mjs, ne pas modifier.\nwindow.MOODS=' + JSON.stringify(M) + ';\n');
console.log(M.length + ' moods');
