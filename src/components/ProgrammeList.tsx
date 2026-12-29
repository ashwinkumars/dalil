import Link from "next/link";
import type { Dict } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { byCollege, GROUPS, type Programme } from "@/data/programmes";

export const groupLabels = (t: Dict["v6"]) => ({ ug: t.pgUg, pg: t.pgPg, phd: t.pgPhd, pro: t.pgPro });
export const lengthOf = (p: Programme, t: Dict["v6"]) => (p.y ? (p.y === 1 ? t.prYear : fmt(t.prYears, { n: p.y })) : p.mo ? fmt(t.prMonths, { n: p.mo }) : "");

/** Every programme of one university: by college, then by level. `limit` keeps the university page short. */
export function ProgrammeList({ lang, d, slug, list, limit }: { lang: string; d: Dict; slug: string; list: Programme[]; limit?: number }) {
  const t = d.v6;
  const gl = groupLabels(t);
  const cols = byCollege(list);
  const single = cols.length === 1 && !cols[0][0];
  return (
    <div className="grid gap-4">
      {cols.map(([college, items], i) => {
        const inner = (
          <div className="grid gap-5 px-5 pb-5">
            {GROUPS.filter((g) => items.some((p) => p.g === g)).map((g) => (
              <div key={g}>
                <h4 className="font-bold text-sun-dark">{gl[g]}</h4>
                <ul className="mt-1 divide-y divide-night/10">
                  {items.filter((p) => p.g === g).sort((a, b) => a.n.localeCompare(b.n)).map((p) => (
                    <li key={p.id}>
                      <Link href={`/${lang}/universities/${slug}/programmes/${p.id}`} className="flex min-h-11 items-center justify-between gap-4 py-2 font-medium hover:text-sun-dark hover:underline">
                        <bdi lang="en">{p.n}</bdi>
                        <span className="shrink-0 text-sm text-muted">{lengthOf(p, t)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
        const title = college || t.upOther;
        return (
          <details key={college} open={limit ? i === 0 && items.length <= 14 : list.length <= 60 || (i === 0 && items.length <= 40)} className="group rounded-2xl border-2 border-night bg-white">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
              <span lang={college ? "en" : undefined} dir="auto">{single ? fmt(t.pgCount, { n: items.length }) : title}</span>
              <span className="flex shrink-0 items-center gap-3 font-sans text-sm font-bold">{single ? "" : items.length}<span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span></span>
            </summary>
            {inner}
          </details>
        );
      })}
    </div>
  );
}
