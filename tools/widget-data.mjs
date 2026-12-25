// Moods du widget iPhone, tirés de src/data/moods.json : ios/App/MoodWidget/moods.json.
// Noms anglais et espagnols : src/data/moods.lang.json, choisis selon la langue de l'iPhone.
// « on » : jours réservés d'un mood de saison (MM-JJ). Ces moods ne sortent jamais un autre jour.
import { readFileSync, writeFileSync } from 'node:fs';

const DAYS = {
  noel: ['12-20', '12-21', '12-22', '12-23', '12-24', '12-25'],
  'nouvel-an': ['12-30', '12-31', '01-01'],
  halloween: ['10-29', '10-30', '10-31'],
  'saint-valentin': ['02-14'],
  'fete-musique': ['06-21'],
  carnaval: ['02-17'],
  printemps: ['03-20'],
  'tubes-ete': ['07-01', '08-01'],
  rentree: ['09-01'],
  automne: ['09-23'],
};
const DEFAULT_WAVES = ['sine', 'sine', 'tri', 'square', 'saw', 'clip'];

const src = readFileSync('src/core/constants.ts', 'utf8');
const rows = [...src.match(/ROW_NAMES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const pals = [...src.match(/PALS: [^=]*= \[([\s\S]*?)\n\];/)[1].matchAll(/\['(#\w{6})', '(#\w{6})'\]/g)].map((m) => [m[1], m[2]]);
const lang = JSON.parse(readFileSync('src/data/moods.lang.json', 'utf8'));
const moods = JSON.parse(readFileSync('src/data/moods.json', 'utf8'));
if (rows.length !== 10 || pals.length < 15) throw new Error('constants.ts a changé de forme');
for (const id of Object.keys(DAYS)) if (!moods.some((m) => m.id === id)) throw new Error('mood inconnu : ' + id);

const out = moods.map((m, i) => ({
  id: m.id, name: m.name, desc: m.desc, row: rows[Math.floor(i / 10)], energy: m.energy, bpm: m.bpm,
  wave: m.wave || DEFAULT_WAVES[m.energy], bg: pals[m.pal % pals.length][0], ink: pals[m.pal % pals.length][1], on: DAYS[m.id] || [],
  en: lang[m.id].en.slice(0, 2), es: lang[m.id].es.slice(0, 2),
}));
// Les moods de saison sans date (nouvel ajout) seraient tirés n'importe quand : on le refuse.
out.slice(70, 80).forEach((m) => { if (!m.on.length) throw new Error('date manquante : ' + m.id); });
writeFileSync('ios/App/MoodWidget/moods.json', JSON.stringify(out) + '\n');
console.log(out.length + ' moods écrits pour le widget');
