import type { CountryId, RegionId } from "@/data/types";
import { emirates } from "@/data/emirates";
import { costDefaults } from "@/data/facts";
import { countryOfRegion, countryById } from "@/data/countries-gcc";
import { gulfCost } from "@/data/gulf-cost";
import { regionCosts } from "@/data/region-costs";

export type HousingType = "campus" | "shared" | "studio" | "family";
export type Lifestyle = "lean" | "comfy" | "free";

export interface CostInput {
  tuition: number; // AED / year
  emirate: RegionId;
  housing: HousingType;
  lifestyle: Lifestyle;
  scholarshipPct: number; // 0–100
  campusHousingMonthly?: number; // AED, if university publishes it
}

export interface CostBreakdown {
  tuition: number;
  scholarship: number;
  housing: number;
  living: number;
  transport: number;
  visa: number;
  insurance: number;
  total: number;
}

const mid = ([a, b]: [number, number]) => Math.round((a + b) / 2);
const STYLE: Record<Lifestyle, number> = { lean: 0.6, comfy: 0.85, free: 1.25 };

/** Main student city used when a region has no published price data of its own */
const MAIN: Record<CountryId, RegionId> = { AE: "dubai", SA: "riyadh", QA: "qatar", OM: "muscat", BH: "bahrain", KW: "kuwait" };

/** Cost basics for a region, all in AED a month (visa and insurance a year; null = not published). */
export function regionCost(r: RegionId): {
  rent: { shared: [number, number]; studio: [number, number] };
  transport: number;
  living: number;
  visa: number | null;
  insurance: number | null;
  /** City the prices describe, and whether it stands in for this region */
  city: string;
  proxy: boolean;
  url?: string;
} {
  const c = countryOfRegion(r);
  const k = countryById(c).aedPer;
  const aed = (n: number) => Math.round(n * k);
  const own = regionCosts[r];
  const rc = own ?? regionCosts[MAIN[c]]!;
  const e = emirates.find((x) => x.id === r);
  if (e)
    return { rent: e.rent, transport: e.transport, living: Math.round(rc.living * (0.7 + 0.3 * e.costIndex)), visa: costDefaults.visaAED, insurance: costDefaults.insuranceAED, city: r === "dubai" ? "Dubai" : "", proxy: false, url: rc.url };
  const g = gulfCost[c as Exclude<CountryId, "AE">];
  return {
    rent: { shared: [aed(rc.shared[0]), aed(rc.shared[1])], studio: [aed(rc.studio[0]), aed(rc.studio[1])] },
    transport: aed(rc.transport),
    living: aed(rc.living),
    visa: g.visa ? aed(g.visa) : null,
    insurance: g.insurance ? aed(g.insurance) : null,
    city: rc.city,
    proxy: !own,
    url: rc.url,
  };
}

export function estimateCost(i: CostInput): CostBreakdown {
  const e = regionCost(i.emirate);
  const months = costDefaults.housingMonths;
  let housingMonthly = 0;
  if (i.housing === "campus") housingMonthly = i.campusHousingMonthly ?? mid(e.rent.shared);
  if (i.housing === "shared") housingMonthly = mid(e.rent.shared);
  if (i.housing === "studio") housingMonthly = mid(e.rent.studio);
  const living = Math.round(e.living * STYLE[i.lifestyle] * (i.housing === "family" ? 0.6 : 1) * months);
  const transport = Math.round(e.transport * (i.housing === "campus" ? 0.6 : 1) * months);
  const scholarship = Math.round((i.tuition * Math.min(100, Math.max(0, i.scholarshipPct))) / 100);
  const visa = i.housing === "family" ? 0 : (e.visa ?? 0);
  const insurance = e.insurance ?? 0;
  const housing = housingMonthly * months;
  const total = i.tuition - scholarship + housing + living + transport + visa + insurance;
  return { tuition: i.tuition, scholarship, housing, living, transport, visa, insurance, total };
}
