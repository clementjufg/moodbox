#!/usr/bin/env node
// Résout les liens directs Spotify des titres via la Web API (Client Credentials).
// Priorité à l'ISRC trouvé par Deezer (même enregistrement), sinon recherche texte.
// Les identifiants viennent de .env (ignoré par git) et ne servent qu'ici, jamais dans le site.
//
//   npm run links:spotify                 remplit le cache (ne touche pas moods.json)
//   npm run links:spotify -- --limit 50
//   npm run links:spotify -- --moods funk,french-touch   ces playlists seulement, l'une après l'autre
//   npm run links:spotify -- --etat       avancement par playlist, sans appel réseau
//   npm run links:spotify -- --retry-misses
//   npm run links:spotify -- --apply      écrit `sp` (identifiant Spotify) dans src/data/moods.json depuis le cache

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { keyOf, APPLIED, rank, classicalKeysOf, pick, termOf, sortKeys } from './link-match.mjs';

const MOODS = new URL('../src/data/moods.json', import.meta.url);
const CACHE = new URL('./spotify-links-cache.json', import.meta.url);
const DEEZER = new URL('./deezer-links-cache.json', import.meta.url);

const MARKET = 'FR';
const DELAY_MS = 250;
const SAVE_EVERY = 50;

const args = process.argv.slice(2);
const limitIdx = args.indexOf('--limit');
const LIMIT = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity;
const APPLY = args.includes('--apply');
const RETRY_MISSES = args.includes('--retry-misses');
const moodsIdx = args.indexOf('--moods');
const ONLY = moodsIdx >= 0 ? args[moodsIdx + 1].split(',') : null;

const moods = JSON.parse(readFileSync(MOODS, 'utf8'));
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const deezer = existsSync(DEEZER) ? JSON.parse(readFileSync(DEEZER, 'utf8')) : {};
const classicalKeys = classicalKeysOf(moods);

const saveCache = () => writeFileSync(CACHE, JSON.stringify(sortKeys(cache), null, 1) + '\n');

// Playlists à traiter, dans l'ordre demandé
const unknown = (ONLY || []).filter((id) => !moods.some((m) => m.id === id));
if (unknown.length) { console.error('Mood inconnu : ' + unknown.join(', ')); process.exit(1); }
const scope = ONLY ? ONLY.map((id) => moods.find((m) => m.id === id)) : moods;

/** Avancement d'une playlist : titres cherchés, et ceux qui ont un lien utilisable. */
const progress = (m) => {
  const c = m.tracks.map((t) => cache[keyOf(t)]);
  return { done: c.filter(Boolean).length, ok: c.filter((x) => x?.u && APPLIED.has(x.s)).length, total: m.tracks.length };
};
const report = (list) => list.forEach((m) => {
  const p = progress(m);
  console.log(`${p.done === p.total ? 'complète ' : 'en cours '} ${m.name} : ${p.done}/${p.total} cherchés, ${p.ok} liens directs`);
});

if (args.includes('--etat')) {
  report(scope.filter((m) => ONLY || progress(m).done === m.tracks.length));
  process.exit(0);
}

if (APPLY) {
  let filled = 0, total = 0;
  for (const m of moods)
    for (const t of m.tracks) {
      total++;
      const c = cache[keyOf(t)];
      if (c && c.u && APPLIED.has(c.s)) (t.sp = c.u.split('/track/')[1].split('?')[0]), filled++;
      else delete t.sp;
    }
  writeFileSync(MOODS, JSON.stringify(moods, null, 1) + '\n');
  console.log(`Spotify appliqué : ${filled}/${total} titres ont un lien direct.`);
  process.exit(0);
}

// ---------- Réseau ----------

