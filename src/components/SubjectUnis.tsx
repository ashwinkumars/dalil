"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Dict } from "@/i18n/dictionaries";
import { countryOptions, regionOptions, type GeoItem } from "@/lib/geo";
import { flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { UniLogo } from "./UniLogo";
import { More } from "./ScholarshipFinder";

export interface SubjRow { slug: string; name: string; logo?: string; website: string; initials: string; city: string; country: string; region: string; levels: string[]; fee?: string; feeN?: number; rank?: string; rankN: number; progs: string[] }

export function SubjectUnis({ lang, intl, rows, d, regions, levels, fl, labels }: { lang: string; intl: string; rows: SubjRow[]; d: Dict["n1"]; regions: Record<string, string>; levels: Record<string, string>; fl: FilterLabels; labels: { country: string; region: string; more: string; sortFee: string; sort: string } }) {
  const [f, set, clear] = useUrlFilters({ q: "", country: "", region: "", level: "", sort: "" });
  const [shown, setShown] = useState(20);
  const ok = (x: SubjRow, skip = "") => (skip === "country" || !f.country || x.country === f.country) && (!f.region || x.region === f.region) && (!f.level || x.levels.includes(f.level)) && (f.sort !== "fee" || !!x.fee) && (!f.q || `${x.name} ${x.city} ${x.progs.join(" ")}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => { const l = rows.filter((x) => ok(x)); return f.sort === "fee" ? l.sort((a, b) => a.feeN! - b.feeN!) : l; }, [rows, f]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(rows.filter((x) => ok(x, "country")) as unknown as GeoItem[], intl), [rows, f]);
  const pick = (k: string) => (v: string) => { setShown(20); set(k === "country" ? { country: v, region: "" } : ({ [k]: v } as Partial<typeof f>)); };
  const lv = [...new Set(rows.flatMap((r) => r.levels))];
  return (
    <div>
      <FilterBar labels={fl} q={f.q} setQ={pick("q")} count={list.length} countText={fmt(d.sbHow, { n: list.length })} onClear={() => { clear(); setShown(20); }}
        country={{ key: "country", label: labels.country, value: f.country, options: cOpts, set: pick("country") }}
        facets={[
          { key: "region", label: labels.region, value: f.region, options: regionOptions(rows as unknown as GeoItem[], f.country, regions), set: pick("region") },
          { key: "level", label: d.sbLevel, value: f.level, options: Object.keys(levels).filter((l) => lv.includes(l)).map((l) => ({ v: l, l: levels[l] })), set: pick("level") },
          { key: "sort", label: labels.sort, value: f.sort, options: [{ v: "fee", l: labels.sortFee }], set: pick("sort") },
        ]} />
      <ul className="mt-2 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {list.slice(0, shown).map((x) => (
          <li key={x.slug} className="card relative p-4">
            <div className="flex items-center gap-3">
              <UniLogo name={x.name} logo={x.logo} website={x.website} initials={x.initials} />
              <div className="min-w-0 flex-1">
                <h3 className="font-bold leading-snug"><Link href={`/${lang}/universities/${x.slug}`} className="after:absolute after:inset-0">{x.name}</Link></h3>
                <p className="text-sm text-muted">{flag(x.country)} {x.city}</p>
              </div>
            </div>
            <p className="mt-3 flex flex-wrap gap-1.5 text-xs font-bold">
              {x.rank ? <span dir="ltr" className="rounded-full bg-mango-soft px-2.5 py-1">{x.rank}</span> : null}
              {x.fee ? <span className="rounded-full bg-ok-soft px-2.5 py-1 text-ok">{d.sbFrom} <span dir="ltr">{x.fee}</span></span> : null}
            </p>
            {x.progs.length ? <p className="mt-2 text-sm leading-relaxed" lang="en">{x.progs.slice(0, 4).join("; ")}</p> : null}
          </li>
        ))}
      </ul>
      {list.length > shown ? <More n={list.length - shown} onClick={() => setShown((n) => n + 20)} label={labels.more} /> : null}
    </div>
  );
}

export function SubjectGrid({ lang, items, d }: { lang: string; items: { id: string; name: string; emoji: string; lead: string; n: number; interests: string[] }[]; d: Dict["n1"] }) {
  const [f, set] = useUrlFilters({ like: "" });
  const all = ["people", "build", "numbers", "tech", "create", "words", "nature", "travel"];
  const E: Record<string, string> = { people: "🤝", build: "🔧", numbers: "🔢", tech: "💻", create: "🎨", words: "📖", nature: "🌱", travel: "✈️" };
  const tone = ["bg-white", "bg-gold", "bg-mango-soft", "bg-palm-soft", "bg-sun-soft"];
  return (
    <div>
      <div role="group" aria-label={d.sbInterest} className="no-scrollbar -mx-4 mb-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <span className="shrink-0 font-bold">{d.sbInterest}</span>
        {all.map((t) => <button key={t} type="button" aria-pressed={f.like === t} onClick={() => set({ like: f.like === t ? "" : t })} className={`h-11 shrink-0 rounded-full border-2 border-night px-4 text-sm font-bold ${f.like === t ? "bg-gold" : "bg-white"}`}><span aria-hidden>{E[t]}</span> {d[`in_${t}` as "in_people"]}</button>)}
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.filter((x) => !f.like || x.interests.includes(f.like)).map((x, i) => (
          <li key={x.id} className={`card relative flex flex-col p-5 ${tone[i % 5]}`}>
            <span aria-hidden className="text-4xl">{x.emoji}</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold"><Link href={`/${lang}/subjects/${x.id}`} className="after:absolute after:inset-0">{x.name}</Link></h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed" lang="en">{x.lead}</p>
            <p className="mt-3 text-sm font-bold">{fmt(d.sbHow, { n: x.n })}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
