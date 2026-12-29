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
    // How the team handled each request, shown in the admin panel
    await db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`;
    await db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS note TEXT`;
    await db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS handled_by TEXT`;
    await db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS handled_at TIMESTAMPTZ`;
    // Application manager. `data`, `snapshot`, `body` and document bytes are encrypted before they get here.
    await db`CREATE TABLE IF NOT EXISTS app_profiles (
      id UUID PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL,
      data TEXT,
      progress INT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await db`CREATE INDEX IF NOT EXISTS app_profiles_user_idx ON app_profiles (user_id)`;
    await db`CREATE TABLE IF NOT EXISTS app_shares (
      profile_id UUID NOT NULL REFERENCES app_profiles(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (profile_id, email)
    )`;
    await db`CREATE INDEX IF NOT EXISTS app_shares_email_idx ON app_shares (email)`;
    await db`CREATE TABLE IF NOT EXISTS app_docs (
      id UUID PRIMARY KEY,
      profile_id UUID NOT NULL REFERENCES app_profiles(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INT NOT NULL,
      bytes BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await db`CREATE INDEX IF NOT EXISTS app_docs_profile_idx ON app_docs (profile_id)`;
    await db`CREATE TABLE IF NOT EXISTS app_targets (
      id UUID PRIMARY KEY,
      profile_id UUID NOT NULL REFERENCES app_profiles(id) ON DELETE CASCADE,
      uni_slug TEXT NOT NULL,
      programme TEXT NOT NULL,
      route TEXT,
      status TEXT,
      snapshot TEXT,
      doc_ids UUID[] NOT NULL DEFAULT '{}',
      consent_at TIMESTAMPTZ,
      sent_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (profile_id, uni_slug, programme)
    )`;
    await db`CREATE INDEX IF NOT EXISTS app_targets_uni_idx ON app_targets (uni_slug, sent_at DESC)`;
    await db`ALTER TABLE app_targets ADD COLUMN IF NOT EXISTS note TEXT`;
    await db`CREATE TABLE IF NOT EXISTS app_events (
      id BIGSERIAL PRIMARY KEY,
      target_id UUID NOT NULL REFERENCES app_targets(id) ON DELETE CASCADE,
      at TIMESTAMPTZ NOT NULL DEFAULT now(),
      actor TEXT NOT NULL,
      status TEXT,
      body TEXT
    )`;
    await db`CREATE INDEX IF NOT EXISTS app_events_target_idx ON app_events (target_id, at)`;
    await db`CREATE TABLE IF NOT EXISTS uni_members (
      id UUID PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      job TEXT,
      uni_slug TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      decided_at TIMESTAMPTZ,
      decided_by TEXT,
      UNIQUE (user_id, uni_slug)
    )`;
    await db`CREATE INDEX IF NOT EXISTS uni_members_uni_idx ON uni_members (uni_slug, status)`;
    await db`CREATE TABLE IF NOT EXISTS app_audit (
      id BIGSERIAL PRIMARY KEY,
      at TIMESTAMPTZ NOT NULL DEFAULT now(),
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      ref TEXT
    )`;
    // People who add themselves to the alumni hub. Shown only after an administrator approves the entry.
    await db`CREATE TABLE IF NOT EXISTS alumni (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      uni_slug TEXT NOT NULL,
      year INT,
      home TEXT NOT NULL,
      lives TEXT NOT NULL,
      job TEXT,
      employer TEXT,
      link TEXT,
      tip TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      decided_at TIMESTAMPTZ,
      decided_by TEXT
    )`;
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}
