import type { Locale } from "@/i18n/config";
import { htmlLang, intlLocale } from "@/i18n/config";
import { money } from "@/i18n/format";
import { cities, cityName, cityOf, type City } from "@/data/cities";
import { countryById } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { regionCosts } from "@/data/region-costs";
import { emirates } from "@/data/emirates";
import { universities } from "@/data/universities";

/** Monthly figures in local currency. Cities without their own figures get none, never a neighbour's. */
export function cityCost(c: City) {
  const cur = countryById(c.country).currency;
  if (c.country === "AE" && c.region !== "dubai") {
    const e = emirates.find((x) => x.id === c.region)!;
    const dxb = regionCosts.dubai!.living;
    return { cur, shared: e.rent.shared, studio: e.rent.studio, transport: e.transport, living: Math.round((dxb * e.costIndex) / 50) * 50, est: true, url: undefined as string | undefined };
  }
  if (["salalah", "nizwa", "sohar", "abha", "madinah"].includes(c.id)) return null;
  const r = regionCosts[c.region];
  return r ? { cur, shared: r.shared, studio: r.studio, transport: r.transport, living: r.living, est: false, url: r.url as string | undefined } : null;
}
export const cityUnis = (id: string) => universities.filter((u) => cityOf(u)?.id === id);

export function cityCards(lang: Locale, list = cities) {
  return list.map((c) => {
    const k = cityCost(c);
    return { id: c.id, name: cityName(c, lang), country: c.country, cName: countryName(c.country, htmlLang[lang]), tags: c.tags as string[], lead: c.lead, n: cityUnis(c.id).length, room: k ? `${money(k.shared[0], k.cur, intlLocale[lang])}+` : undefined };
  });
}
