import type { CountryId, GulfRegionId, RegionId } from "./types";

export interface GulfCountry {
  id: CountryId;
  slug: string;
  currency: "AED" | "SAR" | "QAR" | "OMR" | "BHD" | "KWD";
  /** AED per 1 unit of local currency (pegs; KWD is basket-managed, approximate) */
  aedPer: number;
  regions: RegionId[];
  emoji: string;
  /** Brand tone for country cards */
  tone: string;
}

export const gulf: GulfCountry[] = [
  { id: "AE", slug: "uae", currency: "AED", aedPer: 1, regions: ["dubai", "abu-dhabi", "sharjah", "ajman", "ras-al-khaimah", "umm-al-quwain", "fujairah"], emoji: "🇦🇪", tone: "bg-sun text-white" },
  {
    id: "SA",
    slug: "saudi-arabia",
    currency: "SAR",
    aedPer: 0.9793,
    regions: ["riyadh", "makkah", "madinah", "eastern-province", "qassim", "asir", "tabuk", "hail", "northern-borders", "jazan", "najran", "al-bahah", "al-jawf"],
    emoji: "🇸🇦",
    tone: "bg-palm text-white",
  },
  { id: "QA", slug: "qatar", currency: "QAR", aedPer: 1.0089, regions: ["qatar"], emoji: "🇶🇦", tone: "bg-night-3 text-white" },
  {
    id: "OM",
    slug: "oman",
    currency: "OMR",
    aedPer: 9.5383,
    regions: ["muscat", "dhofar", "north-batinah", "south-batinah", "dakhiliyah", "north-sharqiyah", "south-sharqiyah", "dhahirah", "buraimi", "musandam", "wusta"],
    emoji: "🇴🇲",
    tone: "bg-electric text-white",
  },
  { id: "BH", slug: "bahrain", currency: "BHD", aedPer: 9.7413, regions: ["bahrain"], emoji: "🇧🇭", tone: "bg-gold text-night" },
  { id: "KW", slug: "kuwait", currency: "KWD", aedPer: 11.95, regions: ["kuwait"], emoji: "🇰🇼", tone: "bg-sun-dark text-white" },
];

export const countryById = (id: CountryId) => gulf.find((c) => c.id === id)!;
export const countryBySlug = (slug: string) => gulf.find((c) => c.slug === slug);
export const countryOfRegion = (r: RegionId): CountryId => gulf.find((c) => c.regions.includes(r))?.id ?? "AE";
export const gulfRegions: GulfRegionId[] = gulf.filter((c) => c.id !== "AE").flatMap((c) => c.regions) as GulfRegionId[];

export const cOf = (u: { country?: CountryId }): CountryId => u.country ?? "AE";
export const curOf = (u: { currency?: GulfCountry["currency"]; country?: CountryId }) => u.currency ?? countryById(cOf(u)).currency;
/** Convert an amount in the university's currency to AED */
export const toAED = (u: { currency?: GulfCountry["currency"]; country?: CountryId }, amount: number) =>
  Math.round(amount * (gulf.find((c) => c.currency === curOf(u))?.aedPer ?? 1));

/** Licensed or accredited by the national higher-education authority (UAE: MoHESR/CAA) */
export const nationallyLicensed = (u: { country?: CountryId; regulators: { mohesr: boolean }; authority?: string }) =>
  cOf(u) === "AE" ? u.regulators.mohesr : !!u.authority;
