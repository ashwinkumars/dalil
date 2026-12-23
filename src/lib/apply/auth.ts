import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

type Auth = ReturnType<typeof createNeonAuth>;
let inst: Auth | null = null;

/** Null when sign-in isn't configured, so pages can say so instead of crashing. */
export function auth(): Auth | null {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret || secret.length < 32) return null;
  inst ??= createNeonAuth({ baseUrl, cookies: { secret, sessionDataTtl: 60 }, logLevel: "error" });
  return inst;
}

export interface Me {
  id: string;
  email: string;
  name: string;
  admin: boolean;
}

/** The signed-in person, only once their email address is verified. */
export async function me(): Promise<Me | null> {
  const a = auth();
  if (!a) return null;
  const { data } = await a.getSession();
  const u = data?.user;
  if (!u?.id || !u.email || !u.emailVerified) return null;
  const email = u.email.toLowerCase();
  const admins = (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  return { id: u.id, email, name: u.name || email, admin: admins.includes(email) };
}
