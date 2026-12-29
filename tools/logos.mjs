// Logos à débloquer (src/core/vinyles.ts, src/ui/logos.ts) → icônes de remplacement d'iOS, 1024 px opaques.
// À relancer après chaque logo ajouté ou modifié : node tools/logos.mjs. Le projet Xcode prend tous les jeux « Logo-… ».
// iOS 27 retouche les icônes à plat : sur un fond uni il ajoute un relief qui écrase les petits points, et en sombre il inverse les logos à deux couleurs.
// Une nuance à peine visible dans le fond évite le premier, une version sombre identique évite le second (vérifié au simulateur).
import { build } from 'esbuild';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

globalThis.addEventListener = () => {};
const { outputFiles: [f] } = await build({ stdin: { contents: "export { logo } from './src/ui/logos'; export { LOGOS } from './src/core/vinyles';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', write: false });
const { logo, LOGOS } = await import('data:text/javascript;base64,' + Buffer.from(f.contents).toString('base64'));

const NUANCE = 9;
/** Le fond uni devient un dégradé de ± 9 sur 255. */
function nuance(svg) {
  const m = svg.match(/<rect width="120" height="120" fill="(#[0-9a-f]{6})"\/>/i), v = [1, 3, 5].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  const ton = (k) => 'rgb(' + v.map((x) => Math.max(0, Math.min(255, x + k))).join(',') + ')';
  return svg.replace(m[0], '<defs><linearGradient id="nuance" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + ton(NUANCE) + '"/><stop offset="1" stop-color="' + ton(-NUANCE) + '"/></linearGradient></defs><rect width="120" height="120" fill="url(#nuance)"/>');
}
const image = { idiom: 'universal', size: '1024x1024', filename: 'icone.png', platform: 'ios' };

const CAT = 'ios/App/App/Assets.xcassets/', ids = LOGOS.map((l) => l.id).filter((id) => id !== 'origine');
for (const d of readdirSync(CAT)) if (/^Logo-.*\.appiconset$/.test(d) && !ids.includes(d.slice(5, -11))) rmSync(CAT + d, { recursive: true });
await Promise.all(ids.map(async (id) => {
  const d = CAT + 'Logo-' + id + '.appiconset';
  mkdirSync(d, { recursive: true });
  await sharp(Buffer.from(nuance(logo(id))), { density: 72 * 1024 / 120 }).resize(1024, 1024).flatten({ background: '#131116' }).png({ compressionLevel: 9 }).toFile(d + '/icone.png');
  writeFileSync(d + '/Contents.json', JSON.stringify({ images: [image, { ...image, appearances: [{ appearance: 'luminosity', value: 'dark' }] }], info: { author: 'xcode', version: 1 } }, null, 2) + '\n');
}));
console.log(ids.length + ' logos : ' + ids.join(', '));
