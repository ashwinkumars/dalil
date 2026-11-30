import { NextResponse } from "next/server";
import { ensureSchema, sql } from "@/lib/db";
import { toEmail, toHubSpot, type LeadPayload } from "@/lib/forward";

const clip = (v: unknown, n = 500) => (typeof v === "string" ? v.trim().slice(0, n) : undefined);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  // Honeypot + minimum fill time (bots)
  if (body.company || (typeof body.t === "number" && Date.now() - body.t < 2500)) {
    return NextResponse.json({ ok: true });
  }
  const kind = (["contact", "reminder", "university"] as const).find((k) => k === body.kind) ?? "contact";
  const lead: LeadPayload = {
    kind,
    name: clip(body.name, 120),
    email: clip(body.email, 200)?.toLowerCase(),
    phone: clip(body.phone, 40),
    country: clip(body.country, 60),
    role: clip(body.role, 40),
    message: clip(body.message, 2000),
    locale: clip(body.locale, 8),
    page: clip(body.page, 300),
    meta: typeof body.meta === "object" && body.meta ? (body.meta as Record<string, unknown>) : undefined,
  };
  if (!lead.email && !lead.phone) return NextResponse.json({ ok: false, error: "contact_required" }, { status: 422 });
  if (lead.email && !EMAIL.test(lead.email)) return NextResponse.json({ ok: false, error: "email" }, { status: 422 });

  const db = sql();
  try {
    if (db) {
      await ensureSchema();
      if (kind === "reminder") {
        const intake = clip((lead.meta as { intake?: string } | undefined)?.intake, 20) || "Sep";
        const unis = Array.isArray((lead.meta as { universities?: unknown })?.universities)
          ? ((lead.meta as { universities: unknown[] }).universities.map(String).slice(0, 10))
          : [];
        await db`INSERT INTO reminders (email, intake, locale, universities) VALUES (${lead.email}, ${intake}, ${lead.locale ?? null}, ${unis})`;
      }
      await db`INSERT INTO leads (kind, name, email, phone, country, role, message, locale, page, meta)
        VALUES (${lead.kind}, ${lead.name ?? null}, ${lead.email ?? null}, ${lead.phone ?? null}, ${lead.country ?? null},
                ${lead.role ?? null}, ${lead.message ?? null}, ${lead.locale ?? null}, ${lead.page ?? null}, ${lead.meta ? JSON.stringify(lead.meta) : null})`;
    } else {
      console.warn("[lead] DATABASE_URL not set — lead not stored", lead.kind);
    }
  } catch (e) {
    console.error("[lead] db error", e);
  }
  await Promise.all([toHubSpot(lead), toEmail(lead)]);
  return NextResponse.json({ ok: true });
}
