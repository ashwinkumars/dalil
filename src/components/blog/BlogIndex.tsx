"use client";

import Link from "next/link";
import { useState } from "react";
import type { Cluster, PostMeta } from "@/content/blog";
import { countryOptions, type GeoItem } from "@/lib/geo";
import { FilterBar, useUrlFilters, type FilterLabels } from "@/components/FilterBar";
import { More } from "@/components/ScholarshipFinder";

export function BlogIndex({ rows, clusters, fl }: { rows: Pick<PostMeta, "slug" | "title" | "desc" | "emoji" | "cluster" | "country">[]; clusters: Cluster[]; fl: FilterLabels }) {
  const [f, set, clear] = useUrlFilters({ q: "", country: "", topic: "" });
  const [shown, setShown] = useState(24);
  const ok = (x: (typeof rows)[number], skip = "") => (skip === "country" || !f.country || x.country === f.country) && (!f.topic || x.cluster === f.topic) && f.q.trim().toLowerCase().split(/\s+/).every((w) => `${x.title} ${x.desc}`.toLowerCase().includes(w));
  const list = rows.filter((x) => ok(x));
  const pick = (k: string) => (v: string) => { setShown(24); set({ [k]: v } as Partial<typeof f>); };
  return (
    <div>
      <FilterBar labels={fl} q={f.q} setQ={pick("q")} count={list.length} countText={`${list.length} guides`} onClear={clear}
        country={{ key: "country", label: "Country", value: f.country, options: countryOptions(rows.filter((x) => x.country && ok(x, "country")) as unknown as GeoItem[], "en"), set: pick("country") }}
        facets={[{ key: "topic", label: "Topic", value: f.topic, options: clusters.map((c) => ({ v: c.id, l: c.name, n: rows.filter((r) => r.cluster === c.id).length })), set: pick("topic") }]} />
      <ul className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, shown).map((p) => (
          <li key={p.slug} className="card relative flex flex-col p-5">
            <span aria-hidden className="text-3xl">{p.emoji}</span>
            <h3 className="mt-2 font-display text-lg font-extrabold leading-snug"><Link href={`/en/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.desc}</p>
          </li>
        ))}
      </ul>
      {list.length > shown ? <More n={list.length - shown} onClick={() => setShown((n) => n + 24)} label="Show more" /> : null}
    </div>
  );
}
