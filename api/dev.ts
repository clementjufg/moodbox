/** API en local : npm run dev:api (port 8787). Le code s'affiche ici, aucun e-mail ne part. */
import { createServer } from 'node:http';
import { createApp } from './src/app.ts';
import { localDb } from './src/local.ts';

const PORT = +(process.env.PORT || 8787);
const app = createApp({
  db: await localDb(), secret: 'secret-de-developpement-local-0123456789', secure: false, mailDailyMax: 100,
  origins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  send: async (m) => { console.log('[dev] e-mail à ' + m.to + ' : ' + m.subject); },
});

createServer(async (q, s) => {
  const parts: Buffer[] = [];
  for await (const c of q) parts.push(c as Buffer);
  const r = await app.fetch(new Request('http://localhost:' + PORT + q.url, {
    method: q.method, headers: Object.entries(q.headers).map(([k, v]) => [k, String(v)] as [string, string]), body: parts.length ? Buffer.concat(parts) : undefined,
  }), q.socket.remoteAddress || 'local');
  s.writeHead(r.status, Object.fromEntries(r.headers));
  s.end(await r.text());
}).listen(PORT, () => console.log('API Mood Box en local : http://localhost:' + PORT));
