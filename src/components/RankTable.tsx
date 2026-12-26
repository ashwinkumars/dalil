"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { RankRow } from "@/lib/rank-rows";
import type { RankKey } from "@/data/rankings";
import { countryOptions, regionName, type GeoItem } from "@/lib/geo";
import { flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { More } from "./ScholarshipFinder";
import { UniLogo } from "./UniLogo";

const PAGE = 25;
const TABLES: { k: RankKey; l: string; world: boolean }[] = [
  { k: "qsWorld", l: "QS World 2027", world: true },
  { k: "theWorld", l: "THE World 2027", world: true },
  { k: "arwu", l: "ShanghaiRanking 2026", world: true },
  { k: "qsArab", l: "QS Arab Region 2027", world: false },
  { k: "theArab", l: "THE Arab 2027", world: false },
];

export function RankTable({ lang, intl, rows, d, fl, more, fixed }: { lang: string; intl: string; rows: RankRow[]; d: Dict["n1"]; fl: FilterLabels; more: string; fixed?: string }) {
  const [f, set, clear] = useUrlFilters({ q: "", country: "", table: "" });
  const [shown, setShown] = useState(PAGE);
  const t = f.table as RankKey | "";
  const ok = (x: RankRow, skip = "") =>
    (skip === "country" || !f.country || x.country === f.country) && (!t || !!x.r[t]) && (!f.q || `${x.name} ${x.short ?? ""} ${x.city}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => { const l = rows.filter((x) => ok(x)); if (t) l.sort((a, b) => a.r[t]!.n - b.r[t]!.n || a.name.localeCompare(b.name)); return l; }, [rows, f]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(rows.filter((x) => ok(x, "country")) as unknown as GeoItem[], intl), [rows, f]);
  const pick = (k: string) => (v: string) => { setShown(PAGE); set({ [k]: v } as Partial<typeof f>); };
  const chip = (on: boolean) => `inline-flex h-11 shrink-0 items-center rounded-full border-2 border-night px-4 text-sm font-bold ${on ? "bg-gold" : "bg-white"}`;
  return (
    <div>
      <div role="group" aria-label={d.rkTable} className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={!t} onClick={() => pick("table")("")} className={chip(!t)}>{d.rkAll}</button>
        {TABLES.map((x) => <button type="button" key={x.k} aria-pressed={t === x.k} onClick={() => pick("table")(x.k)} className={chip(t === x.k)} lang="en">{x.l}</button>)}
      </div>
      <FilterBar labels={fl} q={f.q} setQ={pick("q")} count={list.length} countText={fmt(d.rkCount, { n: list.length })} onClear={() => { clear(); setShown(PAGE); }} facets={[]}
        country={fixed ? undefined : { key: "country", label: d.rkBy, value: f.country, options: cOpts, set: pick("country") }} />
      {list.length === 0 ? <p className="card p-6 text-muted">{d.rkEmpty}</p> : null}
      <ol className="mt-2 grid grid-cols-1 gap-3">
        {list.slice(0, shown).map((x) => {
          const main = t ? x.r[t]! : null;
          return (
            <li key={x.slug} className="card relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <UniLogo name={x.name} logo={x.logo} website={x.website} initials={x.short ?? x.name.slice(0, 2)} />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-extrabold leading-snug sm:text-lg"><Link href={`/${lang}/universities/${x.slug}`} className="after:absolute after:inset-0">{x.name}</Link></h3>
                  <p className="text-sm text-muted">{flag(x.country)} {x.city}{main ? <> <b className="text-night">{fmt(d.rkNatN, { n: main.c, country: regionName(x.country, intl) })}</b></> : null}</p>
                </div>
              </div>
              {main ? (
                <p className="font-display text-3xl font-extrabold sm:text-end" dir="ltr">#{main.t}</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5 sm:max-w-[55%] sm:justify-end">
                  {TABLES.filter((y) => x.r[y.k]).map((y) => (
                    <li key={y.k} dir="ltr" className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-night/15 ${y.world ? "bg-mango-soft" : "bg-palm-soft"}`}>{y.l.replace(/ 20\d\d| Region/g, "")} #{x.r[y.k]!.t}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      {list.length > shown ? <More onClick={() => setShown((n) => n + PAGE)} label={more} n={list.length - shown} /> : null}
    </div>
  );
}
