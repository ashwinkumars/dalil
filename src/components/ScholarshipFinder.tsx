"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import type { SchRow } from "@/lib/scholarships";
import { countryOptions, regionName, regionOptions, type GeoItem } from "@/lib/geo";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

type D = { v5: Dict["v5"]; emirates: Dict["emirates"]; levels: Dict["levels"]; official: string; empty: string; more: string; region: string; level: string };
const PAGE = 20;

export function ScholarshipFinder({ lang, intl, rows, d, fl }: { lang: string; intl: string; rows: SchRow[]; d: D; fl: FilterLabels }) {
  const v = d.v5;
  const [f, set, clear] = useUrlFilters({ q: "", country: "", region: "", level: "", who: "", cover: "", type: "" });
  const [shown, setShown] = useState(PAGE);

  const match = (r: SchRow, skip = "") => {
    if (skip !== "country" && f.country && r.country !== f.country) return false;
    if (skip !== "region" && f.region && r.region !== f.region) return false;
    if (f.level && r.level !== f.level && r.level !== "all") return false;
    if (f.who && r.forWhom !== f.who && !(f.who === "intl" && r.forWhom === "open")) return false;
    if (f.cover && r.cover !== f.cover) return false;
    if (f.type && r.kind !== f.type) return false;
    const n = f.q.trim().toLowerCase();
    return !n || `${r.name} ${r.uni} ${r.value ?? ""} ${r.who}`.toLowerCase().includes(n);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => rows.filter((r) => match(r)), [rows, f]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(rows.filter((r) => match(r, "country")) as unknown as GeoItem[], intl), [rows, f]);
  const rOpts = useMemo(() => regionOptions(rows as unknown as GeoItem[], f.country, d.emirates), [rows, f.country, d.emirates]);
  const pick = (k: string) => (x: string) => {
    setShown(PAGE);
    set(k === "country" ? { country: x, region: "" } : ({ [k]: x } as Partial<typeof f>));
  };

  return (
    <div>
      <FilterBar
        labels={fl}
        q={f.q}
        setQ={pick("q")}
        count={list.length}
        countText={fmt(v.s_count, { n: list.length })}
        onClear={() => { clear(); setShown(PAGE); }}
        country={{ key: "country", label: v.country, value: f.country, options: cOpts, set: pick("country") }}
        facets={[
          { key: "region", label: d.region, value: f.region, options: rOpts, set: pick("region") },
          { key: "who", label: v.s_who, value: f.who, options: [{ v: "intl", l: v.s_whoIntl }, { v: "local", l: v.s_whoLocal }], set: pick("who") },
          { key: "level", label: d.level, value: f.level, options: [{ v: "ug", l: v.s_ug }, { v: "pg", l: v.s_pg }], set: pick("level") },
          { key: "cover", label: v.s_cover, value: f.cover, options: [{ v: "full", l: v.s_full }, { v: "part", l: v.s_part }, { v: "other", l: v.s_otherCover }], set: pick("cover") },
          { key: "type", label: v.s_type, value: f.type, options: (["gov", "merit", "need", "research", "family", "work", "sport", "other"] as const).map((k) => ({ v: k, l: v[`sk_${k}`] })), set: pick("type") },
        ]}
      />
      {list.length === 0 ? <p className="card mt-2 p-6 text-muted">{d.empty}</p> : null}
      <ul className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
        {list.slice(0, shown).map((r) => (
          <li key={r.id} className={`card flex flex-col p-4 ${r.kind === "gov" ? "bg-mango-soft" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-base font-extrabold leading-snug" lang="en">{r.name}</h2>
              {r.pct ? <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ring-2 ring-night ${r.cover === "full" ? "bg-ok text-white" : "bg-gold"}`}>{r.cover === "full" ? v.s_full : fmt(v.s_upTo, { n: r.pct })}</span> : r.cover === "full" ? <span className="shrink-0 rounded-full bg-ok px-2.5 py-1 text-xs font-extrabold text-white ring-2 ring-night">{v.s_full}</span> : null}
            </div>
            <p className="mt-1 text-sm font-semibold text-muted">
              {flag(r.country)}{" "}
              {r.slug ? <Link href={`/${lang}/universities/${r.slug}#scholarships`} className="underline-offset-2 hover:underline">{r.uni}</Link> : `${v.sk_gov} · ${regionName(r.country, intl)}`}
            </p>
            {r.value ? <p className="mt-2 text-sm font-semibold" lang="en">💰 {r.value}</p> : null}
            {r.who ? <p className="mt-1.5 text-sm leading-relaxed text-night/80" lang="en">{r.who}</p> : null}
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
              {r.level !== "all" ? <Tag>{r.level === "ug" ? v.s_ug : v.s_pg}</Tag> : null}
              {r.forWhom !== "open" ? <Tag>{r.forWhom === "intl" ? v.s_whoIntl : v.s_whoLocal}</Tag> : null}
              {r.kind !== "other" ? <Tag>{v[`sk_${r.kind}`]}</Tag> : null}
              {r.url ? (
                <a href={r.url} target="_blank" rel="noopener nofollow" className="ms-auto inline-flex h-11 items-center gap-1 text-sm font-bold text-electric">
                  {d.official} <ExternalLink className="size-4" aria-hidden />
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <More n={list.length - shown} onClick={() => setShown(shown + PAGE)} label={d.more} />
    </div>
  );
}

const Tag = ({ children }: { children: React.ReactNode }) => <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold">{children}</span>;

export function More({ n, onClick, label }: { n: number; onClick: () => void; label: string }) {
  if (n <= 0) return null;
  return (
    <div className="mt-6 text-center">
      <button type="button" onClick={onClick} className="btn-pop h-12 rounded-2xl bg-white px-6 font-bold">
        {label} ({n})
      </button>
    </div>
  );
}
