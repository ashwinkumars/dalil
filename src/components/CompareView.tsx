"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import type { University, Level } from "@/data/types";
import { useCompare } from "./CompareTray";
import { AccreditationBadges, type CardDict } from "./ui";
import { money } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

const LEVELS: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];

export function CompareView({ lang, intl, unis, d }: { lang: string; intl: string; unis: University[]; d: CardDict & { compare: Dict["compare"]; modes: Dict["modes"] } }) {
  const sp = useSearchParams();
  const [list, toggle] = useCompare();
  const fromUrl = useMemo(() => (sp?.get("u") ?? "").split(",").filter(Boolean), [sp]);
  useEffect(() => {
    if (fromUrl.length && list.length === 0) fromUrl.forEach((s) => toggle(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const slugs = list.length ? list : fromUrl;
  const items = slugs.map((s) => unis.find((u) => u.slug === s)).filter(Boolean) as University[];

  if (!items.length) {
    return (
      <div className="card p-8 text-center">
        <p className="text-muted">{d.compare.empty}</p>
        <Link href={`/${lang}/universities`} className="mt-4 inline-flex h-11 items-center rounded-xl bg-sun px-5 font-semibold text-white">
          {d.compare.add}
        </Link>
      </div>
    );
  }

  const rows: [string, (u: University) => React.ReactNode][] = [
    [d.compare.type, (u) => d.types[u.type]],
    [d.compare.location, (u) => `${u.area ? u.area + ", " : ""}${d.emirates[u.emirate]}`],
    [d.compare.accreditation, (u) => <AccreditationBadges u={u} d={d} compact />],
    ...LEVELS.filter((l) => items.some((u) => u.levels.includes(l))).map(
      (l) =>
        [
          `${d.levels[l]} — ${d.uni.tuitionYear}`,
          (u: University) => {
            if (!u.levels.includes(l)) return "—";
            const f = u.fees?.[l as keyof NonNullable<University["fees"]>];
            return f ? `${money(f[0], "AED", intl)}${f[1] !== f[0] ? " – " + money(f[1], "AED", intl) : ""}` : d.common.notPublished;
          },
        ] as [string, (u: University) => React.ReactNode],
    ),
    [d.uni.studyModes, (u) => u.modes.map((m) => d.modes[m]).join(", ")],
    [d.uni.intakes, (u) => u.intakes?.join(", ") ?? d.common.notPublished],
    [d.uni.housing, (u) => (u.housing?.onCampus ? d.common.yes : u.housing ? d.common.no : d.common.notPublished)],
    [d.uni.scholarships, (u) => (u.scholarships ? d.common.yes : d.common.notPublished)],
  ];

  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
      <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th className="sticky start-0 z-10 w-36 bg-sand-50" />
            {items.map((u) => (
              <th key={u.slug} scope="col" className="min-w-52 p-2 text-start align-top">
                <div className="card relative p-4">
                  <button type="button" onClick={() => toggle(u.slug)} aria-label={d.common.remove} className="absolute end-2 top-2 rounded-full p-1 text-muted hover:bg-sand-100">
                    <X className="size-4" aria-hidden />
                  </button>
                  <Link href={`/${lang}/universities/${u.slug}`} className="pe-6 font-display text-base font-semibold leading-snug hover:underline">
                    {u.name}
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label}>
              <th scope="row" className="sticky start-0 z-10 border-b border-night/5 bg-sand-50 p-3 text-start text-xs font-semibold uppercase tracking-wide text-muted">
                {label}
              </th>
              {items.map((u) => (
                <td key={u.slug} className="border-b border-night/5 p-3 align-top">
                  {fn(u)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
