import type { CountryId } from "./types";

/** Student cost basics in LOCAL currency, main university city. Filled from the country research crawl. */
export interface GulfCost {
  rent: { shared: [number, number]; studio: [number, number] };
  transport: number;
  visa: number;
  insurance: number;
  /** Living-cost index vs Dubai = 1 */
  costIndex: number;
  sources: string[];
}

export const gulfCost: Record<Exclude<CountryId, "AE">, GulfCost> = {
  SA: {"rent": {"shared": [1000, 2600], "studio": [1800, 5500]}, "transport": 140, "visa": 800, "insurance": 0, "costIndex": 0.59, "sources": ["https://www.numbeo.com/cost-of-living/in/Riyadh", "https://my.gov.sa/en/experience/615129/615144"]},
  QA: {"rent": {"shared": [1800, 3800], "studio": [3000, 6000]}, "transport": 110, "visa": 0, "insurance": 0, "costIndex": 0.94, "sources": ["https://www.numbeo.com/cost-of-living/in/Doha", "https://visitqatar.com/intl-en/plan-your-trip/getting-around/doha-metro"]},
  OM: {"rent": {"shared": [67, 150], "studio": [162, 287]}, "transport": 30, "visa": 30, "insurance": 0, "costIndex": 0.5, "sources": ["https://www.numbeo.com/cost-of-living/in/Muscat", "https://gov.om/en/w/get-student-visa"]},
  BH: {"rent": {"shared": [115, 225], "studio": [218, 300]}, "transport": 14, "visa": 0, "insurance": 288, "costIndex": 0.55, "sources": ["https://www.numbeo.com/cost-of-living/in/Manama", "https://www.npra.gov.bh/en/services/visas-residence-permit/residence-permits-services/student-resident-permit/"]},
  KW: {"rent": {"shared": [115, 175], "studio": [180, 350]}, "transport": 15, "visa": 0, "insurance": 100, "costIndex": 0.58, "sources": ["https://www.numbeo.com/cost-of-living/in/Kuwait-City", "https://e.gov.kw/sites/kgoenglish/Pages/Services/MOH/IssuingHealthInsuranceCards.aspx"]},
};
