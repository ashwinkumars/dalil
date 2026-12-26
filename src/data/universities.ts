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
import { media } from "./media";
import { rankings, rankNum } from "./rankings";
import { details } from "./details";
import { programsGcc } from "./programs-gcc";
import { admissions, entryReq, ieltsOf } from "./admissions";
import { feeUpdates, reqUpdates } from "./fee-updates";
import { intakeMonths } from "@/lib/intakes";
import type { CardData, Level, SubjectId } from "./types";

function cardOf(slug: string): CardData {
  const m = media[slug];
  const r = rankings[slug];
  const t = (["qsWorld", "theWorld", "qsArab", "theArab"] as const).find((k) => r?.[k]);
  const world = [r?.qsWorld?.rank, r?.theWorld?.rank].filter(Boolean).map((x) => rankNum(x));
  return {
    logo: m?.logo,
    hero: m?.hero,
    tour: m?.tour ? true : undefined,
    videos: m?.items?.length || undefined,
    rank: t ? { t, r: r![t]!.rank } : undefined,
    rankN: world.length ? Math.min(...world) : undefined,
    schol: details[slug]?.scholarships.length || undefined,
  };
}

const LEVEL_ORDER: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];

function reqOf(u: University) {
  const ielts = ieltsOf(u.englishReq);
  const e = entryReq[u.slug];
  const x = reqUpdates[u.slug];
  return ielts || e || x ? { ...(ielts ? { ielts } : {}), ...e, ...x } : undefined;
}

/** Attach programmes, admission windows and display data; widen levels/subjects with what the programme list proves. */
function enrich(u: University): University {
  const programs = u.programs?.length ? u.programs : programsGcc[u.slug];
  const adm = admissions[u.slug];
  const levels = new Set<Level>([...u.levels, ...(programs ?? []).map((p) => p.level)]);
  const subjects = new Set<SubjectId>([...u.subjects, ...(programs ?? []).map((p) => p.subject)]);
  const months = new Set<number>([...intakeMonths(u.intakes), ...(adm?.windows ?? []).map((w) => w.month)]);
  const fu = feeUpdates[u.slug];
  return {
    ...u,
    ...(fu ? { fees: { ...u.fees, ...fu.fees }, sources: [...u.sources.filter((x) => x !== fu.source), fu.source] } : {}),
    programs,
    levels: LEVEL_ORDER.filter((l) => levels.has(l)),
    subjects: [...subjects],
    startMonths: [...months].sort((a, b) => a - b),
    admissions: adm,
    req: reqOf(u),
    card: cardOf(u.slug),
  };
}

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
]
  .map(enrich)
  .sort((a, b) => a.name.localeCompare(b.name));

const map = new Map(universities.map((u) => [u.slug, u]));
export const uniBySlug = (slug: string) => map.get(slug);

/** Slim projection for client bundles (matcher, directory filters, compare). */
export function slim(u: University): University {
  return {
    slug: u.slug,
    card: u.card,
    startMonths: u.startMonths,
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
    req: u.req,
    regulators: u.regulators,
    levels: u.levels,
    subjects: u.subjects,
    modes: u.modes,
    fees: u.fees,
    housing: u.housing ? { onCampus: u.housing.onCampus, fromAEDMonth: u.housing.fromAEDMonth } : undefined,
    scholarships: u.scholarships || u.card?.schol ? "1" : undefined,
    emiratiPriority: u.emiratiPriority,
    sources: [],
    lastChecked: u.lastChecked,
    dataQuality: u.dataQuality,
  };
}
export const slimUniversities = () => universities.map(slim);

/** Matcher bundle: slim + programme names so answers like "cybersecurity" can be matched exactly */
export const matchUniversities = () =>
  universities.map((u) => ({ ...slim(u), progNames: u.programs?.map((p) => `${p.level}|${p.subject}|${p.name}`) }));
