// Teste l'API des comptes sur une base PostgreSQL jetable, en mémoire : npm run test:api
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { createApp, type Mail } from './src/app.ts';
import { localDb } from './src/local.ts';

let bad = 0, n = 0;
const ok = (name: string, c: unknown, info: unknown = ''): void => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + name + (c ? '' : '  → ' + JSON.stringify(info))); };

const DAY = 86_400_000, SITE = { Origin: 'https://moodboxapp.com' }, NATIVE = { Origin: 'capacitor://localhost' };
let now = Date.now();
const mails: Mail[] = [], db = await localDb();
const app = createApp({ db, secret: 'x'.repeat(32), secure: true, origins: [SITE.Origin], mailDailyMax: 100, now: () => now, send: async (m) => { if (m.to === 'panne@test.fr') throw new Error('panne'); mails.push(m); } });

const call = async (method: string, path: string, body?: unknown, h: Record<string, string> = SITE, ip = '1.1.1.1') => {
  const r = await app.fetch(new Request('https://api.test' + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...h }, body: body ? JSON.stringify(body) : undefined }), ip);
  const t = await r.text();
  return { s: r.status, b: t ? JSON.parse(t) : null, c: r.headers.get('set-cookie') || '', h: r.headers };
};
const codeFor = (to: string): string => mails.filter((m) => m.to === to).pop()!.subject.slice(0, 6);
const other = (c: string): string => (c === '111111' ? '222222' : '111111');
const login = async (email: string, h: Record<string, string> = SITE, ip = '2.2.2.2') => {
  await call('POST', '/auth/start', { email }, h, ip);
  return call('POST', '/auth/verify', { email, code: codeFor(email) }, h, ip);
};
const cookieOf = (c: string) => ({ ...SITE, Cookie: c.split(';')[0] });

let r = await call('GET', '/nope'); ok('route inconnue', r.s === 404);
ok('e-mail invalide refusé', (await call('POST', '/auth/start', { email: 'pas-un-mail' })).s === 400);
ok('autre site refusé, sans CORS', await call('POST', '/auth/start', { email: 'a@test.fr' }, { Origin: 'https://exemple.com' }).then((x) => x.s === 403 && !x.h.get('access-control-allow-origin')));
r = await call('OPTIONS', '/sync'); ok('CORS du site avec cookie', r.s === 204 && r.h.get('access-control-allow-credentials') === 'true');
r = await call('OPTIONS', '/sync', undefined, NATIVE); ok('CORS de l’app sans cookie', r.h.get('access-control-allow-origin') === NATIVE.Origin && !r.h.get('access-control-allow-credentials'));
ok('sans session : 401', (await call('POST', '/sync', { since: 0, changes: [] })).s === 401);

