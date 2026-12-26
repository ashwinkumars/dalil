"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import type { Dict } from "@/i18n/dictionaries";
import { flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { More } from "./ScholarshipFinder";

export interface AlumRow { name: string; from: string; now: string; uni: string; uniName: string; country: string; source?: string; lives?: string; year?: number | null; tip?: string | null; link?: string | null }
interface Api { id: string; name: string; uni: string; year: number | null; home: string; lives: string; job: string | null; employer: string | null; link: string | null; tip: string | null }
type N = Dict["n1"];
const GCC = ["AE", "SA", "QA", "OM", "BH", "KW"];

export function LinkedInPicker({ unis, d }: { unis: { slug: string; name: string; url: string }[]; d: N }) {
  const [s, setS] = useState("");
  const u = unis.find((x) => x.slug === s);
  return (
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
      <label className="grid gap-1 text-sm font-bold">{d.alPick}
        <select value={s} onChange={(e) => setS(e.target.value)} className="h-12 w-full min-w-0 rounded-xl border-2 border-night bg-white px-3 text-base font-medium" >
          <option value="">…</option>
          {unis.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
      </label>
      {u ? <a href={u.url} target="_blank" rel="noopener nofollow" className="btn-pop inline-flex min-h-12 items-center justify-center gap-2 self-end rounded-2xl bg-electric px-5 font-bold text-white">{d.alOpen} <ExternalLink className="size-4" aria-hidden /></a>
        : <span aria-disabled className="inline-flex min-h-12 items-center justify-center self-end rounded-2xl border-2 border-night/25 px-5 font-bold text-muted">{d.alOpen}</span>}
    </div>
  );
}

export function AlumniList({ lang, cn, rows, names, d, fl, more, countryLabel }: { lang: string; cn: Record<string, string>; rows: AlumRow[]; names: Record<string, { n: string; c: string }>; d: N; fl: FilterLabels; more: string; countryLabel: string }) {
  const [f, set, clear] = useUrlFilters({ q: "", country: "", from: "", uni: "" });
  const [shown, setShown] = useState(18);
  const [own, setOwn] = useState<AlumRow[]>([]);
  useEffect(() => {
    fetch("/api/alumni").then((r) => (r.ok ? r.json() : { list: [] })).then((j: { list: Api[] }) =>
      setOwn(j.list.filter((x) => names[x.uni]).map((x) => ({ name: x.name, from: x.home, now: [x.job, x.employer].filter(Boolean).join(", "), uni: x.uni, uniName: names[x.uni].n, country: names[x.uni].c, lives: x.lives, year: x.year, tip: x.tip, link: x.link })))).catch(() => {});
  }, [names]);
  // The server sorts names once: browsers and Node do not always agree on alphabetical order
  const order = useMemo(() => [...Object.keys(cn), ...Object.keys(names)], [cn, names]);
  const all = useMemo(() => [...own, ...rows], [own, rows]);
  const ok = (x: AlumRow, skip = "") => (skip === "country" || !f.country || x.country === f.country) && (skip === "from" || !f.from || x.from === f.from) && (skip === "uni" || !f.uni || x.uni === f.uni) && (!f.q || `${x.name} ${x.now} ${x.uniName}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  const list = all.filter((x) => ok(x));
  const opt = (k: "from" | "uni" | "country", l: (v: string) => string, emoji = false) => {
    const m = new Map<string, number>();
    all.filter((x) => ok(x, k)).forEach((x) => m.set(x[k], (m.get(x[k]) ?? 0) + 1));
    return [...m].map(([v, n]) => ({ v, l: l(v), n, ...(emoji ? { emoji: flag(v) } : {}) })).sort((a, b) => order.indexOf(a.v) - order.indexOf(b.v));
  };
  const pick = (k: string) => (v: string) => { setShown(18); set({ [k]: v } as Partial<typeof f>); };
  return (
    <div>
      <FilterBar labels={fl} q={f.q} setQ={pick("q")} count={list.length} countText={String(list.length)} onClear={clear}
        country={{ key: "country", label: countryLabel, value: f.country, options: opt("country", (v) => (cn[v] ?? v), true), set: pick("country") }}
        facets={[{ key: "from", label: d.alFrom, value: f.from, options: opt("from", (v) => `${flag(v)} ${(cn[v] ?? v)}`), set: pick("from") }, { key: "uni", label: d.alUni, value: f.uni, options: opt("uni", (v) => names[v]?.n ?? v), set: pick("uni") }]} />
      <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, shown).map((x) => (
          <li key={x.name + x.uni} className="card flex flex-col p-4">
            <p className="font-display text-lg font-extrabold leading-snug"><span aria-hidden>{flag(x.from)}</span> <bdi>{x.name}</bdi></p>
            <p className="mt-1 text-sm text-muted">{d.alFrom}: {(cn[x.from] ?? x.from)}{x.lives ? <><br />{d.alNow}: {(cn[x.lives] ?? x.lives)}</> : null}</p>
            {x.now ? <p className="mt-2 font-semibold" lang={x.source ? "en" : undefined}>{x.now}</p> : null}
            {x.tip ? <p className="mt-2 rounded-xl bg-sand-100 p-3 text-sm" dir="auto">{x.tip}</p> : null}
            <p className="mt-auto pt-3 text-sm"><Link href={`/${lang}/universities/${x.uni}`} className="font-bold underline">{x.uniName}</Link>{x.year ? <> ({fmt(d.alClass, { year: x.year })})</> : null}</p>
            <p className="flex flex-wrap items-center gap-2 text-sm">
              {x.lives && GCC.includes(x.lives) ? <span className="rounded-full bg-ok-soft px-2.5 py-1 text-xs font-bold text-ok">{d.alWork}</span> : null}
              {x.source ?? x.link ? <a href={x.source ?? x.link!} target="_blank" rel="noopener nofollow ugc" className="inline-flex min-h-11 items-center gap-1 underline">{x.source ? new URL(x.source).hostname.replace(/^www\.|^en\./, "") : "LinkedIn"} <ExternalLink className="size-3.5" aria-hidden /></a> : null}
            </p>
          </li>
        ))}
      </ul>
      {list.length > shown ? <More n={list.length - shown} onClick={() => setShown((n) => n + 18)} label={more} /> : null}
    </div>
  );
}

export function JoinForm({ unis, cn, d }: { unis: { slug: string; name: string }[]; cn: Record<string, string>; d: N }) {
  const [st, setSt] = useState<"" | "busy" | "ok" | "err">("");
  const t = useRef(0);
  useEffect(() => { t.current = Date.now(); }, []);
  const isos = Object.entries(cn).map(([v, l]) => ({ v, l }));
  if (st === "ok") return <p role="status" className="flex gap-3 rounded-2xl bg-ok-soft p-5 font-bold text-ok"><CheckCircle2 className="size-6 shrink-0" aria-hidden />{d.alOk}</p>;
  const c = "h-12 w-full min-w-0 rounded-xl border border-night/25 bg-white px-3 text-base";
  const L = ({ l, children, wide }: { l: string; children: React.ReactNode; wide?: boolean }) => <label className={`grid gap-1 text-sm font-medium ${wide ? "sm:col-span-2" : ""}`}>{l}{children}</label>;
  const sel = (name: string) => <select name={name} required defaultValue="" className={c}><option value="" disabled>…</option>{isos.map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}</select>;
  return (
    <form className="grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={async (e) => {
      e.preventDefault();
      const o = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, unknown>;
      setSt("busy");
      try {
        const r = await fetch("/api/alumni", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...o, agree: o.agree === "on", t: t.current }) });
        setSt((await r.json()).ok ? "ok" : "err");
      } catch { setSt("err"); }
    }}>
      {L({ l: d.alName, children: <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={c} /> })}
      {L({ l: d.alUni, children: <select name="uni" required defaultValue="" className={c}><option value="" disabled>…</option>{unis.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}</select> })}
      {L({ l: d.alYear, children: <input name="year" type="number" min={1960} max={2027} inputMode="numeric" className={c} dir="ltr" /> })}
      {L({ l: d.alHome, children: sel("home") })}
      {L({ l: d.alLives, children: sel("lives") })}
      {L({ l: d.alJob, children: <input name="job" maxLength={100} className={c} /> })}
      {L({ l: d.alEmp, children: <input name="employer" maxLength={100} className={c} /> })}
      {L({ l: d.alLink, children: <input name="link" maxLength={200} inputMode="url" placeholder="linkedin.com/in/…" className={c} dir="ltr" /> })}
      {L({ l: d.alTipL, wide: true, children: <textarea name="tip" maxLength={300} rows={2} className={`${c} h-auto py-2`} /> })}
      {L({ l: d.alEmail, wide: true, children: <input name="email" type="email" required autoComplete="email" className={c} dir="ltr" /> })}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-3 text-sm sm:col-span-2"><input name="agree" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-[var(--color-sun)]" />{d.alAgree}</label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={st === "busy"} className="btn-pop min-h-12 w-full rounded-2xl bg-sun px-6 font-bold text-white disabled:opacity-60 sm:w-auto">{d.alSend}</button>
        {st === "err" ? <p role="alert" className="mt-2 text-sm font-bold text-risk">{d.alErr}</p> : null}
      </div>
    </form>
  );
}
