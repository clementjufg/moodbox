/** Base PostgreSQL embarquée (PGlite), pour le développement et les tests. */
import { readFileSync } from 'node:fs';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import type { Db, Query } from './app.ts';

export async function localDb(dir?: string): Promise<Db> {
  const lite = new PGlite(dir);
  await lite.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const on = (c: PGlite | Transaction): Query => ({ q: async (sql, args) => { const r = await c.query(sql, args as any[]); return { rows: r.rows as Record<string, any>[], count: r.affectedRows || 0 }; } });
  return { ...on(lite), tx: (fn) => lite.transaction((t) => fn(on(t))) as any };
}
