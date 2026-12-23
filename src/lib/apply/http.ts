import "server-only";
import { me, type Me } from "./auth";
import { Oops } from "./store";

const json = (v: unknown, status = 200) => Response.json(v, { status, headers: { "Cache-Control": "private, no-store" } });

/** Refuse writes that another website triggers in the person's browser. */
function sameSite(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = req.headers.get("origin");
  return !!origin && new URL(origin).host === req.headers.get("host");
}

export async function guard(req: Request, fn: (u: Me) => Promise<unknown>) {
  try {
    if (req.method !== "GET" && !sameSite(req)) throw new Oops("origin", 403);
    const u = await me();
    if (!u) throw new Oops("signin", 401);
    const r = await fn(u);
    return r instanceof Response ? r : json({ ok: true, ...(r as object) });
  } catch (e) {
    if (e instanceof Oops) return json({ ok: false, error: e.code }, e.status);
    console.error("[apply]", e instanceof Error ? e.message : "error");
    return json({ ok: false, error: "server" }, 500);
  }
}

export async function body(req: Request): Promise<Record<string, unknown>> {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object" || Array.isArray(b)) throw new Oops("json");
  return b as Record<string, unknown>;
}
