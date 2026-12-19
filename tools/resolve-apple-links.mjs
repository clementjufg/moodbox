#!/usr/bin/env node
// Résout les liens directs Apple Music des titres via l'API publique iTunes Search,
// puis remplit `am` (identifiant du morceau) dans src/data/moods.json. Titre introuvable : pas de `am`
// et l'app retombe sur la recherche Apple Music.
//
//   npm run links                  résout ce qui manque (reprend là où il s'est arrêté)
//   npm run links -- --limit 50    au plus 50 nouvelles recherches
//   npm run links -- --retry-misses  retente les titres introuvables
//   npm run links -- --mood baroque  un seul mood (pour tester)
//   npm run links -- --apply       applique le cache sans rien interroger
//
// Le cache (tools/apple-links-cache.json) est commité : le passage complet ne se fait
// qu'une fois, ensuite seuls les nouveaux titres sont cherchés. Pour corriger un
// mauvais lien à la main, éditer l'entrée du cache ("s": "manual"), puis --apply.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const MOODS = new URL('../src/data/moods.json', import.meta.url);
const CACHE = new URL('./apple-links-cache.json', import.meta.url);
const REPORT = new URL('./apple-links-report.md', import.meta.url);
const ALIASES = new URL('./artist-aliases.json', import.meta.url);

const COUNTRY = 'fr';
const DELAY_MS = 3100; // Apple tolère ~20 requêtes/min
const SAVE_EVERY = 20;

const args = process.argv.slice(2);
const opt = (name) => args.includes(name);
const limitIdx = args.indexOf('--limit');
const LIMIT = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity;
const APPLY_ONLY = opt('--apply');
const RETRY_MISSES = opt('--retry-misses');
const moodIdx = args.indexOf('--mood');
const ONLY_MOOD = moodIdx >= 0 ? args[moodIdx + 1] : null;

const moods = JSON.parse(readFileSync(MOODS, 'utf8'));
const aliases = JSON.parse(readFileSync(ALIASES, 'utf8'));
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};

const keyOf = (t) => (t.artist + ' | ' + t.title).toLowerCase();

// Statuts du cache : ok (sûr), check (bon artiste, version incertaine : live, remix…),
// perf (œuvre classique : une interprétation choisie), manual (corrigé à la main)
// → lien appliqué. doubt (artiste différent : reprise probable) et miss → recherche.
const APPLIED = new Set(['ok', 'check', 'perf', 'manual']);

// Moods classiques : l'API renvoie l'interprète, jamais le compositeur.
const CLASSICAL_MOODS = new Set(['baroque', 'romantiques', 'opera', 'piano-solo', 'minimalistes', 'musique-chambre']);
const CATALOG = /\b(bwv|rv|hwv|kv?|op|d|s|wwv|hob)\.?\s?\d|\bno\.?\s?\d+\s+in\s+[a-g]\b|\bin\s+[a-g](\s+(flat|sharp))?\s+(major|minor)\b/i;
const classicalKeys = new Set();
for (const m of moods)
  for (const t of m.tracks) if (CLASSICAL_MOODS.has(m.id) || CATALOG.test(t.title)) classicalKeys.add(keyOf(t));

// ---------- Normalisation ----------

const strip = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/&/g, ' and ');

const clean = (s) => s.replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');

/** Titre sans parenthèses, crochets, ni suffixe « - Remastered 2011 » / « - Live ». */
const titleCore = (s) =>
  clean(
    strip(s)
      .replace(/\((?:feat|ft|with)\.?[^)]*\)/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\s[-–—]\s.*$/, ' '),
  );

const titleFull = (s) => clean(strip(s));

