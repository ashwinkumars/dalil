import "server-only";
import raw from "./programmes.gen.json";
import type { CountryId, Level, SubjectId, University } from "./types";
import { universities, uniBySlug } from "./universities";
import { cOf } from "./countries-gcc";

export type Group = "ug" | "pg" | "phd" | "pro";
export const GROUPS: Group[] = ["ug", "pg", "phd", "pro"];

/** One programme as its university publishes it. Everything except id, name, level and subject is present only when the official page states it. */
export interface Programme {
  id: string;
  n: string;
  l: Level | "certificate";
  g: Group;
  s: SubjectId;
  /** College, school or faculty */
  c?: string;
  /** Official page */
  u?: string;
  y?: number;
  mo?: number;
  cr?: number;
  m?: ("full-time" | "part-time" | "evening" | "weekend" | "online" | "blended")[];
  la?: string;
  fee?: { a: number; cur: string; per: "year" | "total" | "credit" };
  st?: string[];
  co?: string[];
  mj?: string[];
  en?: string[];
  ca?: string[];
  /** Read on (ISO date) */
  d?: string;
}

const db = raw as unknown as Record<string, Programme[]>;
export const programmesOf = (slug: string): Programme[] => db[slug] ?? [];
export const programmeOf = (slug: string, id: string) => programmesOf(slug).find((p) => p.id === id);

/** Enough facts of its own to deserve a place in search engines */
export const isRich = (p: Programme) => [p.y ?? p.mo, p.cr, p.fee, p.co?.length, p.en?.length, p.ca?.length, p.mj?.length, p.m?.length].filter(Boolean).length >= 2;

export interface Row { p: Programme; u: University; country: CountryId }
export const allProgrammes: Row[] = Object.entries(db).flatMap(([slug, list]) => {
  const u = uniBySlug(slug);
  return u ? list.map((p) => ({ p, u, country: cOf(u) })) : [];
});
export const programmeStats = { n: allProgrammes.length, u: Object.values(db).filter((x) => x.length).length };

/** Colleges in the order they matter: biggest first, unnamed last */
export function byCollege(list: Programme[]) {
  const m = new Map<string, Programme[]>();
  for (const p of list) m.set(p.c ?? "", [...(m.get(p.c ?? "") ?? []), p]);
  return [...m.entries()].sort((a, b) => Number(!a[0]) - Number(!b[0]) || b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

const words = (s: string) => new Set(s.toLowerCase().replace(/bachelor|master|doctor|science|arts|degree|diploma|programme?|hons?|honours|philosophy|[()&,.]/g, " ").split(/[\s/-]+/).filter((w) => w.length > 2 && !["and", "the", "with", "for"].includes(w)));
export function similar(row: { p: Programme; u: University }, n = 6): Row[] {
  const w = words(row.p.n);
  const c = cOf(row.u);
  return allProgrammes
    .filter((x) => x.u.slug !== row.u.slug && x.p.g === row.p.g && x.p.s === row.p.s)
    .map((x) => ({ x, k: [...words(x.p.n)].filter((y) => w.has(y)).length * 3 + (x.country === c ? 2 : 0) + (isRich(x.p) ? 1 : 0) }))
    .filter((x) => x.k >= 3)
    .sort((a, b) => b.k - a.k || a.x.u.name.localeCompare(b.x.u.name))
    .filter(({ x }, i, l) => l.findIndex((y) => y.x.u.slug === x.u.slug) === i)
    .slice(0, n)
    .map((z) => z.x);
}

export function searchProgrammes(f: { q?: string; c?: string; g?: string; s?: string; from?: number; size?: number }) {
  const q = (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  const hits = allProgrammes.filter((r) => {
    if ((f.c && r.country !== f.c) || (f.g && r.p.g !== f.g) || (f.s && r.p.s !== f.s)) return false;
    const t = `${r.p.n} ${r.u.name} ${r.u.shortName ?? ""} ${r.u.city}`.toLowerCase();
    return q.every((w) => t.includes(w));
  });
  const rank = (r: Row) => (q.length && q.every((w) => r.p.n.toLowerCase().includes(w)) ? 0 : 1) * 10 + (isRich(r.p) ? 0 : 1);
  hits.sort((a, b) => rank(a) - rank(b) || Number(universities.indexOf(a.u)) - Number(universities.indexOf(b.u)));
  // One university shouldn't fill the first screen: take turns
  const seen = new Map<string, number>();
  const turn = hits.map((r) => { const k = seen.get(r.u.slug) ?? 0; seen.set(r.u.slug, k + 1); return { r, k: rank(r) >= 10 ? k + 1000 : k }; });
  turn.sort((a, b) => a.k - b.k);
  const from = f.from ?? 0;
  return { n: hits.length, rows: turn.slice(from, from + (f.size ?? 30)).map(({ r }) => slimRow(r)) };
}
export const slimRow = (r: Row) => ({ id: r.p.id, n: r.p.n, g: r.p.g, s: r.p.s, y: r.p.y, mo: r.p.mo, uni: r.u.name, slug: r.u.slug, city: r.u.city, c: r.country, logo: r.u.card?.logo });
export type SlimRow = ReturnType<typeof slimRow>;
