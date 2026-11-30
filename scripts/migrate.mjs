// Creates the leads + reminders tables in Neon. Run: DATABASE_URL=... node scripts/migrate.mjs
// (The API also creates them automatically on first use.)
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
await sql`CREATE TABLE IF NOT EXISTS leads (
  id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), kind TEXT NOT NULL,
  name TEXT, email TEXT, phone TEXT, country TEXT, role TEXT, message TEXT, locale TEXT, page TEXT, meta JSONB)`;
await sql`CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC)`;
await sql`CREATE TABLE IF NOT EXISTS reminders (
  id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), email TEXT NOT NULL,
  intake TEXT NOT NULL, locale TEXT, universities TEXT[], sent_at TIMESTAMPTZ)`;
console.log("✓ Dalil tables ready");