r = await call('POST', '/auth/start', { email: ' A@Test.fr ' }); ok('code demandé', r.s === 200 && mails.length === 1, r);
ok('sans langue connue : e-mail en français', mails[0].subject.endsWith(' : ton code Mood Box') && /^\d{6} /.test(mails[0].subject), mails[0].subject);
const sujet = async (to: string, lang?: unknown, h: Record<string, string> = {}) => { await call('POST', '/auth/start', { email: to, lang }, { ...SITE, ...h }, '4.4.4.4'); const m = mails.filter((x) => x.to === to).pop()!; return m.subject.slice(6) + '|' + m.text + '|' + m.html; };
ok('langue de l’app : anglais', /^: your Mood Box code.*sign-in code: \d{6}[^]*10 minutes.*lang="en"/s.test(await sujet('en@test.fr', 'en', { 'Accept-Language': 'fr-FR' })));
ok('langue de l’app : espagnol', /^: tu código de Mood Box.*lang="es"/s.test(await sujet('es@test.fr', 'es')));
ok('app 1.2 (sans langue) : celle du téléphone', /your Mood Box code/.test(await sujet('nav@test.fr', undefined, { 'Accept-Language': 'de-DE, en-GB;q=0.8, fr;q=0.5' })));
ok('langue inconnue ou piégée : français, rien n’est recopié', await sujet('x@test.fr', '<b>').then((x) => /ton code Mood Box/.test(x) && !x.includes('<b>')));
const avant = mails.length;
ok('redemandé dans la minute : accepté, sans second e-mail', (await call('POST', '/auth/start', { email: 'a@test.fr' })).s === 200 && mails.length === avant);
ok('panne d’envoi signalée', (await call('POST', '/auth/start', { email: 'panne@test.fr' })).b.error === 'mail_failed');
ok('après une panne, nouvel essai possible tout de suite', (await call('POST', '/auth/start', { email: 'panne@test.fr' })).b.error === 'mail_failed');
const code = codeFor('a@test.fr');
ok('mauvais code refusé', (await call('POST', '/auth/verify', { email: 'a@test.fr', code: other(code) })).b.error === 'bad_code');
const race = await Promise.all([1, 2, 3].map(() => call('POST', '/auth/verify', { email: 'a@test.fr', code })));
ok('code à usage unique, même en simultané', race.filter((x) => x.s === 200).length === 1, race.map((x) => x.s));
const web = race.find((x) => x.s === 200)!, W = cookieOf(web.c);
ok('cookie HttpOnly, Secure, SameSite, et pas de jeton dans la réponse', /HttpOnly/.test(web.c) && /Secure/.test(web.c) && /SameSite=Lax/.test(web.c) && !web.b.token, web);

await call('POST', '/auth/start', { email: 'b@test.fr' });
for (let i = 0; i < 5; i++) await call('POST', '/auth/verify', { email: 'b@test.fr', code: other(codeFor('b@test.fr')) });
ok('bon code refusé après 5 erreurs', (await call('POST', '/auth/verify', { email: 'b@test.fr', code: codeFor('b@test.fr') })).b.error === 'code_expired');
await call('POST', '/auth/start', { email: 'e@test.fr' }); now += 11 * 60_000;
ok('code expiré après 10 minutes', (await call('POST', '/auth/verify', { email: 'e@test.fr', code: codeFor('e@test.fr') })).b.error === 'code_expired');
const many = await Promise.all(Array.from({ length: 14 }, (_, i) => call('POST', '/auth/start', { email: 'm' + i + '@test.fr' }, SITE, '9.9.9.9')));
ok('10 demandes par heure et par adresse IP', many.filter((x) => x.s === 200).length === 10, many.map((x) => x.s));

let envois = 0;
for (let i = 0; i < 7; i++) { now += 61_000; if ((await call('POST', '/auth/start', { email: 'f@test.fr' }, SITE, '8.8.8.8')).s === 200) envois++; }
ok('toujours 5 e-mails par heure au plus pour une adresse', envois === 5 && mails.filter((m) => m.to === 'f@test.fr').length === 5, envois);

r = await login('c@test.fr', NATIVE); ok('app : jeton renvoyé, sans cookie', r.b.token?.length === 64 && !r.c, r);
const C = { ...NATIVE, Authorization: 'Bearer ' + r.b.token };

