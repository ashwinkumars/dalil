"use client";

import { useRef, useState } from "react";
import { BellRing, CheckCircle2 } from "lucide-react";

export function ReminderForm({ lang, months, labels }: { lang: string; months: string[]; labels: { email: string; intake: string; submit: string; success: string; error: string; consent: string } }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const t = useRef(Date.now());
  if (state === "done")
    return (
      <p className="flex items-center gap-2 rounded-xl bg-ok-soft p-4 text-ok" role="status">
        <CheckCircle2 className="size-5" aria-hidden /> {labels.success}
      </p>
    );
  return (
    <form
      className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setState("sending");
        try {
          const r = await fetch("/api/lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "reminder", email: fd.get("email"), locale: lang, page: location.href, meta: { intake: fd.get("intake") }, company: fd.get("company"), t: t.current }),
          });
          setState((await r.json()).ok ? "done" : "error");
        } catch {
          setState("error");
        }
      }}
    >
      <input name="email" type="email" required placeholder={labels.email} aria-label={labels.email} dir="ltr" className="h-12 rounded-xl border border-night/15 bg-white px-4 text-base" />
      <select name="intake" aria-label={labels.intake} className="h-12 rounded-xl border border-night/15 bg-white px-3">
        {months.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button disabled={state === "sending"} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-sun px-5 font-semibold text-white hover:bg-sun-dark disabled:opacity-60">
        <BellRing className="size-4" aria-hidden /> {labels.submit}
      </button>
      <p className="text-xs text-muted sm:col-span-3">{labels.consent}</p>
      {state === "error" ? <p className="text-sm text-risk sm:col-span-3">{labels.error}</p> : null}
    </form>
  );
}
