import "server-only";
import raw from "./programmes.gen.json";
import moved from "./programme-moved.gen.json";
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
  /** Field key into data/field-notes */
  f?: string;
  y?: number;
  mo?: number;
  cr?: number;
  m?: ("full-time" | "part-time" | "evening" | "weekend" | "online" | "blended")[];
  la?: string;
  fee?: { a: number; cur: string; per: "year" | "total" | "credit" };
  st?: string[];
  /** Courses in the published study plan */
  k?: number;
  /** 1 = enough facts of its own to deserve a place in search engines */
  q?: 1;
  /** Read on (ISO date) */
  d?: string;
}

/** What the official pages say beyond the key facts. One file per university, loaded only when a programme page is built. */
export interface ProgrammeDetail {
  /** Study plan: [heading or @token, [name, code or credits, credits][]] */
  sy?: [string, (string | number)[][]][];
  /** Entry requirements by qualification */
  er?: [string, string[]][];
  /** [label or @token, amount, currency, unit: c credit, k course, s semester, y year, t total] */
  fe?: [string, number, string, string][];
  dc?: string[];
  dl?: [string, string][];
  in?: number[];
  ac?: string[];
  ca?: string[];
  wk?: string[];
  mj?: string[];
  cp?: string;
  aw?: string;
  /** Years including the foundation year */
  yf?: number[];
  /** Official study plan (PDF) we link to but do not copy */
  pl?: string;
  src?: string[];
}
export async function detailOf(slug: string, id: string): Promise<ProgrammeDetail> {
  try {
    const m = (await import(`./prog/${slug}.json`)) as { default: Record<string, ProgrammeDetail> };
    return m.default[id] ?? {};
  } catch {
    return {};
  }
}
/** Notes in our own words on what a field covers and the jobs it usually leads to */
export async function fieldNote(lang: string, key?: string): Promise<[string, string] | undefined> {
  if (!key) return;
  const m = (await import(`./field-notes/${lang}.json`)) as { default: Record<string, [string, string]> };
  return m.default[key];
}
/** Where an old programme address went: a new id, "" when the programme is no longer listed, undefined when it never existed */
export const movedTo = (slug: string, id: string) => (moved as Record<string, Record<string, string>>)[slug]?.[id];

const db = raw as unknown as Record<string, Programme[]>;
export const programmesOf = (slug: string): Programme[] => db[slug] ?? [];
export const programmeOf = (slug: string, id: string) => programmesOf(slug).find((p) => p.id === id);

export const isRich = (p: Programme) => p.q === 1;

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