/** Artistes « candidats » : nom complet, alias, et chaque membre d'un duo. */
const artistForms = (a) => {
  const base = strip(a);
  const forms = new Set([clean(base)]);
  const al = aliases[a.toLowerCase()];
  if (al) forms.add(clean(strip(al)));
  for (const part of base.split(/\s(?:and|x|with|feat\.?|ft\.?|vs\.?)\s|,|\//)) {
    const p = clean(part);
    if (p.length > 2) forms.add(p);
  }
  for (const f of [...forms]) if (f.startsWith('the ')) forms.add(f.slice(4));
  return [...forms].filter(Boolean);
};

const BAD = /\b(karaoke|tribute|lullaby|lullabies|made famous|in the style of|8 bit|cover version|instrumental version|backing track|re recorded|sped up|slowed)\b/;
const MAYBE_BAD = /\b(live|remix|mix|acoustic|demo|instrumental|edit|version|session|cover|rendition|arr|arranged|arrangement)\b/;
// Labels de « musique fonctionnelle » qui republient des classiques en masse.
const JUNK = /\b(study|sleep|sleeping|relax|relaxing|relaxation|meditation|spa|yoga|baby|babies|kids|focus music|lounge music|music academy|music group|piano renditions?|piano themes|8 bit|chiptune|music box)\b/;

function score(track, r) {
  const ours = titleCore(track.title);
  const oursFull = titleFull(track.title);
  const theirs = titleCore(r.trackName || '');
  const theirsFull = titleFull(r.trackName || '');
  if (!ours || !theirs) return null;

  let t = 0;
  if (ours === theirs || oursFull === theirsFull) t = 3;
  else if (theirs.startsWith(ours + ' ') || ours.startsWith(theirs + ' ')) t = 2;
  else if ((' ' + theirs + ' ').includes(' ' + ours + ' ')) t = 1;

  const ra = clean(strip(r.artistName || ''));
  const forms = artistForms(track.artist);
  let a = 0;
  for (const f of forms) {
    if (ra === f) a = Math.max(a, 3);
    else if ((' ' + ra + ' ').includes(' ' + f + ' ') || (' ' + f + ' ').includes(' ' + ra + ' ')) a = Math.max(a, 2);
  }

  let p = 0;
  const ctx = titleFull((r.trackName || '') + ' ' + (r.collectionName || ''));
  if (BAD.test(ctx)) p -= 6;
  if (JUNK.test(titleFull((r.artistName || '') + ' ' + (r.collectionName || '')))) p -= 3;
  const tagIn = (s) => (s.match(MAYBE_BAD) || [])[0];
  const theirTag = tagIn(theirsFull);
  if (theirTag && !(' ' + oursFull + ' ').includes(' ' + theirTag + ' ')) p -= 2;
  if (r.collectionArtistName && /various|artistes multiples/i.test(r.collectionArtistName)) p -= 1;
  if (/\b(greatest|best|top \d+|\d+ (best|greatest|most)|essential|anthology|ultimate|wedding|now that|hits|compilation|famous)\b/.test(titleFull(r.collectionName || ''))) p -= 1;

  return { t, a, total: t * 2 + a + p, p };
}

function pick(track, results) {
  let best = null;
  for (const r of results) {
    if (r.wrapperType !== 'track' || r.kind !== 'song' || !r.trackViewUrl) continue;
    const s = score(track, r);
    if (!s || s.t < 2 || s.p <= -6) continue;
    const better =
      !best ||
      s.total > best.s.total ||
      (s.total === best.s.total && (r.releaseDate || '9') < (best.r.releaseDate || '9'));
    if (better) best = { r, s };
  }
  if (!best) return null;
  const { a, p } = best.s;
  const status =
    a >= 2 ? (p > -2 ? 'ok' : 'check') : classicalKeys.has(keyOf(track)) && p > -2 ? 'perf' : 'doubt';
  return {
    u: best.r.trackViewUrl.replace(/[?&]uo=\d+/, '').replace(/\?$/, ''),
    s: status,
    a: best.r.artistName,
    t: best.r.trackName,
    c: best.r.collectionName,
  };
}

// ---------- Réseau ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;

async function search(term, limit) {
  const url =
    'https://itunes.apple.com/search?' +
    new URLSearchParams({ term, country: COUNTRY, media: 'music', entity: 'song', limit: String(limit) });
  for (let attempt = 0; attempt < 6; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'moodbox-link-resolver' } });
      if (res.status === 403 || res.status === 429 || res.status >= 500) {
        const backoff = 60_000 * (attempt + 1);
        console.warn(`  ${res.status} d'Apple, pause ${backoff / 1000} s`);
        await sleep(backoff);
        continue;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = JSON.parse(await res.text());
      return data.results || [];
    } catch (e) {
      console.warn('  erreur réseau :', e.message, '- nouvel essai dans 30 s');
      await sleep(30_000);
    }
  }
  throw new Error('Apple ne répond plus, on s’arrête (relancer reprendra au même endroit).');
}

const termOf = (s) => s.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

async function resolve(track) {
  const first = await search(termOf(track.artist) + ' ' + termOf(track.title), 15);
  const hit = pick(track, first);
  if (hit && (hit.s === 'ok' || hit.s === 'perf')) return hit;
  // Deuxième essai : le titre seul, plus large (utile quand l'artiste est écrit autrement).
  const second = await search(termOf(track.title), 50);
  const hit2 = pick(track, second);
  const rank = (h) => (h ? { ok: 4, perf: 3, check: 2, doubt: 1 }[h.s] : 0);
  const best = rank(hit2) > rank(hit) ? hit2 : hit;
  return best || { miss: true };
}

// ---------- Écriture ----------

const sortKeys = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));

function save() {
  writeFileSync(CACHE, JSON.stringify(sortKeys(cache), null, 1) + '\n');
  let filled = 0;
  for (const m of moods)
    for (const t of m.tracks) {
      const c = cache[keyOf(t)];
      // Seul l'identifiant du morceau est stocké : le site reconstruit music.apple.com/fr/song/<id>.
      delete t.url;
      const id = c && c.u && APPLIED.has(c.s) ? (c.u.match(/[?&]i=(\d+)/) || [])[1] : '';
      if (id) (t.am = id), filled++;
      else delete t.am;
    }
  writeFileSync(MOODS, JSON.stringify(moods, null, 1) + '\n');
  writeReport();
  return filled;
}

