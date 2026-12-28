// Crée (une fois) une playlist Spotify publique par mood sur le compte propriétaire de l'app,
// avec les titres déjà liés (t.sp, voir resolve-spotify-links.mjs).
//
//   npm run playlists:spotify -- --tout   crée ou complète les playlists (cache : tools/spotify-playlists-cache.json)
//   npm run playlists:spotify -- --moods funk --prive   ces moods seulement, en playlists privées (test) ;
//                                         les liens viennent du cache de recherche, moods.json n'est pas touché
//                                         (constaté le 2026-12-24 : Spotify répond 200 mais laisse la playlist publique)
//   npm run playlists:spotify -- --sync   remplace le contenu des playlists existantes par les titres actuels
//   npm run playlists:spotify -- --pochettes --tout (ou --moods a,b)   pose la pochette de chaque playlist existante
//                                         (images dans prive/pochettes/egaliseur, une fois par image)
//   npm run playlists:spotify -- --descriptions --tout (ou --moods a,b)   met à jour la description des playlists existantes
//   npm run playlists:spotify -- --apply  écrit l'id de chaque playlist dans moods.json (m.sp)
//
// Pré-requis : SPOTIFY_CLIENT_ID dans .env, compte propriétaire Premium, et dans le dashboard de l'app
// le Redirect URI http://127.0.0.1:8888/callback. La connexion se fait une fois dans le navigateur (PKCE) ;
// le jeton est gardé dans tools/.spotify-user-token.json (ignoré par git).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { keyOf, APPLIED } from './link-match.mjs';

const DATA = new URL('../src/data/moods.json', import.meta.url);
const CACHE = new URL('./spotify-playlists-cache.json', import.meta.url);
const TOKEN = new URL('./.spotify-user-token.json', import.meta.url);
const REDIRECT = 'http://127.0.0.1:8888/callback';
const SCOPES = 'playlist-modify-public playlist-modify-private ugc-image-upload';
const POCHETTES = new URL('../prive/pochettes/egaliseur/', import.meta.url);
const API = 'https://api.spotify.com/v1';
const PREFIX = 'Mood Box · ';
const DELAY = 300;
/** Phrase du mood, puis l'adresse du site : qui trouve la playlist sur Spotify doit pouvoir trouver Mood Box. 300 signes max. */
const SITE = '100 moods, un quiz et des mixes sur mesure : moodboxapp.com';
const descr = (m) => ((m.desc || '').slice(0, 298 - SITE.length) + ' ' + SITE).trim();

const argv = process.argv.slice(2);
const args = new Set(argv);
// Ce script publie sur un vrai compte : rien ne part sans une option connue et des moods nommés (ou --tout).
const inconnues = argv.filter((a, i) => !['--moods', '--prive', '--sync', '--apply', '--tout', '--pochettes', '--descriptions'].includes(a) && argv[i - 1] !== '--moods');
const sansMoods = args.has('--moods') && (argv[argv.indexOf('--moods') + 1] ?? '--').startsWith('--');
if (inconnues.length || sansMoods || !['--moods', '--tout', '--apply'].some((a) => args.has(a))) {
  console.error((inconnues.length ? 'Option inconnue : ' + inconnues.join(' ') + '. ' : '') + 'Préciser --moods id1,id2, --tout ou --apply (voir le haut du fichier). Rien n\'a été envoyé.');
  process.exit(1);
}
const ONLY = args.has('--moods') ? argv[argv.indexOf('--moods') + 1].split(',') : null;
const PRIVATE = args.has('--prive');
const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
if (!CLIENT_ID) throw new Error('SPOTIFY_CLIENT_ID manquant dans .env');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b64url = (b) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const readJson = (u, d) => (existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : d);

/* ---------- Jeton utilisateur (PKCE) ---------- */

async function tokenRequest(body) {
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...body }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error('Jeton refusé : ' + (j.error_description || j.error || r.status));
  const tok = { access: j.access_token, refresh: j.refresh_token || body.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, scope: j.scope || tok?.scope || '' };
  writeFileSync(TOKEN, JSON.stringify(tok));
  return tok;
}

