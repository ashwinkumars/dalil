import type { University } from "./types";
import { dubaiPrivate } from "./unis/dubai-private";
import { dubaiBranchUkAu } from "./unis/dubai-branch-uk-au";
import { dubaiBranchIntl } from "./unis/dubai-branch-intl";
import { abuDhabiA } from "./unis/abu-dhabi-a";
import { northern } from "./unis/northern";
import { dubaiSpecialist } from "./unis/dubai-specialist";
import { abuDhabiB } from "./unis/abu-dhabi-b";
import { abuDhabiC } from "./unis/abu-dhabi-c";
import { misc } from "./unis/misc";
import { freezone } from "./unis/freezone";
import { gccUniversities } from "./unis/gcc";
import { applyGccDetails } from "./gcc-details";

export const universities: University[] = [
  ...dubaiPrivate,
  ...dubaiBranchUkAu,
  ...dubaiBranchIntl,
  ...abuDhabiA,
  ...northern,
  ...dubaiSpecialist,
  ...abuDhabiB,
  ...abuDhabiC,
  ...misc,
  ...freezone,
  ...applyGccDetails(gccUniversities),
].sort((a, b) => a.name.localeCompare(b.name));

const map = new Map(universities.map((u) => [u.slug, u]));
export const uniBySlug = (slug: string) => map.get(slug);

/** Slim projection for client bundles (matcher, directory filters, compare). */
export function slim(u: University): University {
  return {
    slug: u.slug,
    name: u.name,
    shortName: u.shortName,
    emirate: u.emirate,
    country: u.country,
    currency: u.currency,
    gender: u.gender,
    authority: u.authority,
    city: u.city,
    area: u.area,
    type: u.type,
    homeCountry: u.homeCountry,
    website: u.website,
    regulators: u.regulators,
    levels: u.levels,
    subjects: u.subjects,
    modes: u.modes,
    fees: u.fees,
    intakes: u.intakes,
    housing: u.housing ? { onCampus: u.housing.onCampus, fromAEDMonth: u.housing.fromAEDMonth } : undefined,
    scholarships: u.scholarships ? "1" : undefined,
    rankings: u.rankings,
    emiratiPriority: u.emiratiPriority,
    sources: [],
    lastChecked: u.lastChecked,
    dataQuality: u.dataQuality,
  };
}
export const slimUniversities = () => universities.map(slim);
