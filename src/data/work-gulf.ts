import type { CountryId, RegionId, SubjectId } from "./types";
import type { Dict } from "@/i18n/dictionaries";

export type RoleId = keyof Dict["v5"]["roles"];
/** Which study subject leads to each job */
export const roleSubject: Record<RoleId, SubjectId> = {
  "software-engineer": "computing",
  "data-analyst": "computing",
  "network-engineer": "computing",
  "civil-engineer": "engineering",
  "mechanical-engineer": "engineering",
  "electrical-engineer": "engineering",
  architect: "architecture",
  "project-manager": "business",
  accountant: "business",
  "financial-analyst": "business",
  "business-analyst": "business",
  "hr-manager": "business",
  "marketing-manager": "business",
  "staff-nurse": "health",
  pharmacist: "health",
  teacher: "education",
  "graphic-designer": "design",
};
export const roleEmoji: Record<RoleId, string> = {
  "software-engineer": "👩‍💻",
  "data-analyst": "📊",
  "network-engineer": "🌐",
  "civil-engineer": "🏗️",
  "mechanical-engineer": "⚙️",
  "electrical-engineer": "⚡",
  architect: "📐",
  "project-manager": "📋",
  accountant: "🧾",
  "financial-analyst": "💹",
  "business-analyst": "🔎",
  "hr-manager": "🤝",
  "marketing-manager": "📣",
  "staff-nurse": "🩺",
  pharmacist: "💊",
  teacher: "🍎",
  "graphic-designer": "🎨",
};

/** Listed companies: rank in Forbes Middle East's 100 Most Valuable Companies 2026. Others cite their own site. */
export const FORBES_COMPANIES = "https://www.forbesmiddleeast.com/lists/100-most-valuable-companies-2026/";
export interface Company {
  name: string;
  field: string;
  rank?: number;
  url?: string;
}
export const companies: Record<CountryId, Company[]> = {
  AE: [
    { name: "International Holding Company (IHC)", field: "Investment", rank: 2 },
    { name: "TAQA Group", field: "Power & water", rank: 4 },
    { name: "ADNOC Gas", field: "Energy", rank: 6 },
    { name: "First Abu Dhabi Bank", field: "Banking", rank: 9 },
    { name: "Emirates NBD", field: "Banking", rank: 10 },
    { name: "e&", field: "Telecom & technology", rank: 13 },
    { name: "DEWA", field: "Power & water", rank: 15 },
    { name: "Emaar Properties", field: "Real estate", rank: 17 },
    { name: "PureHealth", field: "Healthcare", rank: 54 },
    { name: "AD Ports Group", field: "Ports & logistics", rank: 65 },
    { name: "Air Arabia", field: "Aviation", rank: 68 },
    { name: "Talabat", field: "Food delivery & tech", rank: 72 },
  ],
  SA: [
    { name: "Saudi Aramco", field: "Energy", rank: 1 },
    { name: "Al Rajhi Bank", field: "Banking", rank: 3 },
    { name: "Ma'aden", field: "Mining", rank: 5 },
    { name: "Saudi National Bank", field: "Banking", rank: 7 },
    { name: "stc Group", field: "Telecom & technology", rank: 8 },
    { name: "SABIC", field: "Chemicals", rank: 14 },
    { name: "ACWA", field: "Power & renewables", rank: 16 },
    { name: "Dr. Sulaiman Al Habib Medical Group", field: "Healthcare", rank: 20 },
    { name: "Elm", field: "Digital services", rank: 34 },
    { name: "Almarai", field: "Food", rank: 46 },
    { name: "Bahri", field: "Shipping", rank: 58 },
    { name: "Jarir", field: "Retail", rank: 99 },
  ],
  QA: [
    { name: "QNB Group", field: "Banking", rank: 11 },
    { name: "Industries Qatar", field: "Petrochemicals, steel & fertiliser", rank: 27 },
    { name: "Qatar Islamic Bank", field: "Banking", rank: 35 },
    { name: "Ooredoo Group", field: "Telecom", rank: 43 },
    { name: "Ezdan Holding", field: "Real estate", rank: 59 },
    { name: "Nakilat", field: "Gas shipping", rank: 63 },
    { name: "AlRayan Bank", field: "Banking", rank: 73 },
    { name: "Commercial Bank", field: "Banking", rank: 79 },
    { name: "Dukhan Bank", field: "Banking", rank: 84 },
    { name: "Nebras Energy", field: "Power & water", rank: 98 },
  ],
  OM: [
    { name: "OQ Exploration and Production", field: "Energy", rank: 55 },
    { name: "Bank Muscat", field: "Banking", rank: 66 },
    { name: "OQ Group", field: "Energy", url: "https://oq.com" },
    { name: "Petroleum Development Oman", field: "Energy", url: "https://www.pdo.co.om" },
    { name: "Omantel", field: "Telecom", url: "https://www.omantel.om" },
    { name: "Asyad Group", field: "Ports & logistics", url: "https://asyad.om" },
    { name: "Oman Air", field: "Aviation", url: "https://www.omanair.com" },
  ],
  BH: [
    { name: "Aluminium Bahrain (Alba)", field: "Aluminium", url: "https://www.albasmelter.com" },
    { name: "Beyon", field: "Telecom & digital", url: "https://beyon.com" },
    { name: "Bapco Energies", field: "Energy", url: "https://www.bapcoenergies.com" },
    { name: "Bank ABC", field: "Banking", url: "https://www.bank-abc.com" },
    { name: "National Bank of Bahrain", field: "Banking", url: "https://www.nbbonline.com" },
    { name: "Gulf Air", field: "Aviation", url: "https://www.gulfair.com" },
  ],
  KW: [
    { name: "Kuwait Finance House", field: "Banking", rank: 12 },
    { name: "National Bank of Kuwait", field: "Banking", rank: 19 },
    { name: "Boubyan Bank", field: "Banking", rank: 52 },
    { name: "Zain Group", field: "Telecom", rank: 64 },
    { name: "Mabanee", field: "Real estate & malls", rank: 89 },
    { name: "Gulf Bank", field: "Banking", rank: 100 },
    { name: "Kuwait Petroleum Corporation", field: "Energy", url: "https://www.kpc.com.kw" },
  ],
};

