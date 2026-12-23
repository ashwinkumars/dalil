"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Share2, X } from "lucide-react";
import type { University, Level } from "@/data/types";
import { setCompare, useCompare } from "./CompareTray";
import { AccreditationBadges, GenderBadge, KindSticker, badgeText, type CardDict } from "./ui";
import { kindOf } from "@/lib/kind";
import { cOf, curOf, toAED } from "@/data/countries-gcc";
import type { UniRankings } from "@/data/media-types";
import { UniLogo } from "./UniLogo";
import { fmt, money } from "@/i18n/format";
import { countryName, flag } from "@/data/countries";
import type { Dict } from "@/i18n/dictionaries";

const LEVELS: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const MAX = 3;
export type CompareUni = University & { ranks?: UniRankings; nProgs?: number };

export function CompareView({ lang, intl, unis, d }: { lang: string; intl: string; unis: CompareUni[]; d: CardDict & { compare: Dict["compare"]; modes: Dict["modes"]; subjects: Dict["subjects"] } }) {
  const v = d.v5;
  const sp = useSearchParams();
  const [list, toggle] = useCompare();
  const fromUrl = useMemo(() => (sp?.get("u") ?? "").split(",").filter(Boolean).slice(0, MAX), [sp]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (fromUrl.length) setCompare(fromUrl);
    setMounted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const slugs = mounted ? list : fromUrl;
  const items = slugs.map((s) => unis.find((u) => u.slug === s)).filter(Boolean) as CompareUni[];
  const month = (m: number) => new Intl.DateTimeFormat(intl, { month: "short" }).format(new Date(2027, m - 1, 1));

  const groups: [string, [string, (u: CompareUni) => React.ReactNode, ((u: CompareUni) => number | undefined)?][]][] = [
    [v.c_basics, [
      [d.compare.location, (u) => `${flag(cOf(u))} ${cOf(u) === "AE" ? d.emirates[u.emirate] : `${u.city}, ${countryName(cOf(u), intl)}`}`],
      [d.v2.kindFilter, (u) => <KindSticker kind={kindOf(u)} label={d.v2[`kind_${kindOf(u)}`]} tilt={false} className="!text-xs" />],
      [d.compare.accreditation, (u) => <AccreditationBadges u={u} d={d} compact />],
      [d.v4.gender, (u) => (u.gender ? <GenderBadge g={u.gender} d={d} /> : v.notStated)],
      [d.uni.founded, (u) => u.founded ?? v.notStated],
    ]],
    [d.uni.rankings, [
      [`QS ${d.v2.rankWorld}`, (u) => (u.ranks?.qsWorld ? `#${u.ranks.qsWorld.rank}` : "—"), (u) => num(u.ranks?.qsWorld?.rank)],
      [`THE ${d.v2.rankWorld}`, (u) => (u.ranks?.theWorld ? `#${u.ranks.theWorld.rank}` : "—"), (u) => num(u.ranks?.theWorld?.rank)],
      [`QS ${d.v2.rankArab}`, (u) => (u.ranks?.qsArab ? `#${u.ranks.qsArab.rank}` : "—"), (u) => num(u.ranks?.qsArab?.rank)],
    ]],
    [d.uni.tuitionYear, LEVELS.filter((l) => items.some((u) => u.fees?.[l])).map((l) => [
      d.levels[l],
      (u: CompareUni) => {
        if (!u.levels.includes(l)) return "—";
        const f = u.fees?.[l];
        if (!f) return v.notStated;
        const c = curOf(u);
        return (
          <>
            <b>{money(f[0], c, intl)}{f[1] !== f[0] ? ` – ${money(f[1], c, intl)}` : ""}</b>
            {c !== "AED" ? <span className="block text-xs text-muted">≈ {money(toAED(u, f[0]), "AED", intl)}{f[1] !== f[0] ? ` – ${money(toAED(u, f[1]), "AED", intl)}` : ""}</span> : null}
          </>
        );
      },
      (u: CompareUni) => (u.fees?.[l] ? toAED(u, u.fees[l]![0]) : undefined),
    ])],
    [v.c_study, [
      [v.c_levels, (u) => u.levels.map((l) => d.levels[l]).join(", ")],
      [v.c_subjects, (u) => u.subjects.map((s) => d.subjects[s]).join(", ")],
      [v.c_nprogs, (u) => u.nProgs || v.notStated],
      [d.uni.studyModes, (u) => u.modes.map((m) => d.modes[m]).join(", ")],
      [d.uni.intakes, (u) => (u.startMonths?.length ? u.startMonths.map(month).join(", ") : v.notStated)],
      ["IELTS", (u) => (u.req?.ielts ? u.req.ielts.toFixed(1) : v.notStated)],
    ]],
    [v.c_life, [
      [d.uni.housing, (u) => (u.housing?.onCampus ? d.common.yes : u.housing ? d.common.no : v.notStated)],
      [d.uni.scholarships, (u) => (u.card?.schol ? fmt(v.c_nschol, { n: u.card.schol }) : u.scholarships ? d.common.yes : v.notStated)],
      ["360° / ▶", (u) => [u.card?.tour ? "360°" : null, u.card?.videos ? `▶ ${u.card.videos}` : null].filter(Boolean).join(" · ") || "—"],
    ]],
  ];
  const cols = { gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))` };

  return (
    <div>
      {items.length < MAX ? <Picker unis={unis} taken={slugs} onAdd={(s) => toggle(s)} d={d} v={v} /> : null}
      {!items.length ? (
        <p className="card mt-4 p-6 text-center text-muted">{d.compare.empty}</p>
      ) : (
        <div className="mt-5">
          <div className="sticky top-16 z-20 -mx-4 border-b-2 border-night bg-sand-50 px-4 py-2 sm:mx-0 sm:px-0">
            <div className="grid gap-2" style={cols}>
              {items.map((u) => (
                <div key={u.slug} className="relative flex flex-col items-center gap-1.5 rounded-xl border-2 border-night bg-white p-2 text-center sm:flex-row sm:gap-3 sm:p-3 sm:text-start">
                  <UniLogo name={u.name} logo={u.card?.logo} website={u.website} initials={badgeText(u)} size="sm" />
                  <Link href={`/${lang}/universities/${u.slug}`} className="line-clamp-3 text-xs font-bold leading-tight hover:underline sm:pe-6 sm:text-base">{u.name}</Link>
                  <button type="button" onClick={() => toggle(u.slug)} aria-label={`${d.common.remove}: ${u.name}`} className="absolute -end-1.5 -top-1.5 flex size-8 items-center justify-center rounded-full border-2 border-night bg-white">
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
          </div>
          {groups.filter(([, rows]) => rows.length).map(([title, rows]) => (
            <section key={title} className="mt-5">
              <h2 className="font-display text-lg font-extrabold">{title}</h2>
              <div className="card mt-2 divide-y-2 divide-night/10 overflow-hidden">
                {rows.map(([label, fn, val]) => {
                  const nums = val ? items.map(val) : [];
                  const best = nums.filter((n): n is number => n !== undefined).length > 1 ? Math.min(...nums.filter((n): n is number => n !== undefined)) : undefined;
                  return (
                    <div key={label} className="p-3">
                      <p className="mb-1.5 text-xs font-bold text-muted">{label}</p>
                      <div className="grid gap-2 text-sm" style={cols}>
                        {items.map((u, i) => (
                          <div key={u.slug} className={`min-w-0 break-words rounded-lg ${best !== undefined && nums[i] === best ? "bg-ok-soft p-1.5 font-bold" : "py-1.5"}`}>{fn(u)}</div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
          <button
            type="button"
            onClick={() => {
              const url = `${window.location.origin}/${lang}/compare?u=${slugs.join(",")}`;
              if (navigator.share) navigator.share({ url }).catch(() => {});
              else navigator.clipboard?.writeText(url);
            }}
            className="btn-pop mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-5 font-bold"
          >
            <Share2 className="size-4" aria-hidden /> {d.common.share}
          </button>
        </div>
      )}
    </div>
  );
}

const num = (r?: string) => (r ? parseInt(r.replace(/^\D+/, ""), 10) || undefined : undefined);

function Picker({ unis, taken, onAdd, d, v }: { unis: CompareUni[]; taken: string[]; onAdd: (s: string) => void; d: CardDict; v: Dict["v5"] }) {
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const hits = n.length > 1 ? unis.filter((u) => !taken.includes(u.slug) && `${u.name} ${u.shortName ?? ""} ${u.city}`.toLowerCase().includes(n)).slice(0, 7) : [];
  return (
    <div className="relative">
      <label className="flex h-13 items-center gap-2 rounded-xl border-2 border-night bg-white px-3">
        <Search className="size-5 text-muted" aria-hidden />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={v.c_add} aria-label={v.c_add} className="h-full w-full bg-transparent text-base outline-none" />
      </label>
      {hits.length ? (
        <ul className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border-2 border-night bg-white shadow-[var(--shadow-card)]">
          {hits.map((u) => (
            <li key={u.slug}>
              <button type="button" onClick={() => { onAdd(u.slug); setQ(""); }} className="flex min-h-12 w-full items-center gap-2 px-3 py-2 text-start text-sm font-semibold hover:bg-sand-100">
                <Plus className="size-4 shrink-0 text-sun-dark" aria-hidden /> {flag(cOf(u))} <span className="flex-1">{u.name}</span>
                <span className="text-xs text-muted">{cOf(u) === "AE" ? d.emirates[u.emirate] : u.city}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
