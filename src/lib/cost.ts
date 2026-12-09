import type { CountryId, RegionId } from "@/data/types";
import { emirates } from "@/data/emirates";
import { costDefaults } from "@/data/facts";
import { countryOfRegion, countryById } from "@/data/countries-gcc";
import { gulfCost } from "@/data/gulf-cost";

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
const LIVING: Record<Lifestyle, number> = { lean: 1300, comfy: 1900, free: 2900 };

/** Cost basics for a region, all in AED */
export function regionCost(r: RegionId): {
  rent: { shared: [number, number]; studio: [number, number] };
  transport: number;
  costIndex: number;
  visa: number;
  insurance: number;
} {
  const e = emirates.find((x) => x.id === r);
  if (e) return { rent: e.rent, transport: e.transport, costIndex: e.costIndex, visa: costDefaults.visaAED, insurance: costDefaults.insuranceAED };
  const c: CountryId = countryOfRegion(r);
  const g = gulfCost[c as Exclude<CountryId, "AE">];
  const k = countryById(c).aedPer;
  const aed = (n: number) => Math.round(n * k);
  return {
    rent: { shared: [aed(g.rent.shared[0]), aed(g.rent.shared[1])], studio: [aed(g.rent.studio[0]), aed(g.rent.studio[1])] },
    transport: aed(g.transport),
    costIndex: g.costIndex,
    visa: aed(g.visa),
    insurance: aed(g.insurance),
  };
}

export function estimateCost(i: CostInput): CostBreakdown {
  const e = regionCost(i.emirate);
  const months = costDefaults.housingMonths;
  let housingMonthly = 0;
  if (i.housing === "campus") housingMonthly = i.campusHousingMonthly ?? Math.round(mid(e.rent.shared) * 1.1);
  if (i.housing === "shared") housingMonthly = mid(e.rent.shared);
  if (i.housing === "studio") housingMonthly = mid(e.rent.studio);

  const scale = 0.7 + 0.3 * e.costIndex;
  const living = Math.round(LIVING[i.lifestyle] * scale * months);
  const transport = Math.round(e.transport * (i.housing === "campus" ? 0.6 : 1) * months);
  const scholarship = Math.round((i.tuition * Math.min(100, Math.max(0, i.scholarshipPct))) / 100);
  const visa = i.housing === "family" ? 0 : e.visa;
  const insurance = e.insurance;
  const housing = housingMonthly * months;
  const total = i.tuition - scholarship + housing + living + transport + visa + insurance;
  return { tuition: i.tuition, scholarship, housing, living, transport, visa, insurance, total };
}
