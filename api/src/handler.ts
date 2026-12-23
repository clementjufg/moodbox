/** Point d'entrée chez Scaleway (Serverless Functions, Node 26, région fr-par). */
import pg from 'pg';
import { createApp, type Db, type Mail, type Query } from './app.ts';

const env = (k: string): string => {
  const v = process.env[k];
  if (!v) throw new Error('variable manquante : ' + k);
  return v;
};

function connect(): Db {
  env('PGPASSWORD'); // lue par le pilote : l'adresse de la base ne contient pas la clé
  const pool = new pg.Pool({ connectionString: env('DATABASE_URL'), max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 15000 });
  pool.on('error', () => {}); // connexion coupée pendant la veille de la base : la suivante en rouvre une
  const on = (c: { query: pg.Pool['query'] }): Query => ({ q: async (sql, args) => { const r = await c.query(sql, args); return { rows: r.rows, count: r.rowCount || 0 }; } });
  return {
    ...on(pool),
    async tx(fn) {
      const c = await pool.connect();
      let broken: Error | undefined;
      try {
        await c.query('BEGIN');
        const r = await fn(on(c as unknown as { query: pg.Pool['query'] }));
        await c.query('COMMIT');
        return r;
      } catch (e) {
        await c.query('ROLLBACK').catch((x) => { broken = x; });
        throw e;
      } finally { c.release(broken); }
    },
  };
}

/** Envoi par Scaleway Transactional Email (Paris). */
async function send(m: Mail): Promise<void> {
  const r = await fetch('https://api.scaleway.com/transactional-email/v1alpha1/regions/fr-par/emails', {
    method: 'POST',
    headers: { 'X-Auth-Token': env('TEM_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ project_id: env('TEM_PROJECT'), from: { name: 'Mood Box', email: env('EMAIL_FROM') }, to: [{ email: m.to }], subject: m.subject, text: m.text, html: m.html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error('statut ' + r.status);
}

/** En IPv6, un abonné dispose de tout un /64 : on ne garde que ce préfixe. */
function subscriber(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head, tail] = ip.toLowerCase().split('::'), h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const all = tail === undefined ? h : [...h, ...Array<string>(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  return all.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

let app: ReturnType<typeof createApp> | null = null;

interface Event { path?: string; httpMethod?: string; headers?: Record<string, string>; body?: unknown; isBase64Encoded?: boolean }

export async function handle(event: Event): Promise<{ statusCode: number; headers: Record<string, string>; body: string }> {
  app ??= createApp({
    db: connect(), send, secret: env('AUTH_SECRET'), secure: true,
    origins: env('SITE_ORIGINS').split(','), mailDailyMax: +(process.env.MAIL_DAILY_MAX || 100),
  });
  const method = event.httpMethod || 'POST', headers = new Headers();
  for (const [k, v] of Object.entries(event.headers || {})) { try { headers.set(k, String(v)); } catch { /* en-tête illisible */ } }
  const raw = typeof event.body === 'string' ? event.body : event.body ? JSON.stringify(event.body) : '';
  const body = event.isBase64Encoded ? Buffer.from(raw, 'base64').toString() : raw;
  const req = new Request('https://api.moodboxapp.com' + (event.path || '/'), { method, headers, body: method === 'GET' || method === 'HEAD' || !body ? undefined : body });
  // Réécrit par Scaleway à l'entrée. Le début de X-Forwarded-For, lui, vient du visiteur et se falsifie.
  const ip = subscriber(headers.get('X-Envoy-External-Address') || 'inconnue');
  const res = await app.fetch(req, ip);
  return { statusCode: res.status, headers: Object.fromEntries(res.headers), body: await res.text() };
}
