// Vérifie les contenus envoyés à l'app sans nouvelle version (npm run check:contenus, après npm run build) :
// l'app, simulée, lit dist/contenus.json et ses fichiers, puis des versions modifiées, abîmées, hostiles ou absentes.
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const lire = (f) => readFileSync('dist/' + f, 'utf8'), INDEX = JSON.parse(lire('contenus.json'));
const dir = mkdtempSync(join(tmpdir(), 'moodbox-contenus-')), out = join(dir, 'x.mjs');
await build({
  stdin: { contents: `export * from './src/core/contenus'; export { empreinte } from './src/core/cle'; export { items } from './src/core/constants'; export { setLang } from './src/core/i18n';
export { HISTOIRES } from './src/data/histoires'; export { ANNIVERSAIRES } from './src/data/anniversaires'; export { QUESTIONS } from './src/data/quiz'; export * as Q from './src/core/quiz'; export * as V from './src/core/vinyles'; export * as H from './src/core/histoires'; export { profile } from './src/core/profile';`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, format: 'esm', outfile: out, define: { __CONTENUS__: JSON.stringify(INDEX), 'import.meta.env.VITE_API_BASE': '""' },
  plugins: [{ name: 'natif', setup(b) { b.onLoad({ filter: /src\/core\/native\.ts$/ }, () => ({ contents: `export const isNative = () => true; export const WEB_URL = 'https://site/';`, loader: 'ts' })); } }],
});

let site = {}, demandes = [], n = 0;
const memoire = new Map();
globalThis.localStorage = { getItem: (k) => memoire.get(k) ?? null, setItem: (k, v) => { memoire.set(k, v); }, removeItem: (k) => { memoire.delete(k); } };
globalThis.addEventListener = () => {};
globalThis.document = { documentElement: {}, querySelectorAll: () => [] };
globalThis.fetch = async (u) => { const f = u.replace('https://site/', ''); demandes.push(f); if (site === null) throw new Error('hors ligne'); return f in site ? new Response(site[f]) : new Response('', { status: 404 }); };
/** Un démarrage de l'app : modules neufs, même stockage. */
const app = async () => { const a = await import(pathToFileURL(out).href + '?' + ++n); a.loadContenus(); a.H.loadHistoires(); demandes = []; return a; };
/** 13 h ont passé : l'app redemande. */
const plusTard = () => { const g = JSON.parse(memoire.get('moodbox-contenus')); g.t -= 13 * 3600e3; memoire.set('moodbox-contenus', JSON.stringify(g)); };

const e = (await app()).empreinte;
const histoires = JSON.parse(lire('contenus/' + INDEX.h + '.json')), annivs = JSON.parse(lire('contenus/' + INDEX.a + '.json')), questions = JSON.parse(lire('contenus/' + INDEX.q + '.json')), funk = JSON.parse(lire('contenus/' + INDEX.m.funk + '.json'));
/** Site avec ces contenus à la place de ceux livrés. */
const publie = ({ h, a, q, m = {}, v = 1 } = {}) => {
  const x = { ...INDEX, v, m: { ...INDEX.m } }, s = {}, range = (o) => { const t = typeof o === 'string' ? o : JSON.stringify(o), k = e(t); s['contenus/' + k + '.json'] = t; return k; };
  if (h) x.h = range(h);
  if (a) x.a = range(a);
  if (q) x.q = range(q);
  for (const [id, o] of Object.entries(m)) x.m[id] = range(o);
  s['contenus.json'] = JSON.stringify(x);
  site = s;
};
const copie = (x) => structuredClone(x), neuve = copie(histoires[0]);
neuve.h.id = 'essai'; neuve.h.title = 'Essai'; neuve.h.pages[1].art = 'platine'; neuve.en.title = 'Test';

const essais = {
  async 'rien de nouveau : seul l’index est lu, puis plus rien pendant 12 h'() {
    publie(); const a = await app();
    assert.equal(await a.majContenus(), false); assert.deepEqual(demandes, ['contenus.json']);
    await a.majContenus(); assert.equal(demandes.length, 1);
  },
  async 'histoire ajoutée : visible tout de suite, traduite, et au démarrage hors ligne'() {
    publie({ h: [neuve, ...histoires] }); let a = await app();
    assert.equal(await a.majContenus(), true); assert.equal(a.HISTOIRES.length, histoires.length + 1);
    site = null; a = await app(); assert.equal(a.HISTOIRES[0].title, 'Essai'); a.setLang('en'); assert.equal(a.HISTOIRES[0].title, 'Test'); a.setLang('fr'); assert.equal(a.HISTOIRES[0].title, 'Essai');
  },
  async 'histoire retirée alors qu’elle est affichée : une autre prend sa place'() {
    publie({ h: [neuve] }); let a = await app(); await a.majContenus(); a.H.histoiresChangees(); assert.equal(a.H.histoireDuJour().id, 'essai');
    plusTard(); publie(); a = await app(); assert.equal(await a.majContenus(), true); a.H.histoiresChangees();
    assert.equal(a.HISTOIRES.length, histoires.length); assert.ok(a.H.histoireDuJour().title); assert.ok(a.H.programme(30).every((x) => x.h));
  },
  async 'artiste retiré des anniversaires'() {
    publie({ a: annivs.slice(1) }); const a = await app(); await a.majContenus(); assert.ok(!a.ANNIVERSAIRES.some((x) => x.nom === annivs[0].nom)); assert.equal(a.ANNIVERSAIRES.length, annivs.length - 1);
  },
  async 'histoires : un ordre par appareil, ses styles d’abord, stable après relance, carte et notifications d’accord'() {
    const ordres = new Set(), premieres = new Set();
    for (let i = 0; i < 40; i++) {
      memoire.clear(); let a = await app(); a.profile.tastes = ['Rock', 'Disco'];
      const une = a.H.histoireDuJour(), suite = a.H.programme(32).map((x) => x.h.id), aimees = a.HISTOIRES.filter((h) => a.profile.tastes.includes(h.style)).map((h) => h.id);
      const tout = [une.id, ...suite]; assert.equal(new Set(tout).size, a.HISTOIRES.length);
      assert.deepEqual(tout.slice(0, aimees.length).sort(), aimees.sort());
      a = await app(); a.profile.tastes = ['Rock', 'Disco']; assert.equal(a.H.histoireDuJour().id, une.id); assert.deepEqual(a.H.programme(32).map((x) => x.h.id), suite);
      const t = a.H.programme(1)[0].t + 1000; assert.equal(a.H.histoireDuJour(t).id, suite[0]);
      ordres.add(tout.join()); memoire.clear(); a = await app(); a.profile.tastes = []; premieres.add(a.H.histoireDuJour().id);
    }
    assert.ok(ordres.size > 35 && premieres.size > 12, ordres.size + ' ordres, ' + premieres.size + ' premières');
    memoire.clear(); memoire.set('moodbox-histoires', JSON.stringify({ n: 1, at: [540, 780, 1140], etat: { id: 'take-five', t: Date.now(), vues: ['take-five'] } }));
    const a = await app(); assert.equal(a.H.histoireDuJour().id, 'take-five'); assert.ok(JSON.parse(memoire.get('moodbox-histoires')).graine); memoire.clear();
  },
  async 'mood modifié : au démarrage suivant, liens Spotify gardés, histoires et anniversaires intacts'() {
    const m = copie(funk); m.tracks.push(m.tracks.shift()); m.tracks[99] = { title: 'Titre neuf', artist: 'Essai' }; m.mots.fr[1] = 'Nouvelle phrase'; m.mots.en[1] = 'New line';
    publie({ m: { funk: m } }); let a = await app(); const avant = a.items.find((x) => x.id === 'funk').tracks[1];
    await a.majContenus(); assert.equal(a.items.find((x) => x.id === 'funk').tracks[1], avant); assert.equal(demandes.length, 2);
    a = await app(); const f = a.items.find((x) => x.id === 'funk'); assert.equal(f.tracks[99].title, 'Titre neuf'); assert.equal(f.desc, 'Nouvelle phrase'); assert.equal(f.tracks[0].sp, avant.sp); assert.equal(f.tracks.length, 100);
    a.setLang('en'); assert.equal(f.desc, 'New line');
    plusTard(); publie(); a = await app(); await a.majContenus(); a = await app(); assert.equal(a.items.find((x) => x.id === 'funk').desc, funk.mots.fr[1]);
  },
  async 'dessin, style ou morceau inconnu : seule cette histoire attend'() {
    const l = ['art', 'style', 'track'].map((q) => { const x = copie(neuve); x.h.id = 'x-' + q; if (q === 'art') x.h.pages[1].art = 'constructor'; else x.h[q] = 'Inconnu'; return x; });
    publie({ h: [...l, ...histoires] }); const a = await app(); await a.majContenus(); assert.equal(a.HISTOIRES.length, histoires.length);
  },
  async 'contenu hostile : balises, couleurs et adresses refusées'() {
    const x = copie(neuve), y = copie(neuve), m = copie(funk); x.h.title = '<img src=x onerror=alert(1)>'; y.h.pages[0].bg = 'red;background:url(//x)'; m.url = 'javascript:alert(1)';
    publie({ h: [x, y], a: [{ ...annivs[0], nom: '<b>x</b>' }], m: { funk: m } }); let a = await app(); await a.majContenus(); a = await app();
    assert.equal(a.HISTOIRES.length, histoires.length); assert.equal(a.ANNIVERSAIRES.length, annivs.length); assert.equal(a.items.find((z) => z.id === 'funk').url, funk.url);
  },
  async 'fichier coupé, page d’erreur, format futur, hors ligne : l’app garde ses contenus et réessaie'() {
    for (const casse of [
      () => { publie({ h: [neuve] }); for (const k in site) if (k !== 'contenus.json') site[k] = site[k].slice(0, 200); },
      () => { publie(); site['contenus.json'] = '<!doctype html>'; },
      () => { publie({ h: [neuve], v: 2 }); }, () => { site = {}; }, () => { site = null; },
      () => { publie({ h: [] }); }, () => { publie({ h: 'null', a: '{"a":1}' }); }]) {
      memoire.clear(); casse(); const a = await app(); assert.equal(await a.majContenus(), false); assert.equal(a.HISTOIRES.length, histoires.length); assert.equal(a.ANNIVERSAIRES.length, annivs.length);
    }
    memoire.clear(); site = null; const a = await app(); await a.majContenus(); publie({ h: [neuve] }); assert.equal(await a.majContenus(), true);
  },
  async 'question ajoutée, traduite ; hostile ou au dessin inconnu : écartée'() {
    const x = copie(questions[0]), y = copie(x), z = copie(x), w = copie(x); x.id = 'essai'; x.fr[0] = 'Question neuve ?'; y.id = 'y'; y.en[1] = '<b>x</b>'; z.id = 'z'; z.art = 'inconnu'; w.id = 'w'; w.r = 3;
    publie({ q: [x, y, z, w, ...questions] }); let a = await app(); assert.equal(await a.majContenus(), true); assert.equal(a.QUESTIONS.length, questions.length + 1);
    site = null; a = await app(); assert.equal(a.QUESTIONS[0].fr[0], 'Question neuve ?'); assert.equal(a.QUESTIONS.length, questions.length + 1);
  },
  async 'quiz : trois histoires différentes, aucune question revue avant la fin, reprise en route, un vinyle par jour'() {
    const Vraie = Date; let jours = 0; const heure = () => Vraie.now() + jours * 864e5;
    globalThis.Date = class extends Vraie { constructor(...x) { super(...(x.length ? x : [heure()])); } static now() { return heure(); } };
    try {
      publie(); let a = await app(); const vues = []; assert.equal(a.V.nbVinyles(), 0);
      for (; jours < 110; jours++) {
        a = await app(); assert.ok(!a.Q.quizFait());
        const l = a.Q.questionsDuJour(); assert.equal(new Set(l.map((q) => q.h)).size, 3); const duJour = a.H.histoireDuJour().id;
        // Les deux questions de cette histoire ont pu déjà passer un autre jour.
        if (jours < 10 && a.QUESTIONS.some((q) => q.h === duJour && !vues.includes(q.id))) assert.equal(l[0].h, duJour);
        if (jours < 20) vues.push(...l.map((q) => q.id));
        a.Q.repond(jours % 2 ? l[0].r : (l[0].r + 1) % 3);
        a = await app(); assert.deepEqual(a.Q.questionsDuJour().map((q) => q.id), l.map((q) => q.id)); assert.equal(a.Q.reponses().length, 1); // app fermée en route
        a.Q.repond(l[1].r); a.Q.repond(l[2].r); a.Q.repond(0); assert.equal(a.Q.reponses().length, 3);
        const g = a.Q.termine(); assert.equal(g.bonnes, jours % 2 ? 3 : 2); assert.equal(g.dore, !!(jours % 2)); assert.equal(g.neuf, jours < 60); assert.equal(a.V.nbVinyles(), Math.min(60, jours + 1)); assert.ok(g.mood >= 0);
        if (jours === 2) assert.deepEqual(g.logos.map((x) => x.id), ['papier']); if (jours === 14) assert.deepEqual(g.logos.map((x) => x.id), ['veilleuse']);
        if (jours === 59) assert.deepEqual(g.logos.map((x) => x.id), ['or']);
        assert.ok(a.Q.quizFait());
      }
      assert.ok(new Set(vues).size >= 58, new Set(vues).size + ' questions différentes sur 60');
      assert.ok(a.V.LOGOS.every(a.V.estOuvert)); assert.equal(a.V.prochain(), null); assert.equal(a.V.gagne().neuf, false); assert.equal(a.V.gagneGeste('mood'), null);
      a.V.choisitVinyle(42); assert.equal(a.V.vinyleChoisi(), 42);
    } finally { globalThis.Date = Vraie; }
  },
  async 'partages : un vinyle par jour et par sorte, Instagram une seule fois, écouter ne rapporte rien'() {
    const Vraie = Date; let jours = 0;
    globalThis.Date = class extends Vraie { constructor(...x) { super(...(x.length ? x : [Vraie.now() + jours * 864e5])); } static now() { return Vraie.now() + jours * 864e5; } };
    try {
      publie(); let a = await app(); assert.equal(a.V.vinyleChoisi(), null);
      const vus = ['histoire', 'anniv', 'mood', 'insta'].map((g) => { const x = a.V.gagneGeste(g); assert.ok(x.neuf && !x.dore); assert.equal(a.V.gagneGeste(g), null); return x.v; });
      assert.equal(new Set(vus).size, 4); assert.equal(a.V.vinyleChoisi(), vus[3]); assert.equal(a.V.prochain().lot.id, 'signal');
      jours = 1; a = await app(); assert.equal(a.V.nbVinyles(), 4); assert.ok(a.V.gagneGeste('mood')); assert.equal(a.V.gagneGeste('insta'), null); assert.equal(a.V.nbVinyles(), 5);
      a.V.choisitVinyle(59); assert.notEqual(a.V.vinyleChoisi(), 59);
    } finally { globalThis.Date = Vraie; }
  },
  async 'stockage abîmé ou d’une ancienne version de l’app : ignoré'() {
    publie({ h: [neuve] }); let a = await app(); await a.majContenus(); const g = JSON.parse(memoire.get('moodbox-contenus'));
    for (const x of [{ ...g, b: 'autre' }, { ...g, h: { ...g.h, s: g.h.s + ' ' } }, { ...g, m: null }, [], 'x']) { memoire.set('moodbox-contenus', JSON.stringify(x)); a = await app(); assert.equal(a.HISTOIRES.length, histoires.length); }
    memoire.set('moodbox-contenus', '{'); a = await app(); assert.equal(a.HISTOIRES.length, histoires.length);
  },
};

let ko = 0;
for (const [nom, f] of Object.entries(essais)) {
  memoire.clear();
  try { await f(); console.log('✓ ' + nom); } catch (x) { ko++; console.log('✗ ' + nom + '\n  ' + (x.stack || x).split('\n').slice(0, 4).join('\n  ')); }
}
rmSync(dir, { recursive: true });
console.log(ko ? ko + ' essai(s) raté(s)' : Object.keys(essais).length + '/' + Object.keys(essais).length + ' essais réussis');
process.exit(ko ? 1 : 0);
