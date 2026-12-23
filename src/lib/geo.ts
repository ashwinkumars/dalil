import type { CountryId, RegionId } from "@/data/types";
import { gulf } from "@/data/countries-gcc";

export type GeoItem = { country: CountryId; region: RegionId };

export function regionName(iso: string, intl: string) {
  if (iso === "AE" && intl.startsWith("en")) return "UAE";
  try {
    return new Intl.DisplayNames([intl], { type: "region" }).of(iso) ?? iso;
  } catch {
    return iso;
  }
}

/** Countries present in a list, with counts, in the site's fixed order */
export function countryOptions(items: GeoItem[], intl: string) {
  return gulf
    .map((g) => ({ v: g.id as string, l: regionName(g.id, intl), emoji: g.emoji, n: items.filter((i) => i.country === g.id).length }))
    .filter((o) => o.n > 0);
}

/** Regions of one country present in a list. Empty when the country has a single region (Qatar, Bahrain, Kuwait). */
export function regionOptions(items: GeoItem[], country: string, labels: Record<string, string>) {
  const g = gulf.find((x) => x.id === country);
  if (!g || g.regions.length < 2) return [];
  return g.regions
    .map((r) => ({ v: r as string, l: labels[r] ?? r, n: items.filter((i) => i.region === r).length }))
    .filter((o) => o.n > 0);
}
