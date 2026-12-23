// Sources des icônes et écrans de lancement natifs, à partir du logo (public/logo.svg).
// Puis : npx capacitor-assets generate  → toutes les tailles iOS et Android.
import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const mark = readFileSync('public/logo.svg', 'utf8').replace(/<\/?svg[^>]*>/g, '');
const NUIT = '#131116';
const svg = (size, scale, bg = NUIT, words = false) => {
  const t = (size - 120 * (size * scale / 120)) / 2;
  const k = (size * scale) / 120;
  const txt = words ? `<text x="${size / 2}" y="${size / 2 + size * scale * 0.62}" text-anchor="middle" font-family="Space Grotesk, Helvetica Neue, Arial" font-weight="700" font-size="${size * 0.035}" letter-spacing="-1" fill="#F3EEE6">mood box</text>` : '';
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg ? `<rect width="100%" height="100%" fill="${bg}"/>` : ''}<g transform="translate(${t} ${t}) scale(${k})">${mark}</g>${txt}</svg>`);
};
const out = (buf, file, flat = true) => sharp(buf).png().flatten(flat ? { background: NUIT } : false).toFile(file).then(() => console.log('ok', file));

await Promise.all([
  // iOS : 1024 opaque, iOS arrondit lui-même. Logo à 80 % comme l'icône web.
  out(svg(1024, 0.8), 'assets/icon-only.png'),
  // Android adaptatif : premier plan transparent (zone sûre 66 %), fond Nuit.
  sharp(svg(1024, 0.6, null)).png().toFile('assets/icon-foreground.png').then(() => console.log('ok fg')),
  out(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="100%" height="100%" fill="${NUIT}"/></svg>`), 'assets/icon-background.png'),
  // Écran de lancement : logo au centre sur Nuit.
  out(svg(2732, 0.16), 'assets/splash.png'),
  out(svg(2732, 0.16), 'assets/splash-dark.png'),
  // Icône App Store / kit média.
  out(svg(1024, 0.8), 'store/media-kit/app-icon-1024.png'),
]);

// iOS : logo seul pour LaunchScreen.storyboard. Une image plein écran (2732 px) dépasse la mémoire
// permise à l'écran de lancement : iOS l'ignore et affiche du noir.
const set = 'ios/App/App/Assets.xcassets/LaunchLogo.imageset';
mkdirSync(set, { recursive: true });
await Promise.all([1, 2, 3].map((k) => sharp(svg(160 * k, 1, null)).png().toFile(set + '/logo@' + k + 'x.png')));
writeFileSync(set + '/Contents.json', JSON.stringify({
  images: [1, 2, 3].map((k) => ({ idiom: 'universal', filename: 'logo@' + k + 'x.png', scale: k + 'x' })), info: { version: 1, author: 'xcode' },
}, null, 2) + '\n');
console.log('ok', set);
