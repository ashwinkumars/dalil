import type { EmirateId } from "./types";

export interface EmirateInfo {
  id: EmirateId;
  /** Typical student rent, AED per month: [shared room, studio] */
  rent: { shared: [number, number]; studio: [number, number] };
  /** Typical monthly transport, AED */
  transport: number;
  /** Student hubs / areas (proper nouns, not translated) */
  areas: string[];
  /** Relative living-cost index (Dubai = 1) */
  costIndex: number;
  lat: number;
  lng: number;
}

/**
 * Rent bands are indicative 2025–26 market ranges for student-style accommodation
 * (shared room in apartment vs. own studio). Sources: university housing pages and
 * public rental listings; refreshed quarterly.
 */
export const emirates: EmirateInfo[] = [
  {
    id: "dubai",
    rent: { shared: [2200, 3800], studio: [4500, 7500] },
    transport: 200,
    areas: ["Dubai International Academic City", "Dubai Knowledge Park", "Dubai Silicon Oasis", "Al Barsha", "Al Qusais"],
    costIndex: 1,
    lat: 25.2048,
    lng: 55.2708,
  },
  {
    id: "abu-dhabi",
    rent: { shared: [2000, 3500], studio: [4000, 6500] },
    transport: 150,
    areas: ["Saadiyat Island", "Khalifa City", "Mussafah", "Al Ain", "Masdar City"],
    costIndex: 0.95,
    lat: 24.4539,
    lng: 54.3773,
  },
  {
    id: "sharjah",
    rent: { shared: [1400, 2500], studio: [2800, 4200] },
    transport: 225,
    areas: ["University City of Sharjah", "Muwaileh", "Al Nahda", "Al Majaz", "Khorfakkan", "Kalba"],
    costIndex: 0.72,
    lat: 25.3463,
    lng: 55.4209,
  },
  {
    id: "ajman",
    rent: { shared: [1200, 2200], studio: [2400, 3600] },
    transport: 250,
    areas: ["Al Jurf", "Al Nuaimiya", "Al Rashidiya"],
    costIndex: 0.65,
    lat: 25.4052,
    lng: 55.5136,
  },
  {
    id: "umm-al-quwain",
    rent: { shared: [1000, 1900], studio: [2000, 3200] },
    transport: 250,
    areas: ["Al Salamah", "Al Raas"],
    costIndex: 0.6,
    lat: 25.5647,
    lng: 55.5552,
  },
  {
    id: "ras-al-khaimah",
    rent: { shared: [1100, 2000], studio: [2200, 3500] },
    transport: 250,
    areas: ["Al Hamra", "Khuzam", "Al Dhait", "Al Nakheel"],
    costIndex: 0.62,
    lat: 25.8007,
    lng: 55.9762,
  },
  {
    id: "fujairah",
    rent: { shared: [1000, 1900], studio: [2000, 3200] },
    transport: 250,
    areas: ["Fujairah City", "Dibba", "Al Faseel"],
    costIndex: 0.6,
    lat: 25.1288,
    lng: 56.3265,
  },
];

export const emirateById = (id: EmirateId) => emirates.find((e) => e.id === id)!;
