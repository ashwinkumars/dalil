"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, X } from "lucide-react";

type Opt = { v: string; l: string };
const input = "h-13 w-full rounded-xl border-2 border-night/20 bg-white px-3.5 text-base font-normal outline-none focus:border-night";

/** Edu-tourism request. Lands in the admin panel under Edu-tourism. */
export function VisitForm({ lang, t, countries, unis, levels, subjects }: { lang: string; t: Record<string, string>; countries: Opt[]; unis: { v: string; city: string }[]; levels: Opt[]; subjects: Opt[] }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error" | "missing">("idle");
  const [picked, setPicked] = useState<string[]>([]);
  const started = useRef(Date.now());
  if (state === "done")
    return <div role="status" className="mt-6 flex items-start gap-3 rounded-3xl bg-ok-soft p-6 text-lg font-semibold text-ok"><CheckCircle2 className="mt-0.5 size-6 shrink-0" aria-hidden />{t.etOk}</div>;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "").trim();
    if (!g("name") || !g("email") || !g("phone") || !f.get("agree")) return setState("missing");
    setState("sending");
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "edutour", name: g("name"), email: g("email"), phone: g("phone"), country: g("country"), message: g("note"), company: g("company"), locale: lang, page: location.href, t: started.current,
          meta: { adults: g("adults"), students: g("students"), month: g("month"), flexible: !!f.get("flex"), passport: g("passport"), level: g("level"), field: g("field"), universities: picked, needs: f.getAll("need").map(String) },
        }),
      });
      setState((await r.json()).ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }
  const left = unis.filter((u) => !picked.includes(u.v));
  const lab = "grid gap-1.5 text-sm font-bold";
  // Requests are read by the team in English, whatever language the visitor uses.
  const needs: [string, string][] = [["Hotel", t.etN1], ["Airport transfer", t.etN2], ["Transport between visits", t.etN3], ["Visit visa", t.etN4], ["Vegetarian or special meals", t.etN5], ["Wheelchair access", t.etN6]];
  return (
    <form noValidate onSubmit={onSubmit} className="card mt-6 grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-8">
      <label className={lab}>{t.etName}<input name="name" required maxLength={120} autoComplete="name" className={input} /></label>
      <label className={lab}>{t.etEmail}<input name="email" type="email" required maxLength={200} autoComplete="email" inputMode="email" dir="ltr" className={input} /></label>
      <label className={lab}>{t.etPhone}<input name="phone" type="tel" required maxLength={40} autoComplete="tel" inputMode="tel" dir="ltr" placeholder="+" className={input} /></label>
      <label className={lab}>{t.etFrom}<select name="country" className={input} defaultValue=""><option value="">–</option>{countries.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}</select></label>
      <div className="grid grid-cols-2 gap-4">
        <label className={lab}>{t.etAdults}<select name="adults" defaultValue="2" className={input}>{[0, 1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className={lab}>{t.etStudents}<select name="students" defaultValue="1" className={input}>{["1", "2", "3", "4", "5", "6 to 15", "16 or more"].map((n) => <option key={n} value={n}>{n.replace(" to ", "–").replace(" or more", "+")}</option>)}</select></label>
      </div>
      <label className={lab}>{t.etPass}<select name="passport" className={input} defaultValue=""><option value="">–</option>{countries.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}</select></label>
      <div className="grid content-start gap-2">
        <label className={lab}>{t.etMonth}<input name="month" type="date" className={input} /></label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input name="flex" type="checkbox" className="size-5 accent-[var(--color-sun)]" />{t.etFlex}</label>
      </div>
      <div className="grid content-start gap-4">
        <label className={lab}>{t.etStudyL}<select name="level" className={input} defaultValue=""><option value="">–</option>{levels.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}</select></label>
        <label className={lab}>{t.etField}<select name="field" className={input} defaultValue=""><option value="">–</option>{subjects.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}</select></label>
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <label className={lab}>{t.etUnis}
          <select className={input} value="" disabled={picked.length >= 6} onChange={(e) => e.target.value && setPicked([...picked, e.target.value])}>
            <option value="">{t.etUnisH}</option>
            {left.map((u) => <option key={u.v} value={u.v}>{u.v} ({u.city})</option>)}
          </select>
        </label>
        {picked.length ? <ul className="flex flex-wrap gap-2">{picked.map((u) => <li key={u}><button type="button" onClick={() => setPicked(picked.filter((x) => x !== u))} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-night bg-gold px-4 text-start text-sm font-bold">{u}<X className="size-4 shrink-0" aria-hidden /></button></li>)}</ul> : null}
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-bold">{t.etNeed}</legend>
        <div className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {needs.map(([v, l]) => <label key={v} className="flex min-h-11 items-center gap-3"><input type="checkbox" name="need" value={v} className="size-5 shrink-0 accent-[var(--color-sun)]" />{l}</label>)}
        </div>
      </fieldset>
      <label className={`${lab} sm:col-span-2`}>{t.etNote}<textarea name="note" rows={4} maxLength={2000} className={`${input} h-auto py-3`} /></label>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-3 text-sm sm:col-span-2"><input type="checkbox" name="agree" required className="mt-0.5 size-5 shrink-0 accent-[var(--color-sun)]" />{t.etAgree}</label>
      <div className="sm:col-span-2">
        {state === "error" || state === "missing" ? <p role="alert" className="mb-3 rounded-xl bg-risk-soft p-3 text-sm font-semibold text-risk">{state === "missing" ? t.etReq : t.etErr}</p> : null}
        <button type="submit" disabled={state === "sending"} className="btn-pop inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-sun px-7 font-bold text-white disabled:opacity-60 sm:w-auto">{state === "sending" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}{t.etSend}</button>
      </div>
    </form>
  );
}