function login() {
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash('sha256').update(verifier).digest());
  const state = b64url(randomBytes(12));
  const url = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({
    client_id: CLIENT_ID, response_type: 'code', redirect_uri: REDIRECT, scope: SCOPES,
    code_challenge_method: 'S256', code_challenge: challenge, state,
  });
  return new Promise((resolve, reject) => {
    const srv = createServer(async (req, res) => {
      const u = new URL(req.url, REDIRECT);
      if (u.pathname !== '/callback') return res.writeHead(404).end();
      const code = u.searchParams.get('code');
      const ok = code && u.searchParams.get('state') === state;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(ok ? 'Connecté. Tu peux fermer cet onglet.' : 'Échec de la connexion.');
      srv.close();
      if (!ok) return reject(new Error('Connexion refusée : ' + (u.searchParams.get('error') || 'state invalide')));
      try { resolve(await tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT, code_verifier: verifier })); }
      catch (e) { reject(e); }
    }).listen(8888, '127.0.0.1', () => {
      console.log('Connexion Spotify : ouvre ce lien si le navigateur ne s\'ouvre pas\n' + url);
      if (!process.env.SANS_OUVRIR) execFile('open', [url], () => {});
    });
  });
}

let tok = readJson(TOKEN, null);
async function access() {
  if (!tok) tok = await login();
  else if (Date.now() > tok.exp) tok = await tokenRequest({ grant_type: 'refresh_token', refresh_token: tok.refresh });
  return tok.access;
}

/* ---------- API ---------- */

