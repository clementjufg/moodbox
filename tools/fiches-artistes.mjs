// Faits de Wikidata (licence CC0) → src/data/fiches.json, une fiche par artiste d'anniversaires.ts.
//   node tools/fiches-artistes.mjs <wd.json>
// Volontairement laissés de côté : nom de naissance, famille, santé, opinions. Une date absente n'est pas devinée.
import { readFileSync, writeFileSync } from 'node:fs';

const { R, N } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const noms = [...readFileSync('src/data/anniversaires.ts', 'utf8').matchAll(/\{ nom: (?:'([^']+)'|"([^"]+)")/g)].map((m) => m[1] ?? m[2]);
const trois = (q) => { const l = N[q]?.l; if (!l) return null; const x = l.fr ?? l.mul ?? l.en ?? l.es; return x ? ['fr', 'en', 'es'].map((k) => l[k] ?? l.mul ?? l.en ?? x) : null; };
const PAR_ROLE = [
  ['Rap', /rapper|\bmc\b/i], ['Chant', /singer|vocalist|voice\b/i], ['Guitare', /guitar(?!.*bass)/i], ['Basse', /bass guitar|bassist|double bass/i], ['Batterie', /drummer|drum kit|drum set/i],
  ['Piano', /pianist|^piano$/i], ['Claviers', /keyboard|synthesizer|organ(ist)?\b/i], ['Saxophone', /saxophon/i], ['Trompette', /trumpet/i], ['Violon', /violin/i], ['Percussions', /percussion/i],
  ['DJ', /disc jockey|\bdj\b/i], ['Production', /record producer|music producer/i], ['Composition', /composer/i], ['Écriture', /songwriter|lyricist/i], ['Direction d’orchestre', /conductor/i],
];
/** Associations, distinctions, duos d'auteurs et collectifs d'un soir, que Wikidata range avec les groupes. */
const HORS = /academy|accademia|society|union\b|association|hall of fame|institut|party|order of|SACEM|ADAMI|guild|foundation|council|white house|festival|kappa|alpha phi|europa nostra|stand up to cancer|disney channel|victorious cast|bromley contingent|swing mob|COGASM|rock aid|first ladies|sol en si|lennon.mccartney|jagger.richards|millennial fair|I smell/i;
const principal = Object.fromEntries([...readFileSync('src/data/anniversaires.ts', 'utf8').matchAll(/\{ nom: '([^']+)', groupe: '([^']+)'/g)].map((m) => [m[1], m[2]]));
const ne = Object.fromEntries([...readFileSync('src/data/anniversaires.ts', 'utf8').matchAll(/\{ nom: (?:'([^']+)'|"([^"]+)").*? ne: '(\d{4})/g)].map((m) => [m[1] ?? m[2], +m[3]]));
const out = {}, err = [];
for (const nom of noms) {
  const r = R[nom] ?? R[nom.replace(/’/g, "'")];
  if (!r) { err.push('sans données : ' + nom); continue; }
  if (r.mort) err.push('DÉCÈS indiqué par Wikidata : ' + nom);
  // Les métiers avant les instruments : un DJ qui joue aussi de la guitare reste d'abord un DJ.
  const de = (l) => PAR_ROLE.filter(([, re]) => l.some((q) => re.test(N[q]?.l.en ?? ''))).map(([x]) => x), roles = [...new Set([...de(r.metiers), ...de(r.instr)])].slice(0, 5);
  const ville = r.lieu && trois(r.lieu), p = r.lieu && N[r.lieu].pays?.length === 1 && trois(N[r.lieu].pays[0]);
  const lieu = ville && ville.map((v, k) => (p && p[k] !== v ? v + ', ' + p[k] : v));
  const vus = new Set(), groupes = r.groupes.map((g) => ({ nom: trois(g.q)?.[1], de: +g.de || undefined, a: +g.a || undefined }))
    .filter((g) => g.nom && !/^Q\d/.test(g.nom) && !HORS.test(g.nom) && !vus.has(g.nom) && vus.add(g.nom)).sort((a, b) => (b.nom === principal[nom]) - (a.nom === principal[nom]) || (a.de ?? 9999) - (b.de ?? 9999)).slice(0, 5);
  out[nom] = { ...(lieu && { lieu }), roles, groupes, ...(+r.debut - ne[nom] >= 8 && { depuis: +r.debut }) };
}
writeFileSync('src/data/fiches.json', '{\n' + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n');
const l = Object.values(out), c = (f) => l.filter(f).length;
console.log(l.length + '/' + noms.length + ' fiches ; lieu ' + c((x) => x.lieu) + ', rôles ' + c((x) => x.roles.length) + ', groupes ' + c((x) => x.groupes.length) + ', début ' + c((x) => x.depuis));
console.log(err.join('\n') || 'aucune erreur');
