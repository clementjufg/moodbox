// Copie dans public/fonts les polices utilisées (toutes sous licence OFL), pour ne rien charger chez Google.
// À relancer seulement si une police ou une graisse change : node tools/fetch-fonts.mjs
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname, OUT = join(ROOT, 'public/fonts');
const SETS = {
  'app.css': 'family=Archivo:wght@400;600;800&family=Space+Grotesk:wght@700&family=Cormorant+Garamond:ital,wght@1,500;1,600&family=Fraunces:opsz,wght@9..144,700;9..144,900&family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;600&family=IBM+Plex+Sans+Condensed:wght@400;600&family=Michroma&family=Oswald:wght@700&family=Playfair+Display:ital,wght@1,700&family=Baloo+2:wght@500;800&family=Righteous&family=Bungee&family=Pirata+One&family=VT323&display=swap',
  'pages.css': 'family=Space+Grotesk:wght@700&family=Inter:wght@400;600&display=swap',
};
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'; // pour recevoir du woff2

const chars = new Set();
async function scan(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'fonts') await scan(p); }
    else if (/\.(ts|json|html|css|js)$/.test(e.name)) for (const c of await readFile(p, 'utf8')) chars.add(c.codePointAt(0));
  }
}
await scan(join(ROOT, 'src')); await scan(join(ROOT, 'public'));
const used = (range) => range.split(',').some((r) => {
  const [a, b] = r.trim().slice(2).split('-'), lo = parseInt(a.replace(/\?/g, '0'), 16), hi = parseInt(b || a.replace(/\?/g, 'F'), 16);
  for (const c of chars) if (c >= lo && c <= hi) return true;
  return false;
});

await rm(OUT, { recursive: true, force: true }); await mkdir(OUT, { recursive: true });
const files = new Map(); let total = 0;
for (const [name, q] of Object.entries(SETS)) {
  const r = await fetch('https://fonts.googleapis.com/css2?' + q, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('Google Fonts : ' + r.status);
  let css = '';
  for (const [, subset, face] of (await r.text()).matchAll(/\/\* (\S+) \*\/\s*(@font-face \{[^}]*\})/g)) {
    // Le latin toujours (titres saisis, codes) ; les autres écritures seulement si l'app s'en sert.
    if (subset !== 'latin' && !used(face.match(/unicode-range: ([^;]+)/)[1])) continue;
    const url = face.match(/url\(([^)]+)\)/)[1], fam = face.match(/font-family: '([^']+)'/)[1], w = face.match(/font-weight: ([^;]+)/)[1];
    if (!files.has(url)) {
      const f = [fam, w, /italic/.test(face) && 'italic', subset].filter(Boolean).join('-').toLowerCase().replace(/\s+/g, '-') + '.woff2';
      const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
      if (buf.subarray(0, 4).toString() !== 'wOF2') throw new Error('fichier inattendu : ' + url);
      await writeFile(join(OUT, f), buf); files.set(url, f); total += buf.length;
    }
    css += face.replace(url, '/fonts/' + files.get(url)).replace(/\s+/g, ' ') + '\n';
  }
  if (!css) throw new Error('aucune police pour ' + name);
  await writeFile(join(OUT, name), css);
}
await writeFile(join(OUT, 'LICENCE.txt'), 'Polices sous licence SIL Open Font License 1.1 (https://openfontlicense.org), récupérées depuis Google Fonts :\nArchivo, Space Grotesk, Cormorant Garamond, Fraunces, IBM Plex Mono, IBM Plex Sans, IBM Plex Sans Condensed, Michroma, Oswald, Playfair Display, Baloo 2, Righteous, Bungee, Pirata One, VT323, Inter.\nLes droits appartiennent à leurs auteurs respectifs.\n');
console.log(files.size + ' fichiers, ' + Math.round(total / 1024) + ' Ko');
