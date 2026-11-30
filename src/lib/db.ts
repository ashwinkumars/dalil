import "server-only";
import { neon } from "@neondatabase/serverless";

let ready: Promise<void> | null = null;

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

/** Idempotent schema setup — runs once per server instance. */
export async function ensureSchema() {
  const db = sql();
  if (!db) return;
  ready ??= (async () => {
    await db`CREATE TABLE IF NOT EXISTS leads (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      kind TEXT NOT NULL,
      name TEXT,
      email TEXT,
      phone TEXT,
      country TEXT,
      role TEXT,
      message TEXT,
      locale TEXT,
      page TEXT,
      meta JSONB
    )`;
    await db`CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC)`;
    await db`CREATE TABLE IF NOT EXISTS reminders (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      email TEXT NOT NULL,
      intake TEXT NOT NULL,
      locale TEXT,
      universities TEXT[],
      sent_at TIMESTAMPTZ
    )`;
  })();
  return ready;
}
