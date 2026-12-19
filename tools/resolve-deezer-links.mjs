#!/usr/bin/env node
// Résout les liens directs Deezer des titres via l'API publique Deezer (sans clé).
// Garde aussi l'ISRC de chaque morceau (utile pour retrouver le même enregistrement ailleurs).
//
//   npm run links:deezer                  remplit le cache (ne touche pas moods.json)
//   npm run links:deezer -- --limit 50    au plus 50 nouveaux titres
//   npm run links:deezer -- --retry-misses
//   npm run links:deezer -- --apply       écrit `dz` (identifiant Deezer) dans src/data/moods.json depuis le cache
//
// TODO: mutualiser le scoring avec resolve-apple-links.mjs (copié tel quel pendant que
// le passage Apple tourne).

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const MOODS = new URL('../src/data/moods.json', import.meta.url);
const CACHE = new URL('./deezer-links-cache.json', import.meta.url);
const ALIASES = new URL('./artist-aliases.json', import.meta.url);

const DELAY_MS = 220; // Deezer : 50 requêtes / 5 s
const SAVE_EVERY = 50;

const args = process.argv.slice(2);
const opt = (name) => args.includes(name);
const limitIdx = args.indexOf('--limit');
const LIMIT = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity;
const APPLY = opt('--apply');
const RETRY_MISSES = opt('--retry-misses');

const moods = JSON.parse(readFileSync(MOODS, 'utf8'));
const aliases = JSON.parse(readFileSync(ALIASES, 'utf8'));
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};

const keyOf = (t) => (t.artist + ' | ' + t.title).toLowerCase();
const APPLIED = new Set(['ok', 'check', 'perf', 'manual']);

const CLASSICAL_MOODS = new Set(['baroque', 'romantiques', 'opera', 'piano-solo', 'minimalistes', 'musique-chambre']);
const CATALOG = /\b(bwv|rv|hwv|kv?|op|d|s|wwv|hob)\.?\s?\d|\bno\.?\s?\d+\s+in\s+[a-g]\b|\bin\s+[a-g](\s+(flat|sharp))?\s+(major|minor)\b/i;
const classicalKeys = new Set();
for (const m of moods)
  for (const t of m.tracks) if (CLASSICAL_MOODS.has(m.id) || CATALOG.test(t.title)) classicalKeys.add(keyOf(t));

// ---------- Normalisation / scoring (identique à Apple) ----------

const strip = (s) =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/&/g, ' and ');
const clean = (s) => s.replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
const titleCore = (s) =>
  clean(
    strip(s)
      .replace(/\((?:feat|ft|with)\.?[^)]*\)/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\s[-–—]\s.*$/, ' '),
  );
const titleFull = (s) => clean(strip(s));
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
const JUNK = /\b(study|sleep|sleeping|relax|relaxing|relaxation|meditation|spa|yoga|baby|babies|kids|focus music|lounge music|music academy|music group|piano renditions?|piano themes|8 bit|chiptune|music box)\b/;

function score(track, r) {
  const ours = titleCore(track.title);
  const oursFull = titleFull(track.title);
  const theirs = titleCore(r.title || '');
  const theirsFull = titleFull(r.title || '');
  if (!ours || !theirs) return null;

  let t = 0;
  if (ours === theirs || oursFull === theirsFull) t = 3;
  else if (theirs.startsWith(ours + ' ') || ours.startsWith(theirs + ' ')) t = 2;
  else if ((' ' + theirs + ' ').includes(' ' + ours + ' ')) t = 1;

  const ra = clean(strip(r.artist?.name || ''));
  let a = 0;
  for (const f of artistForms(track.artist)) {
    if (ra === f) a = Math.max(a, 3);
    else if ((' ' + ra + ' ').includes(' ' + f + ' ') || (' ' + f + ' ').includes(' ' + ra + ' ')) a = Math.max(a, 2);
  }

  let p = 0;
  const album = r.album?.title || '';
  if (BAD.test(titleFull((r.title || '') + ' ' + album))) p -= 6;
  if (JUNK.test(titleFull((r.artist?.name || '') + ' ' + album))) p -= 3;
  const theirTag = (theirsFull.match(MAYBE_BAD) || [])[0];
  if (theirTag && !(' ' + oursFull + ' ').includes(' ' + theirTag + ' ')) p -= 2;
  if (/\b(greatest|best|top \d+|\d+ (best|greatest|most)|essential|anthology|ultimate|wedding|now that|hits|compilation|famous)\b/.test(titleFull(album))) p -= 1;

  return { t, a, total: t * 2 + a + p, p };
}