/** The working life of each region outside the UAE, in one or two sourced sentences. */
export interface RegionWork {
  text: string;
  sectors: string[];
  source: string;
}
export const regionWork: Partial<Record<RegionId, RegionWork>> = {
  tabuk: { text: "Home of NEOM, the giant development on the Red Sea coast, with Oxagon as its industry and trade engine.", sectors: ["Construction", "Logistics", "Tourism", "Renewables"], source: "https://www.neom.com/en-us" },
  jazan: { text: "Jazan City for Primary and Downstream Industries covers about 260 km² and brings together industry, energy, logistics and exports.", sectors: ["Industry", "Energy", "Logistics", "Coastal tourism"], source: "https://www.parsons.com/project/jazan-city-for-primary-downstream-industries-downtown-saudi-arabia/" },
  qassim: { text: "The date capital: around 11 million palm trees and about half of the country's dates, with a yearly carnival in Buraydah.", sectors: ["Agriculture & food", "Agri-tech", "Trade"], source: "https://www.spa.gov.sa/en/N2649987" },
  hail: { text: "A farming region building new industries, with investment led by the Hail Region Development Authority.", sectors: ["Agriculture", "Mining", "Tourism"], source: "https://saudipedia.com/en/hail-region-development-authority" },
  "northern-borders": { text: "Wa'ad Al Shamal is the centre of the Saudi phosphate industry, built around Ma'aden's fertiliser plants.", sectors: ["Mining", "Fertiliser", "Industrial operations"], source: "https://www.theenergyinfo.com/news_detail.php?news=ktXHj8g7iWs8Ttw1kJs7its6kJke" },
  najran: { text: "More than 5,000 farms and about 90 factories, plus untapped mineral wealth the government values at over SAR 227 billion.", sectors: ["Agriculture", "Mining", "Heritage tourism"], source: "https://www.mim.gov.sa/en/media-center/news/deputy-minister-industry-mineral-resources-najran-mineral-wealth-227-billion-riyals" },
  "al-bahah": { text: "Mountain orchards and honey: over 8,000 tonnes of pomegranates and about 1,250 tonnes of honey a year, with growing tourism.", sectors: ["Agriculture", "Mountain tourism"], source: "https://english.ajel.sa/saudi-arabia/al-baha-region-advances-comprehensive-development-and-investment-opportunities-2" },
  "al-jawf": { text: "Sakaka is where the country's first big utility solar plant was built, beside a long farming tradition.", sectors: ["Solar energy", "Agriculture"], source: "https://oxfordbusinessgroup.com/articles-interviews/the-plan-to-turn-saudi-arabia-into-a-renewable-energy-leader" },
  dhofar: { text: "Salalah Free Zone and its port make it a manufacturing and logistics hub with routes to East Africa and India. Frankincense and monsoon-season tourism matter too.", sectors: ["Logistics", "Manufacturing", "Tourism"], source: "https://flamingo.om/investment-opportunities-in-oman-free-zones/" },
  wusta: { text: "Duqm's special economic zone is being built around green hydrogen, ammonia, power, manufacturing and logistics.", sectors: ["Green hydrogen", "Manufacturing", "Logistics"], source: "https://www.pressreader.com/oman/times-of-oman/20210928/281767042376710" },
  "south-sharqiyah": { text: "Sur is home to Oman LNG, which exports liquefied natural gas to customers such as Japan.", sectors: ["Natural gas", "Shipping"], source: "https://sbhcenter.com/en/news/non-renewable-energy-116/" },
  dhahirah: { text: "A 388 sq km economic zone near the Saudi border is being developed for cross-border trade, with its own solar power system.", sectors: ["Trade", "Construction", "Solar energy"], source: "https://opaz.gov.om/en/media-center/news/2026/ezad-launches-solar-power-system" },
  dakhiliyah: { text: "Nizwa's fort, souq and mountains support heritage tourism, crafts and small businesses.", sectors: ["Heritage tourism", "Crafts & small business"], source: "https://omanvision2040.com/governorates/ad-dakhiliyah/tourism-place-economy" },
};
