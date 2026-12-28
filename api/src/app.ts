/**
 * API des comptes Mood Box, indépendante de l'hébergeur : reçoit une Request, rend une Response.
 *
 *   POST   /auth/start      { email, lang }      envoie un code à 6 chiffres (fr, en, es)
 *   POST   /auth/verify     { email, code }      ouvre la session (crée le compte au besoin)
 *   POST   /auth/logout
 *   POST   /sync            { since, changes }   envoie et reçoit les modifications
 *   GET    /account/export
 *   DELETE /account
 *   POST   /                                     ménage quotidien (déclencheur horaire)
 *
 * Site : cookie HttpOnly. App iOS / Android : jeton « Authorization: Bearer ».
 */
import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';

export interface Result { rows: Record<string, any>[]; count: number }
export interface Query { q(sql: string, args?: unknown[]): Promise<Result> }
export interface Db extends Query { tx<T>(fn: (c: Query) => Promise<T>): Promise<T> }
export interface Mail { to: string; subject: string; text: string; html: string }

export interface Config {
  db: Db;
  send: (m: Mail) => Promise<void>;
  /** Hache les codes et les clés de limitation. */
  secret: string;
  /** Adresses du site autorisées à utiliser le cookie. */
  origins: string[];
  mailDailyMax: number;
  /** Cookie « Secure » (faux en local, sans HTTPS). */
  secure: boolean;
  now?: () => number;
}

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const CODE_TTL = 10 * MIN;
const MAX_TRIES = 5;
const SESSION_TTL = 180 * DAY;
const INACTIVE_WARN = 700 * DAY; // environ 23 mois
const MAX_CHANGES = 300;
const MAX_ITEMS = 6000;
const MAX_PLAYED = 30;
const NATIVE_ORIGINS = ['capacitor://localhost', 'https://localhost'];

class Fail extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string) { super(code); this.status = status; this.code = code; }
}

const sha256 = (s: string): string => createHash('sha256').update(s).digest('hex');
const same = (a: string, b: string): boolean => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

function json(body: unknown, headers: Record<string, string> = {}, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) throw new Fail(415, 'json_only');
  const s = await req.text();
  if (s.length > 1_500_000) throw new Fail(413, 'too_big');
  try {
    const v = JSON.parse(s);
    if (v && typeof v === 'object' && !Array.isArray(v)) return v;
  } catch { /* plus bas */ }
  throw new Fail(400, 'bad_request');
}

function readEmail(v: unknown): string {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (e.length > 254 || !/^[^\s@<>",;:\\()[\]\0]+@[^\s@<>",;:\\()[\]\0]+\.[a-z0-9-]{2,}$/.test(e)) throw new Fail(400, 'bad_email');
  return e;
}

/* ---------- E-mails ---------- */

const mailHtml = (body: string): string =>
  '<div style="background:#131116;padding:32px 16px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#F3EEE6"><div style="max-width:440px;margin:0 auto">' +
  '<p style="font-size:20px;font-weight:700;margin:0 0 24px">mood box</p>' + body + '</div></div>';

type Lang = 'fr' | 'en' | 'es';

/** Sujet (le code d'abord : il se lit dans la notification), phrase d'introduction, suite. */
const CODE: Record<Lang, [string, string, string]> = {
  fr: ['ton code Mood Box', 'Ton code de connexion Mood Box :', 'Il est valable 10 minutes. Si tu n’as rien demandé, ignore cet e-mail.'],
  en: ['your Mood Box code', 'Your Mood Box sign-in code:', 'It is valid for 10 minutes. If you didn’t ask for it, ignore this email.'],
  es: ['tu código de Mood Box', 'Tu código de acceso a Mood Box:', 'Es válido durante 10 minutos. Si no lo has pedido, ignora este e-mail.'],
};

/** Langue de l'app si elle l'envoie, sinon première langue connue du navigateur (site ouvert depuis longtemps, app 1.2), sinon français. */
function mailLang(v: unknown, accept: string | null): Lang {
  const known = (x: unknown): x is Lang => x === 'fr' || x === 'en' || x === 'es';
  return known(v) ? v : (accept || '').split(',').map((x) => x.trim().slice(0, 2).toLowerCase()).find(known) ?? 'fr';
}