function pick(track, results) {
  let best = null;
  for (const r of results) {
    if (r.type !== 'track' || !r.link || r.readable === false) continue;
    const s = score(track, r);
    if (!s || s.t < 2 || s.p <= -6) continue;
    // À égalité, le plus écouté (Deezer ne donne pas la date de sortie dans la recherche).
    if (!best || s.total > best.s.total || (s.total === best.s.total && (r.rank || 0) > (best.r.rank || 0)))
      best = { r, s };
  }
  if (!best) return null;
  const { a, p } = best.s;
  const status = a >= 2 ? (p > -2 ? 'ok' : 'check') : classicalKeys.has(keyOf(track)) && p > -2 ? 'perf' : 'doubt';
  return { u: best.r.link, s: status, a: best.r.artist?.name, t: best.r.title, c: best.r.album?.title, i: best.r.isrc };
}

// ---------- Réseau ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;

async function search(q, limit) {
  const url = 'https://api.deezer.com/search?' + new URLSearchParams({ q, limit: String(limit) });
  for (let attempt = 0; attempt < 6; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    try {
      const res = await fetch(url);
      if (res.status === 429 || res.status >= 500) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (data.error) {
        // code 4 = quota dépassé
        const backoff = 10_000 * (attempt + 1);
        console.warn(`  Deezer : ${data.error.message}, pause ${backoff / 1000} s`);
        await sleep(backoff);
        continue;
      }
      return data.data || [];
    } catch (e) {
      console.warn('  erreur réseau :', e.message, '- nouvel essai dans 15 s');
      await sleep(15_000);
    }
  }
  throw new Error('Deezer ne répond plus, on s’arrête (relancer reprendra au même endroit).');
}

const termOf = (s) => s.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/["]/g, ' ').replace(/\s+/g, ' ').trim();
const rank = (h) => (h && !h.miss ? { manual: 5, ok: 4, perf: 3, check: 2, doubt: 1 }[h.s] : 0);

async function resolve(track) {
  const A = termOf(track.artist), T = termOf(track.title);
  let best = pick(track, await search(`artist:"${A}" track:"${T}"`, 15));
  if (rank(best) >= 3) return best;
  const h2 = pick(track, await search(`${A} ${T}`, 25));
  if (rank(h2) > rank(best)) best = h2;
  if (rank(best) >= 3) return best;
  const h3 = pick(track, await search(T, 50));
  if (rank(h3) > rank(best)) best = h3;
  return best || { miss: true };
}

// ---------- Écriture ----------

const sortKeys = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
const saveCache = () => writeFileSync(CACHE, JSON.stringify(sortKeys(cache), null, 1) + '\n');

function applyToMoods() {
  let filled = 0, total = 0;
  for (const m of moods)
    for (const t of m.tracks) {
      total++;
      const c = cache[keyOf(t)];
      if (c && c.u && APPLIED.has(c.s)) (t.dz = c.u.split('/track/')[1]), filled++;
      else delete t.dz;
    }
  writeFileSync(MOODS, JSON.stringify(moods, null, 1) + '\n');
  return { filled, total };
}

// ---------- Main ----------

if (APPLY) {
  const { filled, total } = applyToMoods();
  console.log(`Deezer appliqué : ${filled}/${total} titres ont un lien direct.`);
  process.exit(0);
}

const unique = new Map();
for (const m of moods) for (const t of m.tracks) if (!unique.has(keyOf(t))) unique.set(keyOf(t), t);
const todo = [...unique].filter(([k]) => !cache[k] || (RETRY_MISSES && cache[k].miss)).slice(0, LIMIT);

let stopping = false;
process.on('SIGINT', () => {
  if (stopping) process.exit(130);
  stopping = true;
  console.log('\nArrêt demandé : sauvegarde…');
});

console.log(`${unique.size} titres uniques, ${Object.keys(cache).length} en cache, ${todo.length} à chercher.`);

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
  tally[cache[k].miss ? 'miss' : cache[k].s]++;
  if (++n % SAVE_EVERY === 0) {
    saveCache();
    console.log(`${n}/${todo.length}  sûrs ${tally.ok} · classique ${tally.perf} · à vérifier ${tally.check} · reprises ${tally.doubt} · introuvables ${tally.miss}`);
  }
}
saveCache();
console.log(`Terminé : ${n} recherches. Cache : tools/deezer-links-cache.json (appliquer avec --apply).`);
