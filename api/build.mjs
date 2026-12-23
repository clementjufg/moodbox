// Prépare le paquet à déposer chez Scaleway : api/dist/moodbox-api.zip (gestionnaire : handler.handle)
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(here('./dist'), { recursive: true, force: true });
await build({ entryPoints: [here('./src/handler.ts')], outfile: here('./dist/handler.js'), bundle: true, platform: 'node', target: 'node26', format: 'cjs', external: ['pg-native'], logLevel: 'warning' });
writeFileSync(here('./dist/package.json'), '{"type":"commonjs"}\n');
execFileSync('zip', ['-q', 'moodbox-api.zip', 'handler.js', 'package.json'], { cwd: here('./dist') });
