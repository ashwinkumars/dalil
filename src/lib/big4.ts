import type { CountryId } from "@/data/types";
import type { Dict } from "@/i18n/dictionaries/en";
import { htmlLang, type Locale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { big4, gulfStay, type Big4Id } from "@/data/big4";
import { universities } from "@/data/universities";
import { cOf, countryById, toAED } from "@/data/countries-gcc";
import { countryName, flag } from "@/data/countries";
import { regionCost } from "./cost";
import type { B4Col } from "@/components/Big4Table";

const MAIN = { AE: "dubai", SA: "riyadh", QA: "qatar", OM: "muscat", BH: "bahrain", KW: "kuwait" } as const;
/** Same academic year as the cost calculator */
const MONTHS = 11;

/** Published bachelor's fees in a country: the middle half, so one very dear or very cheap school doesn't set the picture. AED. */
export function feeStats(c: CountryId) {
  const f = universities.filter((u) => cOf(u) === c && u.fees?.bachelor).map((u) => ({ u, lo: toAED(u, u.fees!.bachelor![0]), hi: toAED(u, u.fees!.bachelor![1]) }));
  if (!f.length) return null;
  const lows = f.map((x) => x.lo).sort((a, b) => a - b);
  const q = (p: number) => lows[Math.min(lows.length - 1, Math.floor(p * (lows.length - 1)))];
  return { n: f.length, min: lows[0], max: Math.max(...f.map((x) => x.hi)), q1: q(0.25), q3: q(0.75), list: f.sort((a, b) => a.lo - b.lo) };
}

/** A student's year without tuition, AED */
export function yearCost(c: CountryId) {
  const r = regionCost(MAIN[c]);
  const mid = (r.rent.shared[0] + r.rent.shared[1]) / 2;
  const room = Math.round(mid * MONTHS);
  const life = Math.round(r.living * 0.85 * MONTHS);
  const bus = Math.round(r.transport * MONTHS);
  return { room, life, bus, city: r.city || "Dubai", url: r.url, visa: r.visa, insurance: r.insurance, total: room + life + bus + (r.visa ?? 0) + (r.insurance ?? 0), living: room + life + bus };
}

export const local = (c: CountryId, aed: number) => {
  const g = countryById(c);
  const n = aed / g.aedPer;
  return { n: n > 5000 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10, cur: g.currency };
};

export function gulfCol(c: CountryId, lang: Locale, d: Dict): B4Col {
  const t = d.r2;
  const s = feeStats(c);
  const y = yearCost(c);
  const L = (aed: number) => local(c, aed).n;
  return {
    id: c,
    name: countryName(c, htmlLang[lang]),
    flag: flag(c),
    cur: countryById(c).currency,
    rows: [
      s ? { v: [L(s.q1), L(s.q3)], note: fmt(t.b4Gulf, { n: s.n }) } : { text: t.pubNot },
      { v: [L(y.living)], note: fmt(t.b4GulfLive, { city: y.city }), src: y.url },
      y.visa ? { v: [L(y.visa)] } : { text: t.pubNot },
      { text: gulfStay[c].work },
      { text: gulfStay[c].stay },
    ],
  };
}

export function big4Col(b: (typeof big4)[number], lang: Locale): B4Col {
  return {
    id: b.id,
    name: countryName(b.id, htmlLang[lang]),
    flag: flag(b.id),
    cur: b.cur,
    rows: [
      { v: [b.tuition.lo, b.tuition.hi], note: b.tuition.note, src: b.tuition.src },
      { v: [b.living.v], note: b.living.note, src: b.living.src },
      { v: [b.visa.v], note: b.visa.note, src: b.visa.src },
      { text: b.work.note, src: b.work.src },
      { text: b.stay.note, src: b.stay.src },
    ],
  };
}

export const big4Labels = (d: Dict) => [d.r2.b4Tuition, d.r2.b4Living, d.r2.b4Visa, d.r2.b4Work, d.r2.b4Stay];
export const big4Slug: Record<Big4Id, string> = { GB: "uk", US: "usa", CA: "canada", AU: "australia" };
