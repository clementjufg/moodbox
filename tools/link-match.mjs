// Rapprochement « titre demandé » ↔ « résultat d'une plateforme », commun aux scripts de liens.
// Un résultat est normalisé en { title, artists[], album, url, date?, popularity?, various?, isrc? }.

import { readFileSync } from 'node:fs';

const aliases = JSON.parse(readFileSync(new URL('./artist-aliases.json', import.meta.url), 'utf8'));

export const keyOf = (t) => (t.artist + ' | ' + t.title).toLowerCase();

// ok (sûr), check (bon artiste, version incertaine), perf (classique : une interprétation),
// manual (corrigé à la main) → lien appliqué. doubt (autre artiste) et miss → recherche.
export const APPLIED = new Set(['ok', 'check', 'perf', 'manual']);
export const rank = (h) => (h && !h.miss ? { manual: 5, ok: 4, perf: 3, check: 2, doubt: 1 }[h.s] : 0);

const CLASSICAL_MOODS = new Set(['baroque', 'romantiques', 'opera', 'piano-solo', 'minimalistes', 'musique-chambre']);
const CATALOG = /\b(bwv|rv|hwv|kv?|op|d|s|wwv|hob)\.?\s?\d|\bno\.?\s?\d+\s+in\s+[a-g]\b|\bin\s+[a-g](\s+(flat|sharp))?\s+(major|minor)\b/i;

export function classicalKeysOf(moods) {
  const keys = new Set();
  for (const m of moods)
    for (const t of m.tracks) if (CLASSICAL_MOODS.has(m.id) || CATALOG.test(t.title)) keys.add(keyOf(t));
  return keys;
}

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
const COMPIL = /\b(greatest|best|top \d+|\d+ (best|greatest|most)|essential|anthology|ultimate|wedding|now that|hits|compilation|famous)\b/;

export function score(track, r) {
  const ours = titleCore(track.title);
  const oursFull = titleFull(track.title);
  const theirs = titleCore(r.title || '');
  const theirsFull = titleFull(r.title || '');
  if (!ours || !theirs) return null;

  let t = 0;
  if (ours === theirs || oursFull === theirsFull) t = 3;
  else if (theirs.startsWith(ours + ' ') || ours.startsWith(theirs + ' ')) t = 2;
  else if ((' ' + theirs + ' ').includes(' ' + ours + ' ')) t = 1;

  const forms = artistForms(track.artist);
  let a = 0;
  for (const name of r.artists || []) {
    const ra = clean(strip(name));
    for (const f of forms) {
      if (ra === f) a = Math.max(a, 3);
      else if ((' ' + ra + ' ').includes(' ' + f + ' ') || (' ' + f + ' ').includes(' ' + ra + ' ')) a = Math.max(a, 2);
    }
  }

  let p = 0;
  const album = r.album || '';
  if (BAD.test(titleFull((r.title || '') + ' ' + album))) p -= 6;
  if (JUNK.test(titleFull((r.artists || []).join(' ') + ' ' + album))) p -= 3;
  const theirTag = (theirsFull.match(MAYBE_BAD) || [])[0];
  if (theirTag && !(' ' + oursFull + ' ').includes(' ' + theirTag + ' ')) p -= 2;
  if (r.various) p -= 1;
  if (COMPIL.test(titleFull(album))) p -= 1;

  return { t, a, total: t * 2 + a + p, p };
}

/** Meilleur résultat : score, puis date la plus ancienne (original), puis popularité. */
export function pick(track, results, classicalKeys) {
  let best = null;
  for (const r of results) {
    if (!r.url) continue;
    const s = score(track, r);
    if (!s || s.t < 2 || s.p <= -6) continue;
    const better =
      !best ||
      s.total > best.s.total ||
      (s.total === best.s.total &&
        ((r.date || '9') < (best.r.date || '9') ||
          ((r.date || '9') === (best.r.date || '9') && (r.popularity || 0) > (best.r.popularity || 0))));
    if (better) best = { r, s };
  }
  if (!best) return null;
  const { a, p } = best.s;
  const status = a >= 2 ? (p > -2 ? 'ok' : 'check') : classicalKeys.has(keyOf(track)) && p > -2 ? 'perf' : 'doubt';
  const out = { u: best.r.url, s: status, a: (best.r.artists || []).join(', '), t: best.r.title, c: best.r.album };
  if (best.r.isrc) out.i = best.r.isrc;
  return out;
}

export const termOf = (s) => s.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/"/g, ' ').replace(/\s+/g, ' ').trim();
export const sortKeys = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
