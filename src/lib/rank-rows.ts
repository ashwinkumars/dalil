import type { CountryId } from "@/data/types";
import { universities } from "@/data/universities";
import { cOf } from "@/data/countries-gcc";
import { badgeText } from "@/components/ui";
import { rankings, rankNum, type RankKey } from "@/data/rankings";

export const RANK_KEYS: RankKey[] = ["qsWorld", "theWorld", "arwu", "qsArab", "theArab"];
export interface RankRow {
  slug: string;
  name: string;
  short?: string;
  logo?: string;
  website: string;
  city: string;
  country: CountryId;
  /** as published, and the position inside the country */
  r: Partial<Record<RankKey, { t: string; n: number; c: number }>>;
}
let cache: RankRow[] | null = null;
export function rankRows(): RankRow[] {
  if (cache) return cache;
  const rows: RankRow[] = universities
    .filter((u) => rankings[u.slug])
    .map((u) => ({
      slug: u.slug, name: u.name, short: badgeText(u), logo: u.card?.logo, website: u.website, city: u.city, country: cOf(u),
      r: Object.fromEntries(RANK_KEYS.flatMap((k) => { const e = rankings[u.slug]?.[k]; return e ? [[k, { t: e.rank.replace(/^=/, ""), n: rankNum(e.rank), c: e.uae ?? 0 }]] : []; })),
    }));
  // Position inside the country comes with the table; count it only where it is missing.
  for (const k of RANK_KEYS)
    for (const c of new Set(rows.map((x) => x.country))) {
      const l = rows.filter((x) => x.country === c && x.r[k]).sort((a, b) => a.r[k]!.n - b.r[k]!.n);
      l.forEach((x) => { x.r[k]!.c ||= 1 + l.filter((y) => y.r[k]!.n < x.r[k]!.n).length; });
    }
  const best = (x: RankRow) => Math.min(x.r.qsWorld?.n ?? 9e4, (x.r.theWorld?.n ?? 9e4) + 0.5, (x.r.arwu?.n ?? 9e4) + 0.7, 5000 + (x.r.qsArab?.n ?? 9e4), 5000.5 + (x.r.theArab?.n ?? 9e4));
  rows.sort((a, b) => best(a) - best(b) || a.name.localeCompare(b.name));
  cache = rows;
  return rows;
}
