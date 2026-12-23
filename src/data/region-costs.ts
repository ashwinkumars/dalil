import type { RegionId } from "./types";

/** Monthly student costs in LOCAL currency per city, from Numbeo (Dec 2026). */
export interface RegionCost {
  city: string;
  /** Room in a shared 3-bed flat: a third of the 3-bedroom range outside the centre */
  shared: [number, number];
  /** One-bedroom flat outside the centre */
  studio: [number, number];
  /** Monthly public transport pass */
  transport: number;
  /** Single person, monthly, without rent */
  living: number;
  url: string;
}
const n = (c: string) => `https://www.numbeo.com/cost-of-living/in/${c}`;
export const regionCosts: Partial<Record<RegionId, RegionCost>> = {
  dubai: { city: "Dubai", shared: [2650, 4650], studio: [4000, 7000], transport: 275, living: 4252, url: n("Dubai") },
  riyadh: { city: "Riyadh", shared: [1080, 2600], studio: [2500, 5500], transport: 140, living: 3348, url: n("Riyadh") },
  makkah: { city: "Jeddah", shared: [970, 2330], studio: [1870, 3000], transport: 205, living: 3201, url: n("Jeddah-Jiddah") },
  "eastern-province": { city: "Al Khobar", shared: [1010, 1330], studio: [1500, 2440], transport: 207, living: 3421, url: n("Al-Khobar") },
  qatar: { city: "Doha", shared: [1830, 3800], studio: [3000, 6000], transport: 110, living: 3712, url: n("Doha") },
  muscat: { city: "Muscat", shared: [67, 150], studio: [162, 287], transport: 30, living: 340, url: n("Muscat") },
  bahrain: { city: "Manama", shared: [117, 224], studio: [218, 300], transport: 14, living: 336, url: n("Manama") },
  kuwait: { city: "Kuwait City", shared: [117, 175], studio: [180, 350], transport: 15, living: 279, url: n("Kuwait-City") },
};
