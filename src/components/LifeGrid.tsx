"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Dict } from "@/i18n/dictionaries";
import { countryOptions, type GeoItem } from "@/lib/geo";
import { fmt } from "@/i18n/format";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";

export interface CityCard { id: string; name: string; country: string; cName: string; tags: string[]; lead: string; n: number; room?: string; roomV?: number }
const E: Record<string, string> = { beach: "🏖️", nature: "⛰️", history: "🏰", art: "🎨", food: "🍢", buzz: "🎡", calm: "🌿" };

export function LifeGrid({ lang, intl, rows, photos, d, fl, countryLabel, unisLabel }: { lang: string; intl: string; rows: CityCard[]; photos: Record<string, React.ReactNode>; d: Dict["n1"]; fl: FilterLabels; countryLabel: string; unisLabel: string }) {
  const [f, set, clear] = useUrlFilters({ country: "", tag: "" });
  const ok = (x: CityCard, skip = "") => (skip === "country" || !f.country || x.country === f.country) && (!f.tag || x.tags.includes(f.tag));
  const list = rows.filter((x) => ok(x));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(rows.filter((x) => ok(x, "country")) as unknown as GeoItem[], intl), [rows, f]);
  return (
    <div>
      <FilterBar labels={fl} count={list.length} countText={String(list.length)} onClear={clear} facets={[]} country={{ key: "country", label: countryLabel, value: f.country, options: cOpts, set: (v) => set({ country: v }) }} />
      <div role="group" aria-label={d.lfLike} className="no-scrollbar -mx-4 mb-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <span className="shrink-0 text-sm font-bold">{d.lfLike}</span>
        {Object.keys(E).map((t) => (
          <button key={t} type="button" aria-pressed={f.tag === t} onClick={() => set({ tag: f.tag === t ? "" : t })} className={`h-11 shrink-0 rounded-full border-2 border-night px-4 text-sm font-bold ${f.tag === t ? "bg-gold" : "bg-white"}`}><span aria-hidden>{E[t]}</span> {d[`tg_${t}` as "tg_beach"]}</button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((x) => (
          <li key={x.id} className="card relative flex flex-col overflow-hidden">
            {photos[x.id]}
            <div className="flex flex-1 flex-col p-4">
              <h3 className="font-display text-2xl font-extrabold"><Link href={`/${lang}/life/${x.id}`} className="after:absolute after:inset-0">{x.name}</Link></h3>
              <p className="text-sm font-bold text-muted">{x.cName}</p>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed" lang="en">{x.lead}</p>
              <p className="mt-3 flex flex-wrap gap-1.5">{x.tags.map((t) => <span key={t} className="rounded-full bg-mango-soft px-2.5 py-1 text-xs font-bold"><span aria-hidden>{E[t]}</span> {d[`tg_${t}` as "tg_beach"]}</span>)}</p>
              <p className="mt-auto flex flex-wrap justify-between gap-x-4 pt-3 text-sm font-semibold">
                <span>🎓 {fmt(unisLabel, { n: x.n })}</span>
                {x.room ? <span>{d.lfRoom}: <span dir="ltr">{x.room}</span></span> : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
