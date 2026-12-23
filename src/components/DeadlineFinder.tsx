"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarClock, ExternalLink } from "lucide-react";
import type { DeadlineRow } from "@/lib/deadline-rows";
import type { AdmissionWindow, Level, SubjectId } from "@/data/types";
import { nextStart } from "@/lib/intakes";
import { countryOptions, regionOptions } from "@/lib/geo";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { More } from "./ScholarshipFinder";
import { UniLogo } from "./UniLogo";
import { initials } from "./ui";
import { flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

type D = { v5: Dict["v5"]; emirates: Dict["emirates"]; levels: Dict["levels"]; subjects: Dict["subjects"]; more: string; region: string; level: string; subject: string; intake: string; official: string; empty: string };
const PAGE = 20;
const DAY = 864e5;
type Status = { k: "closing" | "open" | "opens" | "starts" | "closed"; days: number; date?: string };

function status(w: AdmissionWindow, now: number): Status | null {
  const t = (x?: string) => (x ? Date.parse(`${x}T23:59:59`) : NaN);
  const o = t(w.opens), c = t(w.closes), s = t(w.starts);
  if (o > now + DAY) return { k: "opens", days: Math.ceil((o - now) / DAY), date: w.opens };
  if (c >= now) return { k: c - now < 30 * DAY ? "closing" : "open", days: Math.floor((c - now) / DAY), date: w.closes };
  if (c < now) return { k: "closed", days: 0, date: w.closes };
  if (s >= now) return { k: "starts", days: Math.ceil((s - now) / DAY), date: w.starts };
  return null;
}

export function DeadlineFinder({ lang, intl, rows, d, fl }: { lang: string; intl: string; rows: DeadlineRow[]; d: D; fl: FilterLabels }) {
  const v = d.v5;
  const [f, set, clear] = useUrlFilters({ q: "", country: "", region: "", level: "", subject: "", month: "", dated: "" });
  const [shown, setShown] = useState(PAGE);
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);
  const mName = (m: number, style: "long" | "short" = "long") => new Intl.DateTimeFormat(intl, { month: style }).format(new Date(2027, m - 1, 1));
  const dName = (iso: string) => new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${iso}T12:00:00`));

  const progsOf = (r: DeadlineRow) => {
    const n = f.q.trim().toLowerCase();
    const inName = n && r.name.toLowerCase().includes(n);
    return r.progs.map((p) => p.split("|")).filter(([l, s, name]) => (!f.level || l === f.level) && (!f.subject || s === f.subject) && (!n || inName || name.toLowerCase().includes(n)));
  };
  const winOf = (r: DeadlineRow) => r.windows.filter((w) => (!f.level || !w.levels || w.levels.includes(f.level as Level)) && (!f.month || w.month === Number(f.month)));
  const ok = (r: DeadlineRow, skip = "") => {
    if (skip !== "country" && ((f.country && r.country !== f.country) || (f.region && r.region !== f.region))) return false;
    if (f.level && !r.levels.includes(f.level as Level)) return false;
    if (f.subject && !r.subjects.includes(f.subject as SubjectId)) return false;
    if (f.month && !r.months.includes(Number(f.month))) return false;
    if (f.dated && !winOf(r).some((w) => w.closes || w.opens || w.starts)) return false;
    const n = f.q.trim().toLowerCase();
    return !n || r.name.toLowerCase().includes(n) || progsOf(r).length > 0;
  };
  /** Sort: live deadlines first (soonest), then dated starts, then known months, then undated */
  const key = (r: DeadlineRow) => {
    const st = winOf(r).map((w) => status(w, now || Date.parse("2026-12-23"))).filter((s): s is Status => !!s && s.k !== "closed").map((s) => s.days);
    if (st.length) return Math.min(...st);
    return r.months.length ? 2000 : 5000;
  };
  const list = useMemo(
    () => rows.filter((r) => ok(r)).map((r) => ({ r, k: key(r) })).sort((a, b) => a.k - b.k || a.r.name.localeCompare(b.r.name)).map((x) => x.r),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, f, now],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(rows.filter((r) => ok(r, "country")), intl), [rows, f]);
  const months = [...new Set(rows.flatMap((r) => r.months))].sort((a, b) => a - b);
  const pick = (k: string) => (x: string) => {
    setShown(PAGE);
    set(k === "country" ? { country: x, region: "" } : ({ [k]: x } as Partial<typeof f>));
  };
  const TONE = { closing: "bg-risk text-white", open: "bg-ok text-white", opens: "bg-electric text-white", starts: "bg-sand-200 text-night", closed: "bg-sand-100 text-muted" };
  const say = (s: Status) => fmt(v[`d_${s.k}`], { n: s.days, date: s.date ? dName(s.date) : "" });

  return (
    <div>
      <FilterBar
        labels={fl}
        q={f.q}
        setQ={pick("q")}
        count={list.length}
        countText={fmt(v.d_count, { n: list.length })}
        onClear={() => { clear(); setShown(PAGE); }}
        country={{ key: "country", label: v.country, value: f.country, options: cOpts, set: pick("country") }}
        facets={[
          { key: "region", label: d.region, value: f.region, options: regionOptions(rows, f.country, d.emirates), set: pick("region") },
          { key: "level", label: d.level, value: f.level, options: (Object.keys(d.levels) as Level[]).map((l) => ({ v: l, l: d.levels[l] })), set: pick("level") },
          { key: "subject", label: d.subject, value: f.subject, options: (Object.keys(d.subjects) as SubjectId[]).map((l) => ({ v: l, l: d.subjects[l] })), set: pick("subject") },
          { key: "month", label: v.d_starts_in, value: f.month, options: months.map((m) => ({ v: String(m), l: mName(m) })), set: pick("month") },
          { key: "dated", label: v.d_dates, value: f.dated, options: [{ v: "1", l: v.d_datedOnly }], set: pick("dated") },
        ]}
      />
      {list.length === 0 ? <p className="card mt-2 p-6 text-muted">{d.empty}</p> : null}
      <ul className="mt-2 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {list.slice(0, shown).map((r) => {
          const wins = winOf(r);
          const progs = progsOf(r);
          const next = nextStart(r.months, now ? new Date(now) : new Date("2026-12-23"));
          return (
            <li key={r.slug} className="card p-4">
              <div className="flex items-start gap-3">
                <UniLogo name={r.name} logo={r.logo} website={r.website} initials={initials(r.name)} size="sm" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-extrabold leading-tight sm:text-lg">
                    <Link href={`/${lang}/universities/${r.slug}`} className="hover:underline">{r.name}</Link>
                  </h2>
                  <p className="text-sm font-medium text-muted">{flag(r.country)} {r.country === "AE" ? d.emirates[r.region] : r.city}</p>
                </div>
              </div>
              {r.months.length ? (
                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-sm font-semibold">
                  <CalendarClock className="size-4 text-sun-dark" aria-hidden /> {v.d_intakes}
                  {r.months.map((m) => <span key={m} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ring-night ${next?.month === m ? "bg-gold" : "bg-white"}`}>{mName(m, "short")}</span>)}
                </p>
              ) : (
                <p className="mt-3 text-sm text-muted">{v.d_none}</p>
              )}
              {wins.some((w) => w.closes || w.opens || w.starts) ? (
                <ul className="mt-3 grid gap-2">
                  {wins.filter((w) => w.closes || w.opens || w.starts).map((w, i) => {
                    const s = status(w, now || Date.parse("2026-12-23"));
                    return (
                      <li key={i} className="rounded-xl bg-sand-50 p-3 text-sm ring-1 ring-night/15">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold" lang="en">{w.term}</span>
                          {s ? <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE[s.k]}`}>{say(s)}</span> : null}
                        </div>
                        <p className="mt-1 text-xs font-medium text-muted" lang="en">
                          {w.programs ?? (w.levels ? w.levels.map((l) => d.levels[l]).join(", ") : v.d_allProgs)}
                          {w.starts ? ` · ${fmt(v.d_classes, { date: dName(w.starts) })}` : ""}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              {progs.length ? (
                <details className="mt-3" open={!!f.q && progs.length < 8}>
                  <summary className="cursor-pointer py-1 text-sm font-bold text-electric">{fmt(v.d_progs, { n: progs.length })}</summary>
                  <ul className="mt-1 divide-y divide-night/10 text-sm" lang="en">
                    {progs.slice(0, 40).map(([l, , name], i) => {
                      const own = r.windows.find((w) => w.programs && w.closes && name.toLowerCase().includes(w.programs.toLowerCase()));
                      return (
                        <li key={i} className="flex items-baseline justify-between gap-3 py-2">
                          <span className="font-medium">{name}</span>
                          <span className="shrink-0 text-xs text-muted">{own?.closes ? dName(own.closes) : r.months.length ? r.months.map((m) => mName(m, "short")).join(" / ") : d.levels[l as Level]}</span>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ) : null}
              <a href={r.url ?? r.website} target="_blank" rel="noopener nofollow" className="mt-2 inline-flex h-11 items-center gap-1 text-sm font-bold text-electric">
                {r.url ? v.d_official : d.official} <ExternalLink className="size-4" aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
      <More n={list.length - shown} onClick={() => setShown(shown + PAGE)} label={d.more} />
    </div>
  );
}
