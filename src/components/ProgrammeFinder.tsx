"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SlimRow } from "@/data/programmes";
import { fmt } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";
import { flag } from "@/data/countries";
import { FilterBar, useUrlFilters, type FilterLabels, type Opt } from "./FilterBar";
import { UniLogo } from "./UniLogo";

type Res = { n: number; rows: SlimRow[] };

/** Searches every programme on the server, so phones never download the whole list. */
export function ProgrammeFinder({ lang, d, fl, first, countries, subjects }: { lang: string; d: Dict["v6"]; fl: FilterLabels; first: Res; countries: Opt[]; subjects: Record<string, string> }) {
  const [f, set, clear] = useUrlFilters({ q: "", country: "", level: "", subject: "" });
  const [res, setRes] = useState<Res>(first);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const run = useRef(0);
  const url = (from: number) => `/api/programmes?${new URLSearchParams(Object.entries({ q: f.q.trim(), c: f.country, g: f.level, s: f.subject, from: from ? String(from) : "" }).filter(([, v]) => v))}`;
  const load = async (from: number) => {
    const id = ++run.current;
    setBusy(true);
    setErr(false);
    try {
      const r = (await (await fetch(url(from))).json()) as Res;
      if (id === run.current) setRes((p) => (from ? { n: r.n, rows: [...p.rows, ...r.rows] } : r));
    } catch {
      if (id === run.current) setErr(true);
    } finally {
      if (id === run.current) setBusy(false);
    }
  };
  useEffect(() => {
    if (!f.q && !f.country && !f.level && !f.subject) { run.current++; setRes(first); setBusy(false); return; }
    const t = setTimeout(() => void load(0), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.q, f.country, f.level, f.subject]);
  const levels: Record<string, string> = { ug: d.pgUg, pg: d.pgPg, phd: d.pgPhd, pro: d.pgPro };
  return (
    <div>
      <div role="group" aria-label={d.pgLevel} className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {["", "ug", "pg", "phd", "pro"].map((g) => (
          <button key={g} type="button" aria-pressed={f.level === g} onClick={() => set({ level: g })} className={`inline-flex h-11 shrink-0 items-center rounded-full border-2 border-night px-4 text-sm font-bold ${f.level === g ? "bg-gold" : "bg-white"}`}>{g ? levels[g] : d.pgAll}</button>
        ))}
      </div>
      <FilterBar
        labels={fl} q={f.q} setQ={(q) => set({ q })} count={res.n} countText={fmt(d.pgCount, { n: res.n })} onClear={clear}
        country={{ key: "country", label: d.footCountries, value: f.country, options: countries, set: (country) => set({ country }) }}
        facets={[{ key: "subject", label: d.etField, value: f.subject, options: Object.entries(subjects).map(([v, l]) => ({ v, l })), set: (subject) => set({ subject }) }]}
      />
      {err ? <p role="alert" className="rounded-2xl bg-risk-soft p-4 font-semibold text-risk">{d.pgErr}</p> : null}
      {!err && !res.n ? <p className="card p-6 text-muted">{d.pgEmpty}</p> : null}
      <ul aria-busy={busy} className={`mt-2 grid grid-cols-1 gap-3 md:grid-cols-2 ${busy ? "opacity-60" : ""}`}>
        {res.rows.map((r) => (
          <li key={`${r.slug}/${r.id}`}>
            <Link href={`/${lang}/universities/${r.slug}/programmes/${r.id}`} className="flex h-full items-start gap-3 rounded-2xl border-2 border-night/20 bg-white p-4 hover:border-night hover:bg-mango-soft">
              <UniLogo name={r.uni} logo={r.logo} website="" initials={r.uni.slice(0, 2)} size="sm" />
              <span className="min-w-0">
                <span className="block font-bold leading-snug" lang="en"><bdi>{r.n}</bdi></span>
                <span className="mt-1 block text-sm text-muted">{flag(r.c)} {r.uni}, {r.city}</span>
                <span className="mt-1 block text-xs font-semibold text-night/70">{[levels[r.g], r.y ? (r.y === 1 ? d.prYear : fmt(d.prYears, { n: r.y })) : r.mo ? fmt(d.prMonths, { n: r.mo }) : ""].filter(Boolean).join(", ")}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {res.rows.length < res.n && !err ? <button type="button" disabled={busy} onClick={() => void load(res.rows.length)} className="btn-pop mx-auto mt-7 flex min-h-12 items-center rounded-2xl bg-white px-6 font-bold disabled:opacity-60">{d.pgMore}</button> : null}
    </div>
  );
}
