import { auth } from "@/lib/apply/auth";

type Ctx = { params: Promise<{ path: string[] }> };
type M = "GET" | "POST";

/** Only the sign-in calls the site uses are proxied; admin and organisation endpoints are not reachable from here. */
const ALLOWED = new Set([
  "get-session",
  "sign-in/email",
  "sign-up/email",
  "sign-out",
  "email-otp/send-verification-otp",
  "email-otp/verify-email",
  "email-otp/reset-password",
]);

async function run(m: M, req: Request, ctx: Ctx) {
  const { path } = await ctx.params;
  if (!ALLOWED.has(path.join("/"))) return Response.json({ error: "not_found" }, { status: 404 });
  const a = auth();
  if (!a) return Response.json({ error: "auth_unavailable" }, { status: 503 });
  return a.handler()[m](req, ctx);
}

export const GET = (r: Request, c: Ctx) => run("GET", r, c);
export const POST = (r: Request, c: Ctx) => run("POST", r, c);
