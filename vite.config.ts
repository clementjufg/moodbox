import { sign } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { type Connu, FORMAT, type Index, litAnniversaires, litHistoires, litMood, litQuestions, sourceMood } from './src/core/contenus-format';
import { cle, empreinte } from './src/core/cle';
import type { Textes } from './src/core/constants';
import type { Mood } from './src/core/types';
import { ANNIVERSAIRES } from './src/data/anniversaires';
import { sourcesHistoires } from './src/data/histoires';
import { QUESTIONS } from './src/data/quiz';
import { STYLES } from './src/data/styles';
import { DESSINS } from './src/ui/dessins';
import { COMMUNS } from './src/ui/dessins-communs';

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

/** Histoires, anniversaires et moods, que l'app relit sans nouvelle version (src/core/contenus.ts) : l'index et les fichiers. */
function contenus(): { index: Index; fichiers: Record<string, string> } {
  const moods = JSON.parse(readFileSync('src/data/moods.json', 'utf8')) as Mood[];
  const mots = JSON.parse(readFileSync('src/data/moods.lang.json', 'utf8')) as Record<string, { en: Textes; es: Textes }>;
  const fichiers: Record<string, string> = {}, range = (x: unknown): string => { const s = JSON.stringify(x), k = empreinte(s); fichiers[k] = s; return k; };
  const connu: Connu = { style: (s) => (STYLES as readonly string[]).includes(s), dessin: (s) => s in DESSINS, titre: (m, t) => !!moods.find((x) => x.id === m)?.tracks.some((y) => y.title === t) };
  const h = range(sourcesHistoires()), a = range(ANNIVERSAIRES), q = range(QUESTIONS), m = Object.fromEntries(moods.map((x) => [x.id, range(sourceMood(x, mots[x.id]))]));
  // Les dessins passe-partout sont tracés à l'encre : sur un fond noir, on n'en voit plus la moitié.
  const noires = sourcesHistoires().filter((x) => x.h.pages.some((p) => p.art in COMMUNS && ['#1b1d1f', '#0b0b12'].includes(p.bg))).map((x) => x.h.id);
  if (noires.length) throw new Error('Dessin passe-partout sur fond noir : ' + noires.join(', '));
  // L'app écarterait en silence ce qui sort du format : la construction, elle, s'arrête.
  const nh = litHistoires(fichiers[h], connu)?.length ?? 0, na = litAnniversaires(fichiers[a], connu)?.length ?? 0;
  const nq = litQuestions(fichiers[q], connu)?.length ?? 0, perdu = QUESTIONS.length - nq;
  // Une question suit une histoire connue, avec un dessin de cette histoire tracé à l'encre sombre : elle en reprend la couleur.
  const orphelines = QUESTIONS.filter((x) => !sourcesHistoires().find((y) => y.h.id === x.h)?.h.pages.some((p) => p.art === x.art && p.ink === '#1b1d1f')).map((x) => x.id);
  if (orphelines.length) throw new Error('Questions sans histoire ou sans dessin clair : ' + orphelines.join(', '));
  const perdues = sourcesHistoires().length - nh, perdus = ANNIVERSAIRES.length - na, moodsKo = moods.filter((x) => !litMood(fichiers[m[x.id]], x.id)).map((x) => x.id);
  if (perdues || perdus || perdu || moodsKo.length) throw new Error('Contenus refusés par l’app : ' + perdues + ' histoire(s), ' + perdus + ' anniversaire(s), ' + perdu + ' question(s), moods ' + (moodsKo.join(', ') || 'ok'));
  return { index: { v: FORMAT, h, a, q, m }, fichiers };
}
const C = contenus();
const contenusSite = (): Plugin => ({
  name: 'contenus',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'contenus.json', source: JSON.stringify(C.index) });
    for (const [k, s] of Object.entries(C.fichiers)) this.emitFile({ type: 'asset', fileName: 'contenus/' + k + '.json', source: s });
  },
});

/** App : jamais de zoom. iOS peut agrandir la page de quelques % (geste, champ touché) et l'app n'offre aucun moyen d'en sortir. Le site, lui, reste zoomable. */
const sansZoom = (): Plugin => ({
  name: 'sans-zoom',
  transformIndexHtml(html) {
    if (!html.includes('initial-scale=1,')) throw new Error('Balise viewport introuvable.');
    return html.replace('initial-scale=1,', 'initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no,');
  },
});

/** Site : la vitrine (site/) devient la page d'accueil, le jukebox passe à /app. */
const vitrine = (): Plugin => ({
  name: 'vitrine',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const jukebox = bundle['index.html'];
      if (jukebox?.type !== 'asset') this.error('Page du jukebox introuvable.');
      delete bundle['index.html'];
      this.emitFile({ type: 'asset', fileName: 'app.html', source: jukebox.source });
      const copie = (f: string) => this.emitFile({ type: 'asset', fileName: f, source: readFileSync('site/' + f) });
      copie('index.html');
      copie('moods.js');
      for (const f of readdirSync('site/img')) if (/\.(jpg|svg)$/.test(f)) copie('img/' + f);
    },
  },
});

/** Essai Apple Music : le serveur de développement signe un jeton de 12 h, valable sur cet ordinateur seulement. La clé reste dans prive/. */
const jetonApple = (): Plugin => ({
  name: 'jeton-apple',
  apply: 'serve',
  configureServer(s) {
    s.middlewares.use('/jeton-apple', (_, r) => {
      const kid = 'M4DUU48HS2', f = 'prive/cles/AuthKey_' + kid + '.p8';
      if (!existsSync(f)) { r.statusCode = 404; r.end(); return; }
      const b = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
      const corps = b({ alg: 'ES256', kid }) + '.' + b({ iss: '7689S9Z33Q', iat: t - 60, exp: t + 43200, origin: ['http://localhost:5173'] });
      r.setHeader('Cache-Control', 'no-store');
      r.end(corps + '.' + sign('sha256', Buffer.from(corps), { key: readFileSync(f), dsaEncoding: 'ieee-p1363' }).toString('base64url'));
    });
  },
});

// Deux constructions : le site (dist/) et l'app iPhone et Android (dist-app/, le jukebox seul, lu par Capacitor).
const app = process.env.CIBLE === 'app';

export default defineConfig({
  plugins: app ? [liens(), sansZoom()] : [liens(), contenusSite(), vitrine(), jetonApple()],
  define: { __CONTENUS__: JSON.stringify(C.index) },
  build: { target: 'es2020', chunkSizeWarningLimit: 1500, outDir: app ? 'dist-app' : 'dist' },
  server: { host: true },
});