function writeReport() {
  const seen = new Map();
  for (const m of moods)
    for (const t of m.tracks) {
      const k = keyOf(t);
      if (!seen.has(k)) seen.set(k, { t, moods: [] });
      seen.get(k).moods.push(m.name);
    }
  const by = { ok: [], check: [], perf: [], manual: [], doubt: [], miss: [], todo: [] };
  for (const [k, { t, moods: ms }] of seen) {
    const c = cache[k];
    by[!c ? 'todo' : c.miss ? 'miss' : c.s].push({ t, c, ms });
  }
  const md = (s) => String(s).replace(/\|/g, '\\|');
  const table = (rows) => {
    let o = '| Demandé | Trouvé | Album | Lien |\n|---|---|---|---|\n';
    for (const { t, c } of rows)
      o += `| ${md(t.artist)} – ${md(t.title)} | ${md(c.a)} – ${md(c.t)} | ${md(c.c)} | [ouvrir](${c.u}) |\n`;
    return o;
  };
  let out = '# Liens Apple Music : rapport\n\n';
  out += `Généré par \`npm run links\` (store ${COUNTRY.toUpperCase()}). ${seen.size} titres uniques.\n\n`;
  out += '| Statut | Titres | Au clic |\n|---|---|---|\n';
  out += `| Sûr | ${by.ok.length} | morceau |\n`;
  out += `| Corrigé à la main | ${by.manual.length} | morceau |\n`;
  out += `| Classique, interprétation choisie | ${by.perf.length} | morceau |\n`;
  out += `| Version à vérifier (live, remix…) | ${by.check.length} | morceau |\n`;
  out += `| Reprise probable | ${by.doubt.length} | recherche |\n`;
  out += `| Introuvable | ${by.miss.length} | recherche |\n`;
  out += `| Pas encore cherché | ${by.todo.length} | recherche |\n\n`;
  out += 'Pour valider ou corriger un lien : dans `tools/apple-links-cache.json`, mettre `"s": "manual"` (et `"u"` si besoin) sur l’entrée, puis `npm run links -- --apply`.\n\n';
  out += '## Version à vérifier\n\nBon artiste, mais le titre trouvé porte une mention (live, remix, version…). Le lien est utilisé.\n\n' + table(by.check);
  out += '\n## Reprise probable\n\nTitre trouvé, mais par un autre artiste : on garde la recherche. Passer en `manual` si c’est bon.\n\n' + table(by.doubt);
  out += '\n## Introuvables\n\nAbsents du store ou écrits trop différemment : la recherche est utilisée.\n\n';
  for (const { t, ms } of by.miss) out += `- ${md(t.artist)} – ${md(t.title)} _(${ms.join(', ')})_\n`;
  writeFileSync(REPORT, out);
}

// ---------- Main ----------

const unique = new Map();
for (const m of moods)
  if (!ONLY_MOOD || m.id === ONLY_MOOD)
    for (const t of m.tracks) if (!unique.has(keyOf(t))) unique.set(keyOf(t), t);

const todo = APPLY_ONLY
  ? []
  : [...unique].filter(([k]) => !cache[k] || (RETRY_MISSES && cache[k].miss)).slice(0, LIMIT);

let stopping = false;
process.on('SIGINT', () => {
  if (stopping) process.exit(130);
  stopping = true;
  console.log('\nArrêt demandé : sauvegarde…');
});

console.log(`${unique.size} titres uniques, ${Object.keys(cache).length} en cache, ${todo.length} à chercher.`);
if (todo.length) console.log(`Durée estimée : ~${Math.ceil((todo.length * DELAY_MS * 1.3) / 60000)} min.`);

let n = 0;
const tally = { ok: 0, check: 0, perf: 0, doubt: 0, miss: 0 };
for (const [k, t] of todo) {
  if (stopping) break;
  try {
    cache[k] = await resolve(t);
  } catch (e) {
    console.error(e.message);
    break;
  }
  const s = cache[k].miss ? 'miss' : cache[k].s;
  tally[s]++;
  n++;
  if (n % SAVE_EVERY === 0) {
    save();
    console.log(`${n}/${todo.length}  sûrs ${tally.ok} · classique ${tally.perf} · à vérifier ${tally.check} · reprises ${tally.doubt} · introuvables ${tally.miss}`);
  }
}

const filled = save();
let total = 0;
for (const m of moods) total += m.tracks.length;
console.log(`Terminé : ${n} recherches. ${filled}/${total} titres ont un lien direct. Rapport : tools/apple-links-report.md`);
