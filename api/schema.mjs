// Crée les tables chez Scaleway : npm run api:schema (lit DATABASE_URL dans .env.api, jamais affichée)
import { readFileSync } from 'node:fs';
import pg from 'pg';

for (const k of ['DATABASE_URL', 'PGPASSWORD']) if (!process.env[k]) { console.error(k + ' manque dans .env.api'); process.exit(1); }
const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
await c.connect();
await c.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const r = await c.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1");
console.log('Tables prêtes : ' + r.rows.map((x) => x.table_name).join(', '));
await c.end();
