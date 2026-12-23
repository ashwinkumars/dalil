"use client";

import { useState } from "react";
import type { CountryId } from "@/data/types";
import type { PayRow } from "@/lib/work";
import type { RoleId } from "@/data/work-gulf";
import { gulf } from "@/data/countries-gcc";
import { regionName } from "@/lib/geo";
import { fmt, money } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

export function PayExplorer({ rows, emoji, d, intl }: { rows: PayRow[]; emoji: Record<string, string>; d: Pick<Dict, "v5">; intl: string }) {
  const v = d.v5;
  const [role, setRole] = useState<RoleId>(rows[0]?.role);
  const row = rows.find((r) => r.role === role);
  if (!row) return null;
  const list = gulf.filter((g) => row.by[g.id]).map((g) => ({ g, p: row.by[g.id as CountryId]! })).sort((a, b) => b.p.aed - a.p.aed);
  const max = Math.max(...list.map((x) => x.p.aed), 1);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
      <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:content-start lg:overflow-visible lg:px-0" role="group" aria-label={v.j_role}>
        {rows.map((r) => (
          <button key={r.role} type="button" onClick={() => setRole(r.role)} aria-pressed={r.role === role} className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full border-2 border-night px-4 text-sm font-bold ${r.role === role ? "bg-night text-white" : "bg-white"}`}>
            <span aria-hidden>{emoji[r.role]}</span> {v.roles[r.role]}
          </button>
        ))}
      </div>
      <div className="card p-4 sm:p-6">
        <h3 className="font-display text-xl font-extrabold sm:text-2xl"><span aria-hidden>{emoji[role]}</span> {v.roles[role]}</h3>
        <ol className="mt-4 grid gap-4">
          {list.map(({ g, p }, i) => (
            <li key={g.id}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold">{g.emoji} {regionName(g.id, intl)}</span>
                <span className="text-end font-display text-lg font-extrabold tabular-nums">{money(p.avg, g.currency, intl)}</span>
              </div>
              <div className="mt-1 h-4 overflow-hidden rounded-full border-2 border-night bg-white">
                <div className={`h-full ${i === 0 ? "bg-sun" : "bg-electric"}`} style={{ width: `${(p.aed / max) * 100}%` }} />
              </div>
              <p className="mt-1 text-xs font-medium text-muted">
                {g.currency !== "AED" ? `≈ ${money(p.aed, "AED", intl)} · ` : ""}
                {fmt(v.j_range, { a: money(p.min, g.currency, intl), b: money(p.max, g.currency, intl) })} · {fmt(v.j_n, { n: p.n })}
                {p.open ? ` · ${fmt(v.j_open, { n: p.open })}` : ""}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
