"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Search } from "lucide-react";
import { UniLogo } from "./UniLogo";
import type { Scholarship } from "@/data/media-types";
import { fmt } from "@/i18n/format";

export type SchUni = {
  slug: string;
  name: string;
  initials: string;
  website: string;
  logo?: string;
  emirate: string;
  emirateLabel: string;
  pageUrl?: string;
  items: Scholarship[];
};

export type SchLabels = {
  search: string;
  level: string;
  value: string;
  eligibility: string;
  official: string;
  all: string;
  ug: string;
  pg: string;
  empty: string;
  count: string;
  emirate: string;
};

function levelOf(s: Scholarship): "ug" | "pg" | "all" {
  const l = (s.level ?? "").toLowerCase();
  const ug = /ug|under|bachelor|foundation|school/.test(l);
  const pg = /pg|post|master|mba|phd|doctor|graduate(?!.*under)/.test(l);
  if (ug && !pg) return "ug";
  if (pg && !ug) return "pg";
  return "all";
}

export function ScholarshipFinder({ lang, unis, emirates, labels }: { lang: string; unis: SchUni[]; emirates: [string, string][]; labels: SchLabels }) {
  const [q, setQ] = useState("");
  const [lvl, setLvl] = useState<"" | "ug" | "pg">("");
  const [em, setEm] = useState("");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return unis
      .filter((u) => !em || u.emirate === em)
      .map((u) => ({
        ...u,
        items: u.items.filter((s) => {
          if (lvl && levelOf(s) !== lvl && levelOf(s) !== "all") return false;
          if (!needle) return true;
          return [s.name, s.eligibility, s.value, u.name].some((x) => x?.toLowerCase().includes(needle));
        }),
      }))
      .filter((u) => u.items.length);
  }, [unis, q, lvl, em]);

  const chip = (on: boolean) =>
    `inline-flex h-10 shrink-0 items-center rounded-full border-2 border-night px-4 text-sm font-bold ${on ? "bg-night text-white" : "bg-white hover:bg-sand-100"}`;

  return (
    <div>
      <div className="card flex flex-col gap-3 p-4">
        <label className="flex h-12 items-center gap-2 rounded-xl border-2 border-night bg-white px-3">
          <Search className="size-5 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search} aria-label={labels.search} className="h-full w-full bg-transparent outline-none" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label={labels.level}>
          <button type="button" className={chip(lvl === "")} onClick={() => setLvl("")}>{labels.all}</button>
          <button type="button" className={chip(lvl === "ug")} onClick={() => setLvl("ug")}>🎒 {labels.ug}</button>
          <button type="button" className={chip(lvl === "pg")} onClick={() => setLvl("pg")}>🎓 {labels.pg}</button>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={labels.emirate}>
          <button type="button" className={chip(em === "")} onClick={() => setEm("")}>{labels.all}</button>
          {emirates.map(([id, l]) => (
            <button key={id} type="button" className={chip(em === id)} onClick={() => setEm(id)}>{l}</button>
          ))}
        </div>
      </div>

      {list.length === 0 ? <p className="card mt-6 p-6 text-muted">{labels.empty}</p> : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {list.map((u) => (
          <section key={u.slug} className="card p-5">
            <div className="flex items-center gap-3">
              <UniLogo name={u.name} logo={u.logo} website={u.website} initials={u.initials} size="sm" />
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-extrabold leading-tight">
                  <Link href={`/${lang}/universities/${u.slug}#scholarships`} className="hover:underline">{u.name}</Link>
                </h2>
                <p className="text-xs font-semibold text-muted">📍 {u.emirateLabel} · {fmt(labels.count, { n: u.items.length })}</p>
              </div>
            </div>
            <ul className="mt-4 grid gap-3">
              {u.items.map((s, i) => (
                <li key={i} className="rounded-xl border-2 border-night/15 bg-sand-50 p-3" lang="en">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-bold">{s.name}</p>
                    {s.value && s.value.length <= 40 ? <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold ring-2 ring-night">{s.value}</span> : null}
                  </div>
                  {s.value && s.value.length > 40 ? <p className="mt-1 text-sm font-semibold">💰 {s.value}</p> : null}
                  {s.eligibility ? <p className="mt-1 text-sm text-night/80">{s.eligibility}</p> : null}
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-muted">
                    {s.level ? <span>{s.level}</span> : null}
                    {s.url || u.pageUrl ? (
                      <a href={s.url ?? u.pageUrl} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 text-electric hover:underline">
                        {labels.official} <ExternalLink className="size-3" aria-hidden />
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