const fav = (ref: string, t: number, x = 0, k = 't') => ({ k, r: ref, d: null, t, x });
r = await call('POST', '/sync', { since: 0, changes: [fav('aaa', now - 5000), fav('reveil', now - 5000, 0, 'm'), { k: 's', r: 'skin', d: 'club', t: now - 5000, x: 0 }] }, W);
ok('écriture et retour', r.s === 200 && r.b.rev === 1 && r.b.items.length === 3 && r.b.items.find((i: any) => i.k === 's').d === 'club' && typeof r.b.items[0].t === 'number', r.b);
ok('cookie du site renouvelé à chaque visite', r.c.startsWith('mb_session=') && r.c.includes('Max-Age=15552000'), r.c);
r = await call('POST', '/sync', { since: 1, changes: [] }, W); ok('rien de neuf : liste vide', r.b.items.length === 0 && r.b.rev === 1, r.b);
r = await call('POST', '/sync', { since: 1, changes: [fav('aaa', now - 9000, 1)] }, W); ok('modification plus ancienne ignorée', r.b.items.length === 0, r.b);
r = await call('POST', '/sync', { since: 1, changes: [fav('aaa', now - 1000, 1)] }, W); ok('retrait plus récent appliqué', r.b.items.length === 1 && r.b.items[0].x === 1, r.b);
r = await call('POST', '/sync', { since: 0, changes: [fav('zzz', now + 9e9)] }, W); ok('horloge en avance ramenée à maintenant', r.b.items.find((i: any) => i.r === 'zzz').t <= now, r.b);
r = await call('POST', '/sync', { since: 0, changes: [fav('dbl', now - 9, 1), fav('dbl', now - 5)] }, W); ok('doublon dans un envoi : le plus récent gagne', r.s === 200 && r.b.items.find((i: any) => i.r === 'dbl').x === 0, r.b);
r = await call('POST', '/sync', { since: 0, changes: Array.from({ length: 40 }, (_, i) => fav('p' + i, now - i, 0, 'p')) }, W);
ok('30 écoutes gardées, les plus récentes', r.b.items.filter((i: any) => i.k === 'p').length === 30 && r.b.items.some((i: any) => i.r === 'p0') && !r.b.items.some((i: any) => i.r === 'p39'), r.b.items.length);
const par = await Promise.all([1, 2, 3, 4].map((i) => call('POST', '/sync', { since: 0, changes: [fav('par' + i, now)] }, W)));
ok('envois simultanés : numéros tous différents', new Set(par.map((x) => x.b.rev)).size === 4, par.map((x) => x.b.rev));
ok('donnée malformée refusée', (await call('POST', '/sync', { since: 0, changes: [{ k: 'z', r: '../x', t: 1 }] }, W)).s === 400);
r = await call('POST', '/sync', { since: 0, changes: [] }, C); ok('les comptes sont étanches', r.b.items.length === 0 && r.b.email === 'c@test.fr', r.b);

r = await call('GET', '/account/export', undefined, W); ok('export complet, sans les éléments retirés', r.b.compte.email === 'a@test.fr' && r.b.elements.length === 38 && !r.b.elements.some((e: any) => e.reference === 'aaa'), r.b?.elements?.length);
await call('POST', '/auth/logout', {}, C); ok('déconnexion effective', (await call('POST', '/sync', { since: 0, changes: [] }, C)).s === 401);
ok('suppression du compte', (await call('DELETE', '/account', undefined, W)).s === 200);
ok('session morte après suppression', (await call('GET', '/account/export', undefined, W)).s === 401);
const left = (await db.q("SELECT (SELECT COUNT(*)::int FROM users WHERE email = 'a@test.fr') u, (SELECT COUNT(*)::int FROM items) i, (SELECT COUNT(*)::int FROM hits WHERE k LIKE '%@%') h")).rows[0];
ok('plus aucune trace en base, et pas d’e-mail en clair dans les limites', !left.u && !left.i && !left.h, left);

/* Ménage et comptes inactifs */
const D = cookieOf((await login('d@test.fr', SITE, '3.3.3.3')).c), sent = mails.length;
now += 690 * DAY; await call('POST', '/', {}, {}); ok('690 jours : pas encore de rappel', mails.length === sent + 0 || !mails.slice(sent).some((m) => m.to === 'd@test.fr'));
ok('session périmée après 180 jours', (await call('POST', '/sync', { since: 0, changes: [] }, D)).s === 401);
now += 11 * DAY; await call('POST', '/', {}, {}); await call('POST', '/', {}, {});
ok('rappel dans les trois langues', ['compte Mood Box', 'account', 'cuenta'].every((x) => mails.filter((m) => m.to === 'd@test.fr').pop()!.text.includes(x)));
ok('701 jours : un seul rappel', mails.slice(sent).filter((m) => m.to === 'd@test.fr').length === 1);
now += 31 * DAY; await call('POST', '/', {}, {});
ok('30 jours après le rappel : compte supprimé', !(await db.q("SELECT 1 FROM users WHERE email = 'd@test.fr'")).rows.length);
const rest = (await db.q('SELECT (SELECT COUNT(*)::int FROM hits) h, (SELECT COUNT(*)::int FROM login_codes) c, (SELECT COUNT(*)::int FROM sessions) s')).rows[0];
ok('codes, limites et sessions périmés effacés', !rest.h && !rest.c && !rest.s, rest);

