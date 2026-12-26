/** UAE salary pages on Naukrigulf for roles outside the main table (read 26 December 2026). AED a month. */
export interface PayX { key: string; label: string; avg: number; min: number; max: number; entry?: number; n: number; url: string }
const u = (s: string) => `https://www.naukrigulf.com/salaries/${s}-salary-in-uae`;
export const payExtra: PayX[] = [
  { key: "doctor", label: "Doctor", avg: 10574, min: 2666, max: 27500, entry: 5525, n: 230, url: u("doctor") },
  { key: "general-practitioner", label: "General practitioner", avg: 12041, min: 1851, max: 22000, entry: 8063, n: 2000, url: u("general-practitioner") },
  { key: "dentist", label: "Dentist", avg: 8850, min: 3000, max: 20000, entry: 7162, n: 344, url: u("dentist") },
  { key: "lawyer", label: "Lawyer", avg: 6576, min: 2000, max: 20000, entry: 4212, n: 349, url: u("lawyer") },
  { key: "legal-advisor", label: "Legal adviser", avg: 11042, min: 1851, max: 25000, entry: 8862, n: 404, url: u("legal-advisor") },
  { key: "data-scientist", label: "Data scientist", avg: 11458, min: 2000, max: 30000, entry: 6610, n: 427, url: u("data-scientist") },
  { key: "engineer", label: "Engineer (all fields)", avg: 6645, min: 1866, max: 19000, entry: 4929, n: 1200, url: u("engineer") },
  { key: "interior-designer", label: "Interior designer", avg: 5827, min: 2222, max: 12000, entry: 4406, n: 1800, url: u("interior-designer") },
  { key: "cabin-crew", label: "Cabin crew", avg: 10698, min: 2000, max: 18000, entry: 9321, n: 833, url: u("cabin-crew") },
  { key: "pilot", label: "Pilot", avg: 32665, min: 3703, max: 50000, n: 13, url: u("pilot") },
];
export const payX = (k: string) => payExtra.find((p) => p.key === k);
