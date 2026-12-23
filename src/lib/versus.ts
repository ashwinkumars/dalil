import type { CountryId, University } from "@/data/types";
import { universities, uniBySlug } from "@/data/universities";
import { gulf, cOf } from "@/data/countries-gcc";
import { big4, type Big4Id } from "@/data/big4";
import { bestRank } from "./study";
import { big4Slug } from "./big4";

/** Pairs students actually weigh up: the best-ranked in each country against each other, plus well-known rivals. */
const RIVALS: [string, string][] = [
  ["heriot-watt-university-dubai", "middlesex-university-dubai"],
  ["heriot-watt-university-dubai", "university-of-birmingham-dubai"],
  ["heriot-watt-university-dubai", "university-of-wollongong-in-dubai"],
  ["middlesex-university-dubai", "university-of-wollongong-in-dubai"],
  ["middlesex-university-dubai", "murdoch-university-dubai"],
  ["middlesex-university-dubai", "de-montfort-university-dubai"],
  ["curtin-university-dubai", "murdoch-university-dubai"],
  ["curtin-university-dubai", "university-of-wollongong-in-dubai"],
  ["amity-university-dubai", "manipal-dubai"],
  ["amity-university-dubai", "bits-pilani-dubai"],
  ["bits-pilani-dubai", "manipal-dubai"],
  ["bits-pilani-dubai", "iit-delhi-abu-dhabi"],
  ["american-university-in-dubai", "american-university-of-sharjah"],
  ["american-university-in-dubai", "canadian-university-dubai"],
  ["american-university-of-sharjah", "university-of-sharjah"],
  ["nyu-abu-dhabi", "khalifa-university"],
  ["nyu-abu-dhabi", "sorbonne-abu-dhabi"],
  ["rit-dubai", "american-university-in-dubai"],
  ["zayed-university", "uae-university"],
  ["gulf-medical-university", "rakmhsu"],
  ["mbru", "dubai-medical-university"],
  ["georgetown-university-in-qatar", "northwestern-university-in-qatar"],
  ["carnegie-mellon-university-in-qatar", "texas-a-m-university-at-qatar"],
  ["carnegie-mellon-university-in-qatar", "georgetown-university-in-qatar"],
  ["qatar-university", "hamad-bin-khalifa-university"],
  ["king-fahd-university-of-petroleum-and-minerals", "king-abdullah-university-of-science-and-technology"],
  ["king-saud-university", "king-abdulaziz-university"],
  ["alfaisal-university", "prince-sultan-university"],
  ["sultan-qaboos-university", "university-of-nizwa"],
  ["american-university-of-kuwait", "gulf-university-for-science-and-technology"],
  ["american-university-of-the-middle-east", "american-university-of-kuwait"],
  ["american-university-of-bahrain", "ahlia-university"],
  ["rcsi-medical-university-of-bahrain", "arabian-gulf-university"],
];

export type Side = { kind: "uni"; u: University } | { kind: "gulf"; id: CountryId } | { kind: "big4"; id: Big4Id };
export interface Pair { slug: string; a: Side; b: Side }

const all: Pair[] = (() => {
  const seen = new Set<string>();
  const out: Pair[] = [];
  const add = (x: string, y: string) => {
    const a = uniBySlug(x);
    const b = uniBySlug(y);
    const k = [x, y].sort().join("|");
    if (!a || !b || x === y || seen.has(k)) return;
    seen.add(k);
    out.push({ slug: `${x}-vs-${y}`, a: { kind: "uni", u: a }, b: { kind: "uni", u: b } });
  };
  RIVALS.forEach(([x, y]) => add(x, y));
  for (const g of gulf) {
    const top = universities.filter((u) => cOf(u) === g.id && bestRank(u.slug) < 99999).sort((p, q) => bestRank(p.slug) - bestRank(q.slug)).slice(0, 5);
    top.forEach((x, i) => top.slice(i + 1).forEach((y) => add(x.slug, y.slug)));
  }
  gulf.forEach((x, i) => {
    gulf.slice(i + 1).forEach((y) => out.push({ slug: `${x.slug}-vs-${y.slug}`, a: { kind: "gulf", id: x.id }, b: { kind: "gulf", id: y.id } }));
    big4.forEach((y) => out.push({ slug: `${x.slug}-vs-${big4Slug[y.id]}`, a: { kind: "gulf", id: x.id }, b: { kind: "big4", id: y.id } }));
  });
  return out;
})();
const map = new Map(all.map((p) => [p.slug, p]));

export const pairs = () => all;
export const pairBySlug = (s: string) => map.get(s);
export const pairsFor = (slug: string) =>
  all.flatMap((p) => (p.a.kind === "uni" && p.b.kind === "uni" && (p.a.u.slug === slug || p.b.u.slug === slug) ? [{ slug: p.slug, other: p.a.u.slug === slug ? p.b.u : p.a.u }] : []));
export const countryPairsFor = (id: CountryId) => all.filter((p) => (p.a.kind === "gulf" && p.a.id === id) || (p.b.kind === "gulf" && p.b.id === id));
