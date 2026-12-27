// Logos à débloquer (src/core/vinyles.ts, src/ui/logos.ts) → icônes de remplacement d'iOS, 1024 px opaques.
// À relancer après chaque logo ajouté ou modifié : node tools/logos.mjs. Le projet Xcode prend tous les jeux « Logo-… ».
import { build } from 'esbuild';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

globalThis.addEventListener = () => {};
const { outputFiles: [f] } = await build({ stdin: { contents: "export { logo } from './src/ui/logos'; export { LOGOS } from './src/core/vinyles';", resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', write: false });
const { logo, LOGOS } = await import('data:text/javascript;base64,' + Buffer.from(f.contents).toString('base64'));

const CAT = 'ios/App/App/Assets.xcassets/', ids = LOGOS.map((l) => l.id).filter((id) => id !== 'origine');
for (const d of readdirSync(CAT)) if (/^Logo-.*\.appiconset$/.test(d) && !ids.includes(d.slice(5, -11))) rmSync(CAT + d, { recursive: true });
await Promise.all(ids.map(async (id) => {
  const d = CAT + 'Logo-' + id + '.appiconset';
  mkdirSync(d, { recursive: true });
  await sharp(Buffer.from(logo(id)), { density: 72 * 1024 / 120 }).resize(1024, 1024).flatten({ background: '#131116' }).png({ compressionLevel: 9 }).toFile(d + '/icone.png');
  writeFileSync(d + '/Contents.json', JSON.stringify({ images: [{ idiom: 'universal', size: '1024x1024', filename: 'icone.png', platform: 'ios' }], info: { author: 'xcode', version: 1 } }, null, 2) + '\n');
}));
console.log(ids.length + ' logos : ' + ids.join(', '));
