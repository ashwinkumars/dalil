import type { CountryId, RegionId } from "@/data/types";
import type { Scholarship } from "@/data/media-types";
import { universities } from "@/data/universities";
import { details } from "@/data/details";
import { guides as countryGuides } from "@/data/country-guides";
import { gulf, cOf } from "@/data/countries-gcc";

export type SchLevel = "ug" | "pg" | "all";
export type SchWho = "intl" | "local" | "open";
export type SchCover = "full" | "part" | "other";
export type SchKind = "merit" | "need" | "family" | "sport" | "work" | "research" | "gov" | "other";

export interface SchRow {
  id: string;
  name: string;
  value?: string;
  who: string;
  level: SchLevel;
  forWhom: SchWho;
  cover: SchCover;
  pct?: number;
  kind: SchKind;
  url?: string;
  slug?: string;
  uni: string;
  country: CountryId;
  region: RegionId | "";
}

const NATIONAL = /\b(emiratis?|uae nationals?|saudi (?:nationals?|citizens?|students?|women|men)|omanis?\b(?! rial)|qataris?\b(?! riyal)|kuwaitis?\b(?! dinar)|bahrainis?\b(?! dinar)|nationals only|citizens only|for citizens)/i;
const INTL = /\b(international|non-?\s?(?:saudi|omani|qatari|kuwaiti|bahraini|emirati|uae|citizen|national)s?|expat\w*|all nationalities|any nationality|foreign students?|friendly (?:and brotherly )?countries|abroad|outside (?:the )?(?:uae|saudi|kingdom|oman|qatar|kuwait|bahrain))/i;

export function classify(s: Scholarship): Pick<SchRow, "level" | "forWhom" | "cover" | "pct" | "kind"> {
  const text = [s.name, s.value, s.eligibility, s.level].filter(Boolean).join(" · ");
  const l = `${s.level ?? ""} ${s.name}`.toLowerCase();
  const ug = /undergrad|under-grad|bachelor|\bug\b|foundation|high.?school|diploma|freshm/.test(l);
  const pg = /postgrad|\bpg\b|master|mba|ph\.?d|doctor|(?<!under)(?<!under-)graduate/.test(l);
  const nat = NATIONAL.test(text.replace(/non-?\s?\w+/gi, " "));
  // "not international students" / "residents only" must not read as open to international students
  const notIntl = /\b(?:not|no|excludes?|excluding|except)\b[^.;]{0,24}international/i.test(text);
  const intl = !notIntl && INTL.test(text);
  const v = `${s.value ?? ""} ${s.name}`;
  const pcts = [...v.matchAll(/(\d{1,3})\s?%/g)].map((m) => Number(m[1])).filter((n) => n > 0 && n <= 100);
  const pct = pcts.length ? Math.max(...pcts) : undefined;
  // Loans, "0% to 100%" ranges and "up to 100%" are not promises of full tuition
  const soft = !/\bfully paid\b/i.test(v) && (/\bloan|up to|between|partial|percentage of|\branges?\b|\bvar(?:y|ies)\b|depend/i.test(v) || pcts.some((n) => n < 100));
  const full = !soft && (pct === 100 || /\bfully paid\b|\bfull(?:y)?[- ]?(?:tuition|funded|scholarship|fee|ride)|tuition[- ]free|covers? (?:all|full)|free (?:education|tuition)/i.test(`${v} ${s.eligibility ?? ""}`) || /tuition waiver/i.test(s.value ?? ""));
  const kind: SchKind = /sibling|family (?:member|discount|scholarship|waiver|rate)|alumni|children of|spouse|couple|relatives?\b/i.test(text) ? "family"
    : /sport|athlet/i.test(text) ? "sport"
    : /financial (?:need|aid|assistance|support|circumstance|condition)|need-based|hardship|orphan|low.?income|social|people of determination|disabilit/i.test(text) ? "need"
    : /corporate|employ|staff|government (?:entit|employee)|partner compan|professional|sponsor/i.test(text) ? "work"
    : /research|fellowship|assistantship|stipend/i.test(text) ? "research"
    : /merit|excellence|academic|gpa|grade|high.?achiev|outstanding|honou?r|chancellor|president|dean|distinction|average|\d{2}\s?%\s?(?:or|and) above/i.test(text) ? "merit"
    : "other";
  return { level: ug === pg ? "all" : ug ? "ug" : "pg", forWhom: intl && !nat ? "intl" : nat && !intl ? "local" : "open", cover: full ? "full" : pct ? "part" : "other", pct: full ? 100 : pct, kind };
}

const cut = (s: string | undefined, n: number) => (s && s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, "")}…` : s);

/** Every scholarship on the site: government schemes per country first, then each university's own. */
export function scholarshipRows(): SchRow[] {
  const gov: SchRow[] = gulf.flatMap((g) =>
    (countryGuides[g.id]?.scholarships ?? []).map((s, i) => {
      const c = classify({ name: s.name, eligibility: s.conditions, url: s.url });
      return { id: `gov-${g.id}-${i}`, name: s.name, who: cut(s.conditions, 260) ?? "", url: s.url, uni: "", country: g.id, region: "" as const, ...c, kind: "gov" as const };
    }),
  );
  const uni = universities.flatMap((u) =>
    (details[u.slug]?.scholarships ?? []).map((s, i) => ({
      id: `${u.slug}-${i}`,
      name: s.name,
      value: cut(s.value, 140),
      who: cut(s.eligibility, 240) ?? "",
      url: s.url ?? details[u.slug]!.scholarshipsUrl,
      slug: u.slug,
      uni: u.name,
      country: cOf(u),
      region: u.emirate,
      ...classify(s),
    })),
  );
  const rank = (r: SchRow) => (r.kind === "gov" ? 0 : r.cover === "full" ? 1 : r.cover === "part" ? 2 : r.value ? 3 : 4);
  return [...gov, ...uni].sort((a, b) => rank(a) - rank(b) || (b.pct ?? 0) - (a.pct ?? 0) || a.uni.localeCompare(b.uni));
}
