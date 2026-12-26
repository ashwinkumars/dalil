"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export interface LeadLabels {
  name: string;
  email: string;
  phone: string;
  country: string;
  /** When set, asks for an organisation instead of a country */
  org?: string;
  role: string;
  message: string;
  consent: string;
  submit: string;
  sending: string;
  success: string;
  error: string;
  roles: { value: string; label: string }[];
}

export function LeadForm({
  lang,
  labels,
  kind = "contact",
  meta,
  defaultMessage = "",
}: {
  lang: string;
  labels: LeadLabels;
  kind?: "contact" | "university";
  meta?: Record<string, unknown>;
  defaultMessage?: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const started = useRef(Date.now());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          country: fd.get("country"),
          role: fd.get("role"),
          message: [fd.get("org"), fd.get("message")].filter(Boolean).join("\n"),
          company: fd.get("company"),
          locale: lang,
          page: typeof window !== "undefined" ? window.location.href : "",
          meta: fd.get("org") ? { ...meta, org: fd.get("org") } : meta,
          t: started.current,
        }),
      });
      const j = await res.json();
      setState(j.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-ok-soft p-5 text-ok" role="status">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p className="font-medium">{labels.success}</p>
      </div>
    );
  }

  const input =
    "h-12 w-full rounded-xl border border-night/15 bg-white px-4 text-base outline-none transition focus:border-sun focus:ring-2 focus:ring-sun/30";
  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-medium">
        {labels.name}
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.role}
        <select name="role" className={input} defaultValue={labels.roles[0]?.value}>
          {labels.roles.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.email}
        <input name="email" type="email" required autoComplete="email" inputMode="email" className={input} dir="ltr" />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.phone}
        <input name="phone" type="tel" autoComplete="tel" inputMode="tel" className={input} dir="ltr" placeholder="+" />
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        {labels.org ?? labels.country}
        {labels.org ? <input name="org" required autoComplete="organization" className={input} /> : <input name="country" autoComplete="country-name" className={input} />}
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        {labels.message}
        <textarea name="message" rows={4} defaultValue={defaultMessage} className={`${input} h-auto py-3`} />
      </label>
      {/* honeypot */}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-sm text-muted sm:col-span-2">
        <input type="checkbox" required className="mt-1 size-4 accent-[var(--color-sun)]" />
        {labels.consent}
      </label>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-sun px-6 font-semibold text-white hover:bg-sun-dark disabled:opacity-60 sm:w-auto"
        >
          {state === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {state === "sending" ? labels.sending : labels.submit}
        </button>
        {state === "error" ? <p className="mt-2 text-sm text-risk">{labels.error}</p> : null}
      </div>
    </form>
  );
}
