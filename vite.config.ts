import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { cle } from './src/core/cle';
import type { Mood } from './src/core/types';

/** Écrit dist/liens.json : les liens Spotify à jour, que l'app iPhone relit sans nouvelle version (src/core/liens.ts). */
const liens = (): Plugin => ({
  name: 'liens',
  apply: 'build',
  generateBundle() {
    const moods = JSON.parse(readFileSync('src/data/moods.json', 'utf8')) as Mood[];
    const m: Record<string, string> = {}, t: Record<string, string> = {}, noms: Record<string, string> = {};
    for (const x of moods) {
      if (x.sp) m[x.id] = x.sp;
      for (const y of x.tracks) {
        const k = cle(y.artist, y.title), nom = (y.artist + ' | ' + y.title).toLowerCase();
        if (noms[k] && noms[k] !== nom) this.error('Même empreinte pour deux titres : ' + noms[k] + ' / ' + nom);
        noms[k] = nom;
        if (y.sp) t[k] = y.sp;
      }
    }
    this.emitFile({ type: 'asset', fileName: 'liens.json', source: JSON.stringify({ m, t }) });
  },
});

export default defineConfig({
  plugins: [liens()],
  build: { target: 'es2020', chunkSizeWarningLimit: 1500 },
  server: { host: true },
});
