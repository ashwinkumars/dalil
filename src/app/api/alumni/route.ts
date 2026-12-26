import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { ensureSchema, sql } from "@/lib/db";
import { uniBySlug } from "@/data/universities";

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO = /^[A-Z]{2}$/;
const bad = (error: string, status = 422) => NextResponse.json({ ok: false, error }, { status });

/** Approved entries only, and never the email address */
export async function GET() {
  const db = sql();
  if (!db) return NextResponse.json({ list: [] });
  try {
    await ensureSchema();
    const list = await db`SELECT id, name, uni_slug AS uni, year, home, lives, job, employer, link, tip FROM alumni WHERE status = 'approved' ORDER BY decided_at DESC LIMIT 500`;
    return NextResponse.json({ list }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
  } catch (e) {
    console.error("[alumni] read", e);
    return NextResponse.json({ list: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return bad("json", 400); }
  if (b.company || (typeof b.t === "number" && Date.now() - b.t < 2500)) return NextResponse.json({ ok: true });
  const name = clip(b.name, 80), email = clip(b.email, 200).toLowerCase(), uni = clip(b.uni, 90);
  const home = clip(b.home, 2).toUpperCase(), lives = clip(b.lives, 2).toUpperCase();
  const year = b.year ? Number(b.year) : null;
  if (name.length < 2 || !EMAIL.test(email) || !uniBySlug(uni) || !ISO.test(home) || !ISO.test(lives) || b.agree !== true) return bad("fields");
  if (year !== null && (!Number.isInteger(year) || year < 1960 || year > new Date().getFullYear() + 1)) return bad("year");
  let link = clip(b.link, 200);
  if (link) {
    try {
      const u = new URL(/^https?:/i.test(link) ? link : `https://${link}`);
      if (!/(^|\.)linkedin\.com$/i.test(u.hostname) || !u.pathname.startsWith("/in/")) return bad("link");
      link = `https://www.linkedin.com${u.pathname}`;
    } catch { return bad("link"); }
  }
  const db = sql();
  if (!db) return bad("off", 503);
  try {
    await ensureSchema();
    // The same person sending the form twice replaces the waiting entry instead of adding another one.
    await db`DELETE FROM alumni WHERE email = ${email} AND status = 'pending'`;
    const [day] = await db`SELECT count(*)::int AS n FROM alumni WHERE created_at > now() - interval '1 day'`;
    if ((day?.n as number) > 300) return bad("busy", 429);
    await db`INSERT INTO alumni (id, name, email, uni_slug, year, home, lives, job, employer, link, tip)
      VALUES (${randomUUID()}, ${name}, ${email}, ${uni}, ${year}, ${home}, ${lives}, ${clip(b.job, 100) || null}, ${clip(b.employer, 100) || null}, ${link || null}, ${clip(b.tip, 300) || null})`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[alumni] write", e);
    return bad("server", 500);
  }
}
