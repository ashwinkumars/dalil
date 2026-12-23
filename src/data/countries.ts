/**
 * Source markets. Ordered by share of Dubai's international students
 * (KHDA Higher Education Landscape 2025–26) plus fast-growing markets.
 */
export interface SourceCountry {
  slug: string; // URL slug, English
  iso: string; // ISO 3166-1 alpha-2
  currency: string; // ISO 4217
  /** Approx. direct flight time to Dubai/Abu Dhabi, hours */
  flightHours: string;
  /** Has a dedicated hub page */
  hub: boolean;
}

export const countries: SourceCountry[] = [
  { slug: "india", iso: "IN", currency: "INR", flightHours: "2.5–4", hub: true },
  { slug: "pakistan", iso: "PK", currency: "PKR", flightHours: "2–3", hub: true },
  { slug: "egypt", iso: "EG", currency: "EGP", flightHours: "3.5–4", hub: true },
  { slug: "russia", iso: "RU", currency: "RUB", flightHours: "5–6", hub: true },
  { slug: "jordan", iso: "JO", currency: "JOD", flightHours: "3", hub: true },
  { slug: "china", iso: "CN", currency: "CNY", flightHours: "7–9", hub: true },
  { slug: "kazakhstan", iso: "KZ", currency: "KZT", flightHours: "4–4.5", hub: true },
  { slug: "philippines", iso: "PH", currency: "PHP", flightHours: "9", hub: true },
  { slug: "syria", iso: "SY", currency: "SYP", flightHours: "3", hub: true },
  { slug: "nigeria", iso: "NG", currency: "NGN", flightHours: "7–8", hub: true },
  { slug: "bangladesh", iso: "BD", currency: "BDT", flightHours: "5", hub: true },
  { slug: "france", iso: "FR", currency: "EUR", flightHours: "6.5–7", hub: true },
  { slug: "uae-residents", iso: "AE", currency: "AED", flightHours: "0", hub: true },
  // Selectable in tools, no hub page yet
  { slug: "united-kingdom", iso: "GB", currency: "GBP", flightHours: "7", hub: false },
  { slug: "united-states", iso: "US", currency: "USD", flightHours: "13–16", hub: false },
  { slug: "saudi-arabia", iso: "SA", currency: "SAR", flightHours: "1.5–2", hub: false },
  { slug: "lebanon", iso: "LB", currency: "USD", flightHours: "3.5", hub: false },
  { slug: "iran", iso: "IR", currency: "IRR", flightHours: "1–2.5", hub: false },
  { slug: "sri-lanka", iso: "LK", currency: "LKR", flightHours: "4.5", hub: false },
  { slug: "nepal", iso: "NP", currency: "NPR", flightHours: "4.5", hub: false },
  { slug: "uzbekistan", iso: "UZ", currency: "UZS", flightHours: "3.5", hub: false },
  { slug: "kenya", iso: "KE", currency: "KES", flightHours: "5", hub: false },
  { slug: "germany", iso: "DE", currency: "EUR", flightHours: "6.5", hub: false },
  { slug: "singapore", iso: "SG", currency: "SGD", flightHours: "7.5", hub: false },
  { slug: "other", iso: "ZZ", currency: "USD", flightHours: "", hub: false },
];

export const countryBySlug = (s: string) => countries.find((c) => c.slug === s);
export const countryByIso = (iso: string) => countries.find((c) => c.iso === iso);
export const hubCountries = countries.filter((c) => c.hub);

/** Localised country name using the platform's ICU data. */
const EN_SHORT: Record<string, string> = { AE: "UAE", GB: "UK", US: "USA" };
export function countryName(iso: string, locale: string): string {
  // What people say and search for in English
  if (locale.startsWith("en") && iso in EN_SHORT) return EN_SHORT[iso];
  if (iso === "ZZ") return locale.startsWith("ar") ? "دولة أخرى" : "Other";
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(iso) ?? iso;
  } catch {
    return iso;
  }
}

/** Fallback AED→X rates (exchangerate-api.com, 30 Nov 2026). Live rates fetched at runtime. */
export const fallbackRates: Record<string, number> = {
  AED: 1,
  USD: 0.2723,
  EUR: 0.249,
  GBP: 0.2079,
  INR: 25.37,
  PKR: 75.25,
  EGP: 14.89,
  RUB: 22.38,
  JOD: 0.1931,
  CNY: 1.8145,
  KZT: 124.83,
  PHP: 17.36,
  SYP: 33.15,
  NGN: 370.3,
  BDT: 34.05,
  SAR: 1.0211,
  IRR: 473082,
  LKR: 90.66,
  NPR: 40.58,
  UZS: 3246.2,
  KES: 35.46,
  SGD: 0.3514,
};
export const ratesAsOf = "2026-11-30";
export const displayCurrencies = Object.keys(fallbackRates);

export function flag(iso: string) {
  if (iso.length !== 2 || iso === "ZZ") return "🌍";
  return String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
}
