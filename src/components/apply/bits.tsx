"use client";

import { Loader2 } from "lucide-react";

export const inputCls = "h-13 w-full rounded-xl border-2 border-night/20 bg-white px-3.5 text-base font-normal outline-none focus:border-night aria-[invalid=true]:border-risk";

export function Btn({ busy, tone = "sun", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; tone?: "sun" | "white" | "ok" }) {
  const c = { sun: "bg-sun text-white hover:bg-sun-dark", white: "bg-white text-night", ok: "bg-ok text-white" }[tone];
  return (
    <button type="button" {...p} disabled={busy || p.disabled} className={`btn-pop inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-2 font-bold disabled:opacity-50 ${c} ${className}`}>
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {p.children}
    </button>
  );
}

export function Err({ children }: { children?: React.ReactNode }) {
  return children ? (
    <p role="alert" className="rounded-xl bg-risk-soft px-3 py-2 text-sm font-semibold text-risk">
      {children}
    </p>
  ) : null;
}

export class ApiError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export async function api<T = Record<string, unknown>>(url: string, body?: object | FormData): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, body ? { method: "POST", ...(body instanceof FormData ? { body } : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) } : { cache: "no-store" });
  } catch {
    throw new ApiError("net");
  }
  const j = await r.json().catch(() => ({ ok: false, error: r.status === 413 ? "size" : "server" }));
  if (!j.ok) throw new ApiError(j.error ?? "server");
  return j;
}

export const signOut = () => fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
