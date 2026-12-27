// Vérifie les traductions (npm run check:lang) : aucun texte sans anglais ni espagnol, aucune valeur {0} perdue,
// aucune traduction orpheline, 100 moods et toutes les histoires traduits, aucun texte français laissé hors de tx().
import { buildSync } from 'esbuild';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const load = async (code) => {
  const dir = mkdtempSync(join(tmpdir(), 'moodbox-lang-')), out = join(dir, 'x.mjs');
  try {
    buildSync({ stdin: { contents: code, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', outfile: out, define: { 'import.meta.env.VITE_API_BASE': '""' } });
    return await import(pathToFileURL(out).href);
  } finally { rmSync(dir, { recursive: true }); }
};
globalThis.addEventListener = () => {};
globalThis.document = { documentElement: {}, querySelectorAll: () => [] };
const d = await load(`export { DICO } from './src/data/lang'; export { TRADUITES } from './src/data/histoires.lang'; export { HISTOIRES } from './src/data/histoires';
export { STYLES, GOUTS } from './src/data/styles'; export { ENERGY, ROW_NAMES, SKINS } from './src/core/constants'; export { MX_EVENTS, MX_Q } from './src/moodmix/engine';
export { MX_CATS } from './src/moodmix/ui'; export { ROLES } from './src/data/roles'; export { LOGOS, DISQUES } from './src/core/vinyles'; export { QUESTIONS } from './src/data/quiz'; export { GENRES } from './src/moodmix/genres'; export { MESSAGES } from './src/core/account';`);

const err = [], used = new Set(['1 min de lecture. Touche pour continuer.', ...d.STYLES, ...d.ROLES, ...d.LOGOS.map((l) => l.nom), ...d.DISQUES.map((l) => l.nom), 'Groupe', 'Groupes', 'Sources : Wikipédia et Wikidata', 'Source : Wikidata', ...d.GOUTS.flatMap(([f, l]) => [f, ...l.map((g) => g[0])]), ...d.ENERGY, ...d.ROW_NAMES, ...Object.values(d.SKINS), ...Object.values(d.MESSAGES),
  ...d.MX_EVENTS.flatMap((e) => [e.name, e.desc]), ...d.MX_CATS.map((c) => c[1]), ...d.GENRES.flatMap((f) => [f.nom, ...f.l.map((g) => g.nom)]), ...d.MX_Q.flatMap((q) => [q.q, ...q.opts.map((o) => o[1])])]);
used.delete('');
const files = readdirSync('src', { recursive: true }).map(String).filter((f) => f.endsWith('.ts') && !f.startsWith('data/'));
for (const f of files) {
  readFileSync('src/' + f, 'utf8').split('\n').forEach((line, n) => {
    const code = line.replace(/^\s*(\*|\/\*|\/\/).*/, '').replace(/ \/\/ .*$/, '').replace(/\/\*.*?\*\//g, '');
    for (const m of code.matchAll(/\btx\('([^']+)'/g)) used.add(m[1]);
    const rest = code.replace(/\btx\('[^']+'/g, '').replace(/replace\(\/.*?\/g, /g, '');
    for (const m of rest.matchAll(/'([^']*[àâçéèêëîïôûùœÀÉÈÊ’«][^']*)'/g)) if (/[a-zà-ÿ]{3}/i.test(m[1]) && !used.has(m[1]) && !['Français', 'Español'].includes(m[1])) err.push(f + ':' + (n + 1) + ' hors de tx() : ' + m[1].slice(0, 70));
  });
}
for (const m of readFileSync('index.html', 'utf8').matchAll(/data-tx(?:-label)?="([^"]+)"/g)) used.add(m[1]);

const slots = (s) => (s.match(/\{\d\}/g) || []).sort().join();
const same = (fr, x, where) => { if (!x?.trim()) err.push(where + ' : vide'); else if (slots(fr) !== slots(x)) err.push(where + ' : {n} perdu'); else if (/["<>]/.test(x)) err.push(where + ' : " < > interdits (attributs HTML)'); };
for (const k of used) d.DICO[k] ? d.DICO[k].forEach((x, i) => same(k, x, ['en', 'es'][i] + ' « ' + k + ' »')) : err.push('à traduire : ' + k);
for (const k of Object.keys(d.DICO)) if (!used.has(k)) err.push('inutile : ' + k);

const moods = JSON.parse(readFileSync('src/data/moods.json', 'utf8')), tr = JSON.parse(readFileSync('src/data/moods.lang.json', 'utf8'));
for (const m of moods) for (const l of ['en', 'es']) if (!(tr[m.id]?.[l]?.length >= 3 && tr[m.id][l].every((x) => x.trim()))) err.push('mood ' + m.id + ' (' + l + ')');
for (const id of Object.keys(tr)) if (!moods.some((m) => m.id === id)) err.push('mood inconnu : ' + id);
for (const h of d.HISTOIRES) for (const l of ['en', 'es']) { const x = d.TRADUITES[h.id]?.[l]; if (!x?.title || x.pages.length !== h.pages.length - 1 || x.pages.some((p) => !p[0] || !p[1])) err.push('histoire ' + h.id + ' (' + l + ')'); }
for (const q of d.QUESTIONS) {
  for (const l of ['fr', 'en', 'es']) if (q[l].length !== 5 || q[l].some((x) => !x.trim()) || new Set(q[l].slice(1, 4)).size !== 3) err.push('question ' + q.id + ' (' + l + ')');
  if (/ [?!:»]|« /.test(q.en.join()) || / [?!:»]|« /.test(q.es.join())) err.push('question ' + q.id + ' : ponctuation française en anglais ou en espagnol');
}

console.log(err.join('\n') || used.size + ' textes, ' + moods.length + ' moods, ' + d.HISTOIRES.length + ' histoires et ' + d.QUESTIONS.length + ' questions en anglais et en espagnol. Rien ne manque.');
process.exit(err.length ? 1 : 0);