/* Point d'entrée Scaleway : paquet livré, vrai pilote PostgreSQL, envoi intercepté */
const lite = new PGlite();
await lite.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const srv = new PGLiteSocketServer({ db: lite, port: 54329, host: '127.0.0.1' });
await srv.start();
Object.assign(process.env, { DATABASE_URL: 'postgres://postgres@127.0.0.1:54329/postgres', PGPASSWORD: 'postgres', AUTH_SECRET: 'y'.repeat(32), SITE_ORIGINS: SITE.Origin + ',https://www.moodboxapp.com', EMAIL_FROM: 'connexion@moodboxapp.com', TEM_KEY: 'cle', TEM_PROJECT: 'projet' });
let out: any = null;
globalThis.fetch = (async (u: string, o: any) => { out = { u, h: o.headers, b: JSON.parse(o.body) }; return new Response('{}'); }) as unknown as typeof fetch;
const { createRequire } = await import('node:module');
const { handle } = createRequire(import.meta.url)('./dist/handler.js');
const ev = (httpMethod: string, path: string, body?: unknown, headers: Record<string, string> = {}) => handle({ httpMethod, path, headers: { origin: SITE.Origin, 'content-type': 'application/json', 'X-Envoy-External-Address': '5.5.5.5', ...headers }, body: body ? JSON.stringify(body) : '' });
let e = await ev('POST', '/auth/start', { email: 'z@test.fr' });
ok('Scaleway : e-mail envoyé par TEM Paris', e.statusCode === 200 && out?.u.includes('/regions/fr-par/') && out.b.to[0].email === 'z@test.fr' && out.h['X-Auth-Token'] === 'cle', { e, out });
e = await ev('POST', '/auth/verify', { email: 'z@test.fr', code: out.b.subject.slice(0, 6) });
ok('Scaleway : connexion', e.statusCode === 200 && /mb_session=/.test(e.headers['set-cookie']), e);
e = await ev('POST', '/sync', { since: 0, changes: [fav('q', Date.now())] }, { cookie: e.headers['set-cookie'].split(';')[0] });
ok('Scaleway : synchronisation', e.statusCode === 200 && JSON.parse(e.body).items.length === 1, e);
const last = async (n: number, h: (i: number) => Record<string, string>) => { let r; for (let i = 0; i < n; i++) r = await ev('POST', '/auth/verify', { email: 'ip@test.fr', code: '000000' }, h(i)); return r.statusCode; };
ok('Scaleway : X-Forwarded-For falsifié ne contourne pas la limite', await last(31, (i) => ({ 'X-Envoy-External-Address': '6.6.6.6', 'X-Forwarded-For': '1.2.3.' + i })) === 429);
ok('Scaleway : une autre adresse garde sa propre limite', await last(1, () => ({ 'X-Envoy-External-Address': '6.6.6.7' })) === 400);
ok('Scaleway : IPv6 limitée par abonné (/64)', await last(31, (i) => ({ 'X-Envoy-External-Address': i % 2 ? '2001:db8:0:7::' + i : '2001:0db8:0000:0007:1:2:3:' + i })) === 429);
ok('Scaleway : un autre abonné IPv6 passe', await last(1, () => ({ 'X-Envoy-External-Address': '2001:db8:0:8::1' })) === 400);
ok('Scaleway : ménage par le déclencheur', (await handle({ body: '{}' })).statusCode === 200);

console.log(n - bad + '/' + n + ' tests réussis');
process.exit(bad ? 1 : 0);
