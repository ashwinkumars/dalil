import type { EmirateId } from "@/data/types";
import { emirateById } from "@/data/emirates";
import { costDefaults } from "@/data/facts";

export type HousingType = "campus" | "shared" | "studio" | "family";
export type Lifestyle = "lean" | "comfy" | "free";

export interface CostInput {
  tuition: number; // AED / year
  emirate: EmirateId;
  housing: HousingType;
  lifestyle: Lifestyle;
  scholarshipPct: number; // 0–100
  campusHousingMonthly?: number; // if university publishes it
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

export function estimateCost(i: CostInput): CostBreakdown {
  const e = emirateById(i.emirate);
  const months = costDefaults.housingMonths;
  let housingMonthly = 0;
  if (i.housing === "campus") housingMonthly = i.campusHousingMonthly ?? Math.round(mid(e.rent.shared) * 1.1);
  if (i.housing === "shared") housingMonthly = mid(e.rent.shared);
  if (i.housing === "studio") housingMonthly = mid(e.rent.studio);

  const scale = 0.7 + 0.3 * e.costIndex;
  const living = Math.round(LIVING[i.lifestyle] * scale * months);
  const transport = Math.round(e.transport * (i.housing === "campus" ? 0.6 : 1) * months);
  const scholarship = Math.round((i.tuition * Math.min(100, Math.max(0, i.scholarshipPct))) / 100);
  const visa = i.housing === "family" ? 0 : costDefaults.visaAED;
  const insurance = costDefaults.insuranceAED;
  const housing = housingMonthly * months;
  const total = i.tuition - scholarship + housing + living + transport + visa + insurance;
  return { tuition: i.tuition, scholarship, housing, living, transport, visa, insurance, total };
}
