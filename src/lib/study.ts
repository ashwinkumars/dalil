import type { CountryId, SubjectId, University } from "@/data/types";
import { universities } from "@/data/universities";
import { gulf, cOf, toAED, curOf } from "@/data/countries-gcc";
import { rankings, rankNum } from "@/data/rankings";
import { details } from "@/data/details";

export const SUBJECTS: SubjectId[] = ["business", "engineering", "computing", "health", "medicine", "law", "design", "media", "hospitality", "education", "science", "humanities", "architecture", "aviation"];

export const bestRank = (slug: string) => {
  const r = rankings[slug];
  return r ? Math.min(rankNum(r.qsWorld?.rank), rankNum(r.theWorld?.rank) + 0.5, 5000 + rankNum(r.qsArab?.rank)) : 99999;
};

/** Universities for a country × subject landing page, best first */
export function studyList(country: CountryId, subject: SubjectId): University[] {
  return universities
    .filter((u) => cOf(u) === country && u.subjects.includes(subject))
    .sort((a, b) => bestRank(a.slug) - bestRank(b.slug) || Number(!!details[b.slug]) - Number(!!details[a.slug]) || a.name.localeCompare(b.name));
}

/** All country × subject combinations with at least `min` universities (thin pages hurt SEO) */
export function studyCombos(min = 2) {
  return gulf.flatMap((g) => SUBJECTS.filter((s) => studyList(g.id, s).length >= min).map((s) => ({ country: g, subject: s })));
}

export function cheapest(list: University[]) {
  let best: { u: University; fee: number; aed: number } | null = null;
  for (const u of list) {
    const f = u.fees?.bachelor ?? u.fees?.master ?? u.fees?.mba;
    if (!f) continue;
    const aed = toAED(u, f[0]);
    if (!best || aed < best.aed) best = { u, fee: f[0], aed };
  }
  return best ? { ...best, currency: curOf(best.u) } : null;
}
