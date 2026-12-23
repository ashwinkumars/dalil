import { universities } from "@/data/universities";
import { cOf } from "@/data/countries-gcc";
import type { AdmissionWindow, CountryId, Level, RegionId, SubjectId } from "@/data/types";

export interface DeadlineRow {
  slug: string;
  name: string;
  country: CountryId;
  region: RegionId;
  city: string;
  website: string;
  logo?: string;
  levels: Level[];
  subjects: SubjectId[];
  months: number[];
  windows: AdmissionWindow[];
  url?: string;
  /** "level|subject|name" */
  progs: string[];
}

export function deadlineRows(): DeadlineRow[] {
  return universities.map((u) => ({
    slug: u.slug,
    name: u.name,
    country: cOf(u),
    region: u.emirate,
    city: u.city,
    website: u.website,
    logo: u.card?.logo,
    levels: u.levels,
    subjects: u.subjects,
    months: u.startMonths ?? [],
    windows: u.admissions?.windows ?? [],
    url: u.admissions?.url,
    progs: (u.programs ?? []).map((p) => `${p.level}|${p.subject}|${p.name}`),
  }));
}