const codeMail = (to: string, code: string, l: Lang): Mail => {
  const [subject, intro, note] = CODE[l];
  return {
    to,
    subject: code + (l === 'fr' ? ' : ' : ': ') + subject,
    text: intro + ' ' + code + '\n\n' + note,
    html: mailHtml('<div lang="' + l + '"><p style="font-size:16px;margin:0 0 16px">' + intro + '</p><p style="font-size:36px;font-weight:700;letter-spacing:8px;margin:0 0 16px">' + code +
      '</p><p style="font-size:14px;color:#A59EA8;margin:0">' + note + '</p></div>'),
  };
};

/** Rappel avant suppression, dans les trois langues : celle du compte n'est pas connue du serveur. */
const WARN_SUBJECT = 'Mood Box : ton compte va être supprimé / your account will be deleted / tu cuenta se eliminará';
const WARN: [Lang, string][] = [
  ['fr', 'Tu n’as pas ouvert ton compte Mood Box depuis presque deux ans. Sans connexion de ta part, il sera supprimé dans 30 jours avec tes favoris et tes mixes. Pour le garder, connecte-toi sur https://moodboxapp.com/app.'],
  ['en', 'You haven’t opened your Mood Box account for almost two years. If you don’t sign in, it will be deleted in 30 days, along with your favourites and mixes. To keep it, sign in at https://moodboxapp.com/app.'],
  ['es', 'Hace casi dos años que no abres tu cuenta de Mood Box. Si no entras, se eliminará en 30 días, junto con tus favoritos y tus mixes. Para conservarla, entra en https://moodboxapp.com/app.'],
];

/* ---------- Éléments synchronisés ---------- */

interface Row { k: string; r: string; d: string | null; t: number; x: 0 | 1 }

function readChanges(v: unknown, now: number): Row[] {
  if (!Array.isArray(v) || v.length > MAX_CHANGES) throw new Fail(400, 'bad_request');
  const out = new Map<string, Row>();
  for (const c of v) {
    const { k, r, d, t, x } = (c || {}) as Record<string, unknown>;
    if (typeof k !== 'string' || !/^[mtpxs]$/.test(k) || typeof r !== 'string' || !/^[\w-]{1,40}$/.test(r) || typeof t !== 'number' || !Number.isFinite(t) || t < 0) throw new Fail(400, 'bad_request');
    if (d != null && (typeof d !== 'string' || d.length > 4000 || d.includes('\0'))) throw new Fail(400, 'bad_request');
    // Une horloge en avance ne doit pas bloquer les modifications suivantes.
    const row: Row = { k, r, d: x ? null : (d as string) ?? null, t: Math.min(Math.floor(t), now), x: x ? 1 : 0 };
    const prev = out.get(k + ':' + r);
    if (!prev || row.t >= prev.t) out.set(k + ':' + r, row);
  }
  return [...out.values()];
}

/* ---------- Application ---------- */

