import type { CountryId } from "@/data/types";
import { pay, type Pay } from "@/data/pay-gulf";
import { countryById, gulf } from "@/data/countries-gcc";
import type { RoleId } from "@/data/work-gulf";

export interface PayRow {
  role: RoleId;
  /** per country, AED a month + local figures */
  by: Partial<Record<CountryId, { aed: number; avg: number; min: number; max: number; entry?: number; n: number; open?: number; url: string }>>;
}
const roles = [...new Set(gulf.flatMap((g) => pay[g.id].map((p) => p.role)))];
export const payRows = (): PayRow[] =>
  roles.map((role) => ({
    role,
    by: Object.fromEntries(
      gulf.flatMap((g) => {
        const p = pay[g.id].find((x) => x.role === role);
        return p ? [[g.id, { aed: Math.round(p.avg * countryById(g.id).aedPer), avg: p.avg, min: p.min, max: p.max, entry: p.entry, n: p.n, open: p.open, url: p.url }]] : [];
      }),
    ),
  }));
export const topPay = (c: CountryId): Pay[] => [...pay[c]].sort((a, b) => b.avg - a.avg);
export const topOpen = (c: CountryId): Pay[] => pay[c].filter((p) => p.open).sort((a, b) => b.open! - a.open!);
