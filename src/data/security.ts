import type { CountryId } from "./types";

/**
 * Official travel advice pages. Wording in the `sec` dictionary section follows them.
 * CHECK OFTEN: read on 26 December 2026 (UK pages updated 18 November and, for Saudi Arabia, 15 December 2026).
 */
const uk = (s: string) => `https://www.gov.uk/foreign-travel-advice/${s}`;
const US = "https://travel.state.gov/en/international-travel/travel-advisories.html";
export const SECURITY: Record<CountryId | "ALL", { uk: string; us: string }> = {
  ALL: { uk: "https://www.gov.uk/foreign-travel-advice", us: US },
  AE: { uk: uk("united-arab-emirates"), us: US },
  SA: { uk: uk("saudi-arabia"), us: US },
  QA: { uk: uk("qatar"), us: US },
  OM: { uk: uk("oman"), us: US },
  BH: { uk: uk("bahrain"), us: US },
  KW: { uk: uk("kuwait"), us: US },
};