const { SPOTIFY_CLIENT_ID: ID, SPOTIFY_CLIENT_SECRET: SECRET } = process.env;
if (!ID || !SECRET) {
  console.error('SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET manquants (lancer avec --env-file=.env).');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let token = null, tokenExp = 0, lastCall = 0;

async function getToken() {
  if (token && Date.now() < tokenExp - 60_000) return token;
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(ID + ':' + SECRET).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('Jeton Spotify refusé : HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
  const j = await res.json();
  token = j.access_token;
  tokenExp = Date.now() + j.expires_in * 1000;
  return token;
}

async function search(q, limit = 10) {
  const url = 'https://api.spotify.com/v1/search?' + new URLSearchParams({ q, type: 'track', market: MARKET, limit: String(limit) });
  for (let attempt = 0; attempt < 6; attempt++) {
    const wait = lastCall + DELAY_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    try {
      const res = await fetch(url, { headers: { Authorization: 'Bearer ' + (await getToken()) } });
      if (res.status === 401) { token = null; continue; }
      if (res.status === 429) {
        const s = Number(res.headers.get('retry-after') || 30);
        if (s > 600) throw new Error(`Spotify demande ${s} s de pause : on s’arrête (relancer plus tard reprendra).`);
        console.warn(`  429 Spotify, pause ${s} s`);
        await sleep(s * 1000 + 500);
        continue;
      }
      if (res.status === 403) throw new Error('Spotify refuse l’accès (403, refusé) : ' + (await res.text()).slice(0, 200));
      if (res.status >= 500) throw new Error('HTTP ' + res.status);
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
      const j = await res.json();
      return (j.tracks?.items || []).filter(Boolean).map((r) => ({
        title: r.name,
        artists: (r.artists || []).map((a) => a.name),
        album: r.album?.name,
        url: r.external_urls?.spotify,
        date: r.album?.release_date,
        popularity: r.popularity,
        various: r.album?.album_type === 'compilation',
        isrc: r.external_ids?.isrc,
      }));
    } catch (e) {
      if (/on s’arrête|refusé/.test(e.message)) throw e;
      console.warn('  erreur :', e.message, '- nouvel essai dans 15 s');
      await sleep(15_000);
    }
  }
  throw new Error('Spotify ne répond plus, on s’arrête (relancer reprendra au même endroit).');
}

async function resolve(track) {
  const dz = deezer[keyOf(track)];
  if (dz?.i && APPLIED.has(dz.s)) {
    const items = await search('isrc:' + dz.i);
    if (items.length) {
      // Même enregistrement que Deezer : on garde son statut, on choisit juste la bonne sortie.
      const hit = pick(track, items, classicalKeys) || {
        u: items[0].url, a: items[0].artists.join(', '), t: items[0].title, c: items[0].album,
      };
      return { ...hit, s: dz.s, i: dz.i, via: 'isrc' };
    }
  }
  const A = termOf(track.artist), T = termOf(track.title);
  let best = pick(track, await search(`track:"${T}" artist:"${A}"`), classicalKeys);
  if (rank(best) >= 3) return best;
  const h2 = pick(track, await search(`${A} ${T}`), classicalKeys);
  if (rank(h2) > rank(best)) best = h2;
  if (rank(best) >= 3) return best;
  const h3 = pick(track, await search(T), classicalKeys);
  if (rank(h3) > rank(best)) best = h3;
  return best || { miss: true };
}

// ---------- Main ----------

const unique = new Map();
for (const m of scope) for (const t of m.tracks) if (!unique.has(keyOf(t))) unique.set(keyOf(t), t);
const todo = [...unique].filter(([k]) => !cache[k] || (RETRY_MISSES && cache[k].miss)).slice(0, LIMIT);

let stopping = false;
process.on('SIGINT', () => {
  if (stopping) process.exit(130);
  stopping = true;
  console.log('\nArrêt demandé : sauvegarde…');
});

console.log(`${unique.size} titres uniques, ${[...unique.keys()].filter((k) => cache[k]).length} en cache, ${todo.length} à chercher.`);

let n = 0;
const tally = { ok: 0, check: 0, perf: 0, doubt: 0, miss: 0, isrc: 0 };
for (const [k, t] of todo) {
  if (stopping) break;
  try {
    cache[k] = await resolve(t);
  } catch (e) {
    console.error(e.message);
    break;
  }
  tally[cache[k].miss ? 'miss' : cache[k].s]++;
  if (cache[k].via) tally.isrc++;
  if (++n % SAVE_EVERY === 0) {
    saveCache();
    console.log(`${n}/${todo.length}  sûrs ${tally.ok} (dont ISRC ${tally.isrc}) · classique ${tally.perf} · à vérifier ${tally.check} · reprises ${tally.doubt} · introuvables ${tally.miss}`);
  }
}
saveCache();
if (ONLY) report(scope);
console.log(`Terminé : ${n} recherches. Cache : tools/spotify-links-cache.json (appliquer avec --apply).`);