async function api(method, path, body) {
  for (;;) {
    const r = await fetch(path.startsWith('http') ? path : API + path, {
      method,
      headers: { Authorization: 'Bearer ' + (await access()), 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    if (r.status === 429) {
      const wait = Number(r.headers.get('retry-after') || 5);
      if (wait > 600) throw new Error('Quota Spotify épuisé (Retry-After ' + wait + ' s)');
      await sleep(wait * 1000);
      continue;
    }
    const text = await r.text();
    const j = text ? JSON.parse(text) : {};
    if (r.status === 403) throw new Error('403 Spotify : ' + (j.error?.message || text));
    if (!r.ok) return { status: r.status, error: j.error?.message || text };
    await sleep(DELAY);
    return j;
  }
}

// Spotify a renommé certaines routes : on essaie la nouvelle, puis l'ancienne si elle n'existe pas.
async function createPlaylist(me, body) {
  let j = await api('POST', '/me/playlists', body);
  if (j.status === 404 || j.status === 405) j = await api('POST', '/users/' + encodeURIComponent(me) + '/playlists', body);
  if (j.status) throw new Error('Création refusée : ' + j.status + ' ' + j.error);
  return j.id;
}

async function setItems(pid, uris, replace) {
  for (const route of ['/items', '/tracks']) {
    const j = await api(replace ? 'PUT' : 'POST', '/playlists/' + pid + route, { uris });
    if (j.status === 404 || j.status === 405) continue;
    if (j.status) throw new Error('Ajout refusé : ' + j.status + ' ' + j.error);
    return;
  }
  throw new Error('Aucune route d\'ajout de titres ne répond');
}

/* ---------- Main ---------- */

const raw = JSON.parse(readFileSync(DATA, 'utf8'));
const moods = Array.isArray(raw) ? raw : raw.moods;
const cache = readJson(CACHE, {});
const links = readJson(new URL('./spotify-links-cache.json', import.meta.url), {});
const unknown = (ONLY || []).filter((id) => !moods.some((m) => m.id === id));
if (unknown.length) throw new Error('Mood inconnu : ' + unknown.join(', '));
const scope = ONLY ? moods.filter((m) => ONLY.includes(m.id)) : moods;

/** Identifiant Spotify d'un titre : moods.json, sinon (avec --moods) le cache de recherche. */
const spotifyId = (t) => {
  if (t.sp || !ONLY) return t.sp;
  const c = links[keyOf(t)];
  return c?.u && APPLIED.has(c.s) ? c.u.split('/track/')[1].split('?')[0] : undefined;
};

if (args.has('--apply')) {
  let n = 0;
  for (const m of moods) {
    if (cache[m.id]) (m.sp = cache[m.id].id), n++;
    else delete m.sp;
  }
  writeFileSync(DATA, JSON.stringify(raw, null, 1) + '\n');
  console.log(n + ' / ' + moods.length + ' moods reliés à leur playlist Spotify');
  process.exit(0);
}

if (args.has('--descriptions')) {
  let n = 0;
  for (const m of scope) {
    const c = cache[m.id];
    if (!c || c.desc === descr(m)) continue;
    const j = await api('PUT', '/playlists/' + c.id, { description: descr(m) });
    if (j.status) throw new Error('Description refusée (' + m.name + ') : ' + j.status + ' ' + j.error);
    c.desc = descr(m);
    writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
    n++;
  }
  console.log(n + ' descriptions mises à jour');
  process.exit(0);
}

if (args.has('--pochettes')) {
  // Droit ajouté après coup : une nouvelle autorisation est demandée une seule fois. L'ancien jeton reste en place jusque-là.
  if (!tok?.scope?.includes('ugc-image-upload')) tok = await login();
  let n = 0;
  for (const m of scope) {
    const c = cache[m.id], f = new URL(m.id + '.jpg', POCHETTES);
    if (!c || !existsSync(f)) continue;
    const img = readFileSync(f), sha = createHash('sha256').update(img).digest('hex').slice(0, 12);
    if (c.img === sha) continue;
    for (let essai = 0; ; essai++) {
      const q = await fetch(API + '/playlists/' + c.id + '/images', {
        method: 'PUT', headers: { Authorization: 'Bearer ' + (await access()), 'Content-Type': 'image/jpeg' }, body: img.toString('base64'),
      });
      if (q.ok) break;
      const wait = q.status === 429 ? Number(q.headers.get('retry-after') || 5) : q.status >= 500 ? 5 : Infinity;
      if (essai >= 4 || wait > 60) throw new Error('Pochette refusée (' + m.name + ') : ' + q.status + ' ' + (await q.text()).slice(0, 200) + ', attente ' + wait + ' s');
      await sleep(wait * 1000);
    }
    c.img = sha;
    writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
    console.log('✓ ' + m.name);
    n++;
    await sleep(DELAY);
  }
  console.log(n + ' pochettes posées');
  process.exit(0);
}

const me = (await api('GET', '/me')).id;
console.log('Compte : ' + me);
let done = 0;
for (const m of scope) {
  // 100 titres max par mood : une seule requête d'ajout suffit (limite Spotify : 100 par appel).
  const uris = [...new Set((m.tracks || []).map(spotifyId).filter(Boolean).map((id) => 'spotify:track:' + id))].slice(0, 100);
  const c = cache[m.id];
  if (!uris.length) { console.log('· ' + m.name + ' : aucun titre lié, ignoré'); continue; }
  // Une playlist de test privée devient publique au passage complet.
  if (c?.prive && !PRIVATE) {
    const j = await api('PUT', '/playlists/' + c.id, { public: true });
    if (j.status) throw new Error('Passage en public refusé : ' + j.status + ' ' + j.error);
    delete c.prive;
    writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  }
  if (c && !args.has('--sync') && c.n === uris.length) { done++; continue; }
  const id = c ? c.id : await createPlaylist(me, { name: PREFIX + m.name, description: descr(m), public: !PRIVATE });
  // Noté dès la création : si l'ajout échoue, la relance complète la même playlist.
  if (!c) cache[m.id] = { id, n: 0, desc: descr(m), ...(PRIVATE && { prive: true }) }, writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  await setItems(id, uris, !!c);
  cache[m.id].n = uris.length;
  writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  console.log('✓ ' + m.name + ' : ' + uris.length + ' titres');
  done++;
}
console.log(done + ' / ' + scope.length + ' playlists prêtes. Ensuite : npm run playlists:spotify -- --apply');
