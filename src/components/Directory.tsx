"use client";

import type { Dict } from "@/i18n/dictionaries";
import { useMemo, useState } from "react";
import type { Gender, Level, Mode, SubjectId, University } from "@/data/types";
import { groupOf, groups, kindOf, kinds } from "@/lib/kind";
import { cOf, toAED } from "@/data/countries-gcc";
import { countryOptions, regionOptions } from "@/lib/geo";
import { UniCard, type CardDict } from "./ui";
import { More } from "./ScholarshipFinder";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/format";

type Labels = CardDict & Pick<Dict, "n1"> & {
  subjects: Record<SubjectId, string>;
  modes: Record<Mode, string>;
  filterLabels: { emirate: string; level: string; subject: string; type: string; mode: string };
};
const PAGE = 24;
const lowFee = (u: University) => {
  const f = u.fees;
  const b = f && (f.bachelor ?? f.master ?? f.mba ?? f.diploma ?? f.foundation ?? f.phd);
  return b ? toAED(u, b[0]) : Infinity;
};

export function Directory({ lang, intl, unis, d, fl }: { lang: Locale; intl: string; unis: University[]; d: Labels; fl: FilterLabels }) {
  const v = d.v5;
  const [f, set, clear] = useUrlFilters({ q: "", country: "", region: "", level: "", subject: "", kind: "", gender: "", fee: "", mode: "", sort: "" });
  const [shown, setShown] = useState(PAGE);
  const geo = useMemo(() => unis.map((u) => ({ country: cOf(u), region: u.emirate, u })), [unis]);

  const ok = (u: University, skip = "") => {
    const n = f.q.trim().toLowerCase();
    if (n && !`${u.name} ${u.shortName ?? ""} ${u.city} ${u.area ?? ""} ${u.subjects.map((s) => d.subjects[s]).join(" ")}`.toLowerCase().includes(n)) return false;
    if (skip !== "country") {
      if (f.country && cOf(u) !== f.country) return false;
      if (f.region && u.emirate !== f.region) return false;
    }
    if (f.gender && u.gender !== (f.gender as Gender) && !(f.gender !== "coed" && u.gender === "separate")) return false;
    if (f.level && !u.levels.includes(f.level as Level)) return false;
    if (f.subject && !u.subjects.includes(f.subject as SubjectId)) return false;
    if (f.kind && kindOf(u) !== f.kind && groupOf(u) !== f.kind) return false;
    if (f.mode && !u.modes.includes(f.mode as Mode)) return false;
    if (f.fee && !(lowFee(u) <= Number(f.fee))) return false;
    return true;
  };
  const list = useMemo(() => {
    const l = unis.filter((u) => ok(u));
    // By default, ranked universities first, then the ones with the most to read: no one starts on an empty page.
    const full = (u: University) => (u.fees ? 3 : 0) + (u.card?.schol ? 2 : 0) + (u.card?.videos ? 1 : 0) + (u.card?.tour ? 1 : 0) + (u.card?.logo ? 1 : 0);
    if (!f.sort) l.sort((a, b) => (a.card?.rankN ?? 1e6) - (b.card?.rankN ?? 1e6) || Number(!!b.card?.rank) - Number(!!a.card?.rank) || full(b) - full(a) || a.name.localeCompare(b.name));
    if (f.sort === "rank") l.sort((a, b) => (a.card?.rankN ?? 1e6) - (b.card?.rankN ?? 1e6));
    if (f.sort === "fee") l.sort((a, b) => lowFee(a) - lowFee(b));
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unis, f]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(geo.filter((g) => ok(g.u, "country")), intl), [geo, f]);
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
        countText={fmt(d.common.results, { n: list.length })}
        onClear={() => { clear(); setShown(PAGE); }}
        country={{ key: "country", label: d.v4.country, value: f.country, options: cOpts, set: pick("country") }}
        facets={[
          { key: "region", label: d.filterLabels.emirate, value: f.region, options: regionOptions(geo, f.country, d.emirates), set: pick("region") },
          { key: "level", label: d.filterLabels.level, value: f.level, options: (Object.keys(d.levels) as Level[]).map((k) => ({ v: k, l: d.levels[k] })), set: pick("level") },
          { key: "subject", label: d.filterLabels.subject, value: f.subject, options: (Object.keys(d.subjects) as SubjectId[]).map((k) => ({ v: k, l: d.subjects[k] })), set: pick("subject") },
          { key: "kind", label: d.v2.kindFilter, value: f.kind, options: [...groups.map((k) => ({ v: k as string, l: d.n1[({ pub: "kPub", priv: "kPriv", bran: "kBranch" } as const)[k]] })), ...(f.country === "AE" ? kinds.filter((k) => k !== "public" && k !== "private" && k !== "branch").map((k) => ({ v: k as string, l: `${d.v2[`kind_${k}`]}` })) : [])], set: pick("kind") },
          { key: "fee", label: v.u_fee, value: f.fee, options: [30000, 50000, 80000, 120000].map((n) => ({ v: String(n), l: `≤ AED ${n.toLocaleString("en")}` })), set: pick("fee") },
          { key: "gender", label: d.v4.gender, value: f.gender, options: [{ v: "coed", l: d.v4.gender_coed }, { v: "women", l: d.v4.gender_women }, { v: "men", l: d.v4.gender_men }], set: pick("gender") },
          { key: "mode", label: d.filterLabels.mode, value: f.mode, options: (Object.keys(d.modes) as Mode[]).map((k) => ({ v: k, l: d.modes[k] })), set: pick("mode") },
          { key: "sort", label: v.u_sort, value: f.sort, options: [{ v: "rank", l: v.u_sortRank }, { v: "fee", l: v.u_sortFee }], set: pick("sort") },
        ]}
      />
      {list.length === 0 ? (
        <p className="card mt-2 p-6 text-muted">{d.common.noResults}</p>
      ) : (
        <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {list.slice(0, shown).map((u) => (
            <li key={u.slug} className="min-w-0">
              <UniCard u={u} lang={lang} d={d} />
            </li>
          ))}
        </ul>
      )}
      <More n={list.length - shown} onClick={() => setShown(shown + PAGE)} label={d.v4.show_more} />
    </div>
  );
}
