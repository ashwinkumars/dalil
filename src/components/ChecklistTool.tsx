"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CountryId, Level, SubjectId } from "@/data/types";
import { fmt } from "@/i18n/format";
import { buildChecklist } from "@/lib/checklist";

export interface CkUni { slug: string; name: string; c: CountryId; levels: Level[]; subjects: SubjectId[]; ielts?: number; closes?: { l?: Level[]; d: string }[]; schol?: number; url?: string }
type L = Record<string, string>;
const LV: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const sel = "h-13 w-full rounded-xl border-2 border-night/20 bg-white px-3 text-base font-medium";

export function ChecklistTool({ t, levels, subjects, countries, unis, lang, intl, applyLabel }: {
  t: L; levels: L; subjects: L; lang: string; intl: string; applyLabel: string;
  countries: { id: CountryId; name: string; flag: string; authority: string; emergency: string }[]; unis: CkUni[];
}) {
  const [s, setS] = useState<{ c: CountryId; u: string; l: Level; sub: SubjectId; inside: boolean }>({ c: "AE", u: "", l: "bachelor", sub: "business", inside: false });
  const [done, setDone] = useState<Record<string, true>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let next = s;
    try {
      const o = JSON.parse(localStorage.getItem("dalil:checklist") ?? "null");
      if (o?.s) next = { ...next, ...o.s };
      if (o?.done) setDone(o.done);
    } catch {}
    const u = unis.find((x) => x.slug === q.get("uni"));
    const c = countries.find((x) => x.id === q.get("country"));
    if (u) next = { ...next, u: u.slug, c: u.c, l: u.levels.includes(next.l) ? next.l : (u.levels[0] ?? "bachelor"), sub: u.subjects.includes(next.sub) ? next.sub : (u.subjects[0] ?? next.sub) };
    else if (c) next = { ...next, c: c.id, u: "" };
    setS(next);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("dalil:checklist", JSON.stringify({ s, done }));
    } catch {}
  }, [s, done, ready]);

  const c = countries.find((x) => x.id === s.c)!;
  const u = unis.find((x) => x.slug === s.u);
  const list = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const d = (u?.closes ?? []).filter((w) => w.d >= today && (!w.l || w.l.includes(s.l))).map((w) => w.d).sort()[0];
    return buildChecklist({
      level: s.l, subject: s.sub, inside: s.inside, ielts: u?.ielts, schol: u?.schol, authority: c.authority, emergency: c.emergency,
      deadline: d ? new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "UTC" }).format(new Date(d)) : undefined,
    });
  }, [s, u, c, intl]);
  const pre = `${s.c}.${s.u}.${s.l}.${s.sub}`;
  const id = (k: string) => `${pre}.${k}`;
  const total = list.reduce((n, g) => n + g.items.length, 0);
  const n = list.reduce((m, g) => m + g.items.filter((i) => done[id(i.k)]).length, 0);
  const field = (label: string, node: React.ReactNode) => <label className="grid gap-1 text-sm font-bold">{label}{node}</label>;

  return (
    <div className="grid gap-5">
      <div className="card no-print grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
        {field(t.clCountry, <select className={sel} value={s.c} onChange={(e) => setS({ ...s, c: e.target.value as CountryId, u: "" })}>{countries.map((x) => <option key={x.id} value={x.id}>{x.flag} {x.name}</option>)}</select>)}
        {field(t.clUni, <select className={sel} value={s.u} onChange={(e) => setS({ ...s, u: e.target.value })}><option value="">{t.clAnyUni}</option>{unis.filter((x) => x.c === s.c).map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select>)}
        {field(t.clLevel, <select className={sel} value={s.l} onChange={(e) => setS({ ...s, l: e.target.value as Level })}>{LV.filter((l) => !u || u.levels.includes(l)).map((l) => <option key={l} value={l}>{levels[l]}</option>)}</select>)}
        {field(t.clSubject, <select className={sel} value={s.sub} onChange={(e) => setS({ ...s, sub: e.target.value as SubjectId })}>{Object.entries(subjects).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>)}
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-bold">{t.clFrom}</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {[false, true].map((v) => <button key={String(v)} type="button" aria-pressed={s.inside === v} onClick={() => setS({ ...s, inside: v })} className="min-h-12 rounded-xl border-2 border-night/20 bg-white px-3 text-sm font-bold aria-pressed:border-night aria-pressed:bg-gold">{v ? t.clInside : t.clAbroad}</button>)}
          </div>
        </fieldset>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold" role="status">{fmt(t.clDone, { n, t: total })}</p>
        <div className="no-print flex gap-4 text-sm font-bold">
          <button type="button" className="min-h-11 underline" onClick={() => window.print()}>{t.clPrint}</button>
          <button type="button" className="min-h-11 underline" onClick={() => setDone(Object.fromEntries(Object.entries(done).filter(([k]) => !k.startsWith(pre))) as Record<string, true>)}>{t.clReset}</button>
        </div>
      </div>
      <div className="h-3 overflow-hidden rounded-full border-2 border-night bg-white"><div className="h-full bg-palm transition-[width]" style={{ width: `${(n / total) * 100}%` }} /></div>
      {list.map((g) => (
        <section key={g.g} className="card p-4 sm:p-6">
          <h2 className="font-display text-xl font-extrabold">{{ plan: "🧭", docs: "📄", subject: "🎯", visa: "🛂", go: "🧳", arrive: "🛬" }[g.g]} {t[`g_${g.g}`]}</h2>
          <ul className="mt-2 divide-y divide-night/10">
            {g.items.map((i) => (
              <li key={i.k}>
                <label className="flex min-h-12 cursor-pointer items-start gap-3 py-3">
                  <input type="checkbox" checked={!!done[id(i.k)]} onChange={(e) => setDone((d) => { const m = { ...d }; if (e.target.checked) m[id(i.k)] = true; else delete m[id(i.k)]; return m; })} className="mt-0.5 size-6 shrink-0 accent-[var(--color-palm)]" />
                  <span className={done[id(i.k)] ? "text-muted line-through" : ""}>{fmt(t[`k_${i.k}`], i.vars ?? {})}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="no-print flex flex-wrap gap-3">
        <Link href={`/${lang}/apply${s.u ? `?uni=${s.u}` : ""}`} className="btn-pop inline-flex min-h-12 items-center rounded-2xl bg-sun px-6 font-bold text-white">{applyLabel}</Link>
        {u?.url ? <a href={u.url} target="_blank" rel="noopener" className="btn-pop inline-flex min-h-12 items-center rounded-2xl bg-white px-5 font-bold">{t.clAdm} ↗</a> : null}
      </div>
      <p className="no-print text-xs text-muted">{t.clSaved}</p>
    </div>
  );
}