export function createApp(cfg: Config): { fetch: (req: Request, ip: string) => Promise<Response>; clean: () => Promise<void> } {
  const { db } = cfg, clock = cfg.now || Date.now;
  if (cfg.secret.length < 32) throw new Error('AUTH_SECRET manquant ou trop court');
  const hmac = (s: string): string => createHmac('sha256', cfg.secret).update(s).digest('hex');

  /** Compte une demande et refuse au-delà de max sur la période. */
  async function limit(name: string, max: number, period: number): Promise<void> {
    const k = hmac('hit:' + name), now = clock();
    const ok = await db.tx(async (c) => {
      await c.q('SELECT pg_advisory_xact_lock(hashtext($1))', [k]); // une demande à la fois par clé
      const n = (await c.q('SELECT COUNT(*)::int AS n FROM hits WHERE k = $1 AND at > $2', [k, now - period])).rows[0].n;
      if (n >= max) return false;
      await c.q('INSERT INTO hits (k, at) VALUES ($1, $2)', [k, now]);
      return true;
    });
    if (!ok) throw new Fail(429, 'slow_down');
  }

  const cookie = (value: string, maxAge: number): string =>
    'mb_session=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (cfg.secure ? '; Secure' : '');

  /** Jeton et origine : l'app envoie un jeton, le site un cookie. */
  function tokenOf(req: Request): { tok: string; web: boolean } {
    const b = (req.headers.get('Authorization') || '').match(/^Bearer ([0-9a-f]{64})$/);
    if (b) return { tok: b[1], web: false };
    return { tok: (req.headers.get('Cookie') || '').match(/(?:^|;\s*)mb_session=([0-9a-f]{64})/)?.[1] || '', web: true };
  }

  interface User { id: string; email: string; created: number; renew: Record<string, string> }

  async function auth(req: Request): Promise<User> {
    const { tok, web } = tokenOf(req);
    if (!tok) throw new Fail(401, 'signed_out');
    const h = sha256(tok), now = clock();
    const u = (await db.q('SELECT u.id, u.email, u.created::float8 AS created, s.seen::float8 AS seen FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = $1 AND s.seen > $2', [h, now - SESSION_TTL])).rows[0];
    if (!u) throw new Fail(401, 'signed_out');
    // Une écriture par jour au plus : prolonge la session et marque le compte actif.
    if (now - u.seen > DAY) {
      await db.q('UPDATE sessions SET seen = $1 WHERE hash = $2', [now, h]);
      await db.q('UPDATE users SET seen = $1, warned = 0 WHERE id = $2', [now, u.id]);
    }
    // Safari limite ce cookie à 7 jours (API chez un autre hébergeur que le site) : on le renouvelle à chaque visite.
    return { id: u.id, email: u.email, created: u.created, renew: web ? { 'Set-Cookie': cookie(tok, SESSION_TTL / 1000) } : {} };
  }

  async function start(req: Request, ip: string): Promise<Response> {
    const b = await readJson(req), email = readEmail(b.email);
    await limit('ip:' + ip, 10, HOUR);
    // Redemandé dans la minute : le code qui vient de partir sert encore. On ouvre l'écran du code au lieu de refuser, sans second e-mail.
    if ((await db.q('SELECT 1 FROM login_codes WHERE email = $1 AND expires > $2 AND tries < $3', [email, clock() + CODE_TTL - MIN, MAX_TRIES])).rows.length) return json({ ok: true });
    await limit('mail-min:' + email, 1, MIN);
    await limit('mail:' + email, 5, HOUR);
    await limit('all', cfg.mailDailyMax, DAY);
    const code = String(randomInt(1_000_000)).padStart(6, '0');
    await db.q('INSERT INTO login_codes (email, hash, expires, tries) VALUES ($1, $2, $3, 0) ON CONFLICT (email) DO UPDATE SET hash = EXCLUDED.hash, expires = EXCLUDED.expires, tries = 0',
      [email, hmac('code:' + email + ':' + code), clock() + CODE_TTL]);
    try { await cfg.send(codeMail(email, code, mailLang(b.lang, req.headers.get('Accept-Language')))); } catch (e) {
      console.error('envoi e-mail refusé', (e as Error).message); // jamais l'adresse dans les journaux
      // Rien n'est parti : la personne peut réessayer tout de suite.
      await db.q('DELETE FROM login_codes WHERE email = $1', [email]);
      await db.q('DELETE FROM hits WHERE k = $1', [hmac('hit:mail-min:' + email)]);
      throw new Fail(502, 'mail_failed');
    }
    return json({ ok: true });
  }

  async function verify(req: Request, ip: string): Promise<Response> {
    const b = await readJson(req), email = readEmail(b.email), code = String(b.code ?? '').replace(/\s/g, '');
    if (!/^\d{6}$/.test(code)) throw new Fail(400, 'bad_code');
    await limit('verify:' + ip, 30, HOUR);
    const now = clock();
    // L'essai est compté avant la comparaison : des requêtes simultanées ne donnent pas d'essai en plus.
    const row = (await db.q('UPDATE login_codes SET tries = tries + 1 WHERE email = $1 AND expires > $2 AND tries < $3 RETURNING hash', [email, now, MAX_TRIES])).rows[0];
    if (!row) throw new Fail(400, 'code_expired');
    const h = hmac('code:' + email + ':' + code);
    if (!same(row.hash, h)) throw new Fail(400, 'bad_code');

    const token = randomBytes(32).toString('hex');
    const id = await db.tx(async (c) => {
      // Usage unique : seule la requête qui efface le code ouvre la session.
      if (!(await c.q('DELETE FROM login_codes WHERE email = $1 AND hash = $2', [email, h])).count) throw new Fail(400, 'code_expired');
      const u = (await c.q('INSERT INTO users (id, email, created, seen) VALUES ($1, $2, $3, $3) ON CONFLICT (email) DO UPDATE SET seen = EXCLUDED.seen, warned = 0 RETURNING id', [randomUUID(), email, now])).rows[0];
      await c.q('INSERT INTO sessions (hash, user_id, created, seen) VALUES ($1, $2, $3, $3)', [sha256(token), u.id, now]);
      return u.id as string;
    });
    if (NATIVE_ORIGINS.includes(req.headers.get('Origin') || '')) return json({ id, email, token });
    return json({ id, email }, { 'Set-Cookie': cookie(token, SESSION_TTL / 1000) });
  }

  async function logout(req: Request): Promise<Response> {
    const { tok } = tokenOf(req);
    if (tok) await db.q('DELETE FROM sessions WHERE hash = $1', [sha256(tok)]);
    return json({ ok: true }, { 'Set-Cookie': cookie('', 0) });
  }

  async function sync(req: Request): Promise<Response> {
    const u = await auth(req), b = await readJson(req);
    const since = Number.isInteger(b.since) && Math.abs(b.since as number) < 2 ** 31 ? (b.since as number) : 0, ch = readChanges(b.changes, clock());
    const res = await db.tx(async (c) => {
      // Verrou sur le compte : deux appareils ne prennent jamais le même numéro.
      const cur = (await c.q('SELECT rev FROM users WHERE id = $1' + (ch.length ? ' FOR UPDATE' : ''), [u.id])).rows[0];
      if (!cur) throw new Fail(401, 'signed_out'); // compte supprimé entre-temps
      let rev = cur.rev as number;
      if (ch.length) {
        const n = (await c.q('SELECT COUNT(*)::int AS n FROM items WHERE user_id = $1', [u.id])).rows[0].n;
        if (n + ch.length > MAX_ITEMS) throw new Fail(413, 'full');
        rev++;
        await c.q('UPDATE users SET rev = $2 WHERE id = $1', [u.id, rev]);
        await c.q(`INSERT INTO items (user_id, kind, ref, data, t, gone, rev)
          SELECT $1, j.k, j.r, j.d, j.t, j.x, $2 FROM jsonb_to_recordset($3::jsonb) AS j(k text, r text, d text, t bigint, x smallint)
          ON CONFLICT (user_id, kind, ref) DO UPDATE SET data = EXCLUDED.data, t = EXCLUDED.t, gone = EXCLUDED.gone, rev = EXCLUDED.rev WHERE EXCLUDED.t > items.t`, [u.id, rev, JSON.stringify(ch)]);
        if (ch.some((x) => x.k === 'p' && !x.x)) {
          await c.q(`DELETE FROM items WHERE user_id = $1 AND kind = 'p' AND gone = 0 AND ref NOT IN
            (SELECT ref FROM items WHERE user_id = $1 AND kind = 'p' AND gone = 0 ORDER BY t DESC LIMIT ${MAX_PLAYED})`, [u.id]);
        }
      }
      const items = (await c.q('SELECT kind AS k, ref AS r, data AS d, t::float8 AS t, gone AS x FROM items WHERE user_id = $1 AND rev > $2', [u.id, since])).rows;
      return { rev, items };
    });
    return json({ id: u.id, email: u.email, ...res }, u.renew);
  }

  async function exportData(req: Request): Promise<Response> {
    const u = await auth(req), iso = (n: number) => new Date(n).toISOString();
    const items = (await db.q('SELECT kind, ref, data, t::float8 AS t FROM items WHERE user_id = $1 AND gone = 0 ORDER BY kind, t DESC', [u.id])).rows;
    const sessions = (await db.q('SELECT created::float8 AS created, seen::float8 AS seen FROM sessions WHERE user_id = $1', [u.id])).rows;
    return json({
      compte: { id: u.id, email: u.email, cree_le: iso(u.created) },
      connexions: sessions.map((s) => ({ ouverte_le: iso(s.created), derniere_activite: iso(s.seen) })),
      elements: items.map((i) => ({ type: i.kind, reference: i.ref, contenu: i.data, modifie_le: iso(i.t) })),
    });
  }

  /** Efface le compte ; sessions et éléments partent avec lui (ON DELETE CASCADE). */
  const wipe = (id: string): Promise<void> => db.tx(async (c) => {
    await c.q('DELETE FROM login_codes WHERE email = (SELECT email FROM users WHERE id = $1)', [id]);
    await c.q('DELETE FROM users WHERE id = $1', [id]);
  });

  async function removeAccount(req: Request): Promise<Response> {
    await wipe((await auth(req)).id);
    return json({ ok: true }, { 'Set-Cookie': cookie('', 0) });
  }

  /** Ménage : codes, sessions et limites périmés, éléments retirés, comptes inactifs. Au plus une fois toutes les 20 h. */
  async function clean(): Promise<void> {
    const now = clock();
    const due = await db.q("INSERT INTO meta (k, v) VALUES ('clean', $1) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v WHERE meta.v < $2 RETURNING v", [now, now - 20 * HOUR]);
    if (!due.rows.length) return;
    await db.q('DELETE FROM login_codes WHERE expires < $1', [now]);
    await db.q('DELETE FROM hits WHERE at < $1', [now - DAY]);
    await db.q('DELETE FROM sessions WHERE seen < $1', [now - SESSION_TTL]);
    await db.q('DELETE FROM items WHERE gone = 1 AND t < $1', [now - 90 * DAY]);
    for (const u of (await db.q('SELECT id FROM users WHERE warned > 0 AND warned < $1 LIMIT 100', [now - 30 * DAY])).rows) await wipe(u.id);
    for (const u of (await db.q('SELECT id, email FROM users WHERE warned = 0 AND seen < $1 LIMIT 20', [now - INACTIVE_WARN])).rows) {
      try {
        await cfg.send({ to: u.email, subject: WARN_SUBJECT, text: WARN.map((x) => x[1]).join('\n\n'), html: mailHtml(WARN.map(([l, t]) => '<p lang="' + l + '" style="font-size:16px;line-height:1.5;margin:0 0 20px">' + t + '</p>').join('')) });
        await db.q('UPDATE users SET warned = $1 WHERE id = $2', [now, u.id]);
      } catch { /* nouvel essai demain */ }
    }
  }

  const ROUTES: Record<string, (req: Request, ip: string) => Promise<Response>> = {
    'POST /auth/start': start,
    'POST /auth/verify': verify,
    'POST /auth/logout': logout,
    'POST /sync': sync,
    'GET /account/export': exportData,
    'DELETE /account': removeAccount,
    'POST /': async () => { await clean(); return json({ ok: true }); },
  };

  async function handle(req: Request, ip: string): Promise<Response> {
    const origin = req.headers.get('Origin') || '', native = NATIVE_ORIGINS.includes(origin), web = cfg.origins.includes(origin);
    const cors: Record<string, string> = native || web
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, DELETE', 'Access-Control-Max-Age': '7200' } : {};
    if (web) cors['Access-Control-Allow-Credentials'] = 'true'; // cookie : site seulement, l'app a son jeton
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, Vary: 'Origin' } });
    let res: Response;
    try {
      // Une page d'un autre site ne peut pas agir avec le cookie du visiteur.
      if (origin && !native && !web) throw new Fail(403, 'bad_origin');
      const fn = ROUTES[req.method + ' ' + new URL(req.url).pathname];
      if (!fn) throw new Fail(404, 'not_found');
      res = await fn(req, ip);
    } catch (e) {
      if (!(e instanceof Fail)) console.error('erreur API', new URL(req.url).pathname, (e as Error).message);
      res = e instanceof Fail ? json({ error: e.code }, {}, e.status) : json({ error: 'server' }, {}, 500);
    }
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    res.headers.set('Vary', 'Origin');
    return res;
  }

  return { fetch: handle, clean };
}
