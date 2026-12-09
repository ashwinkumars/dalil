import { toAED, nationallyLicensed, cOf } from "@/data/countries-gcc";
import type { EmirateId, Level, Mode, SubjectId, University } from "@/data/types";
import { recognitionOutlook } from "@/data/recognition";

export type Who = "student" | "parent" | "pro";
export type Priority =
  | "recognition"
  | "federal"
  | "cost"
  | "brand"
  | "housing"
  | "scholarship"
  | "career"
  | "flex";

export interface MatchInput {
  who: Who;
  country: string; // ISO2
  level: Level;
  subject: SubjectId | "any";
  /** A region id (e.g. "dubai", "riyadh"), a country code ("AE", "SA" …) or "any" */
  emirate: string;
  budget: number | null; // max AED / year
  mode: Mode | "any";
  priorities: Priority[];
}

export type Reason =
  | { k: "reasonLevel"; level: Level }
  | { k: "reasonSubject"; subject: SubjectId }
  | { k: "reasonEmirate"; emirate: string }
  | { k: "reasonBudget" }
  | { k: "reasonFederal" }
  | { k: "reasonRecognition" }
  | { k: "reasonMode"; mode: Mode }
  | { k: "reasonHousing" }
  | { k: "reasonScholarship" }
  | { k: "reasonBrand" };

export type Watch =
  | { k: "watchBudget" }
  | { k: "watchRecognition" }
  | { k: "watchFees" }
  | { k: "watchEmirati" }
  | { k: "watchMode"; mode: Mode };

export interface MatchResult {
  slug: string;
  raw: number;
  score: number;
  reasons: Reason[];
  watch: Watch[];
}

/** Fee band for a level; MBA falls back to master's fees. */
export function feeFor(u: University, level: Level): [number, number] | undefined {
  const f = u.fees;
  if (!f) return undefined;
  const band = level === "mba" ? (f.mba ?? f.master) : f[level];
  if (!band) return undefined;
  // Always compare in AED, whatever currency the university publishes in
  return [toAED(u, band[0]), toAED(u, band[1])];
}

export function offersLevel(u: University, level: Level) {
  if (level === "mba") return u.levels.includes("mba");
  return u.levels.includes(level);
}

const GLOBAL_BRANDS_MIN_QS = 400;

function isGlobalBrand(u: University) {
  const qs = u.rankings?.qsWorld;
  if (!qs) return false;
  const n = parseInt(qs.replace(/[^0-9].*$/, ""), 10);
  return Number.isFinite(n) && n <= GLOBAL_BRANDS_MIN_QS;
}

export function scoreUniversity(u: University, q: MatchInput): MatchResult | null {
  if (!offersLevel(u, q.level)) return null;
  if (q.subject !== "any" && !u.subjects.includes(q.subject)) return null;

  let score = 0;
  let max = 0;
  const reasons: Reason[] = [];
  const watch: Watch[] = [];
  const pr = new Set(q.priorities);

  // Level (gate) — baseline
  score += 20;
  max += 20;
  reasons.push({ k: "reasonLevel", level: q.level });

  if (q.subject !== "any") {
    score += 20;
    max += 20;
    reasons.push({ k: "reasonSubject", subject: q.subject });
  }

  if (q.emirate !== "any") {
    max += 15;
    const isCountry = /^[A-Z]{2}$/.test(q.emirate);
    if (isCountry ? cOf(u) === q.emirate : u.emirate === q.emirate) {
      score += 15;
      reasons.push({ k: "reasonEmirate", emirate: q.emirate });
    } else {
      score -= 5;
    }
  }

  // Budget
  const fee = feeFor(u, q.level);
  if (q.budget) {
    max += 20;
    if (!fee) {
      watch.push({ k: "watchFees" });
      score += 6;
    } else if (fee[1] <= q.budget) {
      score += 20;
      reasons.push({ k: "reasonBudget" });
    } else if (fee[0] <= q.budget) {
      score += 11;
      reasons.push({ k: "reasonBudget" });
      watch.push({ k: "watchBudget" });
    } else {
      const over = (fee[0] - q.budget) / q.budget;
      score -= over > 0.5 ? 25 : 10;
      watch.push({ k: "watchBudget" });
    }
  } else if (!fee) {
    watch.push({ k: "watchFees" });
  }

  // Study mode
  if (q.mode !== "any") {
    max += 15;
    if (u.modes.includes(q.mode)) {
      score += 15;
      reasons.push({ k: "reasonMode", mode: q.mode });
    } else {
      score -= 10;
      watch.push({ k: "watchMode", mode: q.mode });
    }
  }

  // Recognition (always considered; extra weight if prioritised)
  const outlook = recognitionOutlook(u, q.country).status;
  const recW = pr.has("recognition") ? 25 : 15;
  max += recW;
  if (outlook === "strong") {
    score += recW;
    reasons.push({ k: "reasonRecognition" });
  } else if (outlook === "check") {
    score += Math.round(recW * 0.45);
    watch.push({ k: "watchRecognition" });
  } else {
    score -= 8;
    watch.push({ k: "watchRecognition" });
  }

  if (nationallyLicensed(u)) {
    if (pr.has("federal")) {
      score += 15;
    }
    reasons.push({ k: "reasonFederal" });
  }
  if (pr.has("federal")) max += 15;

  if (pr.has("cost")) {
    max += 15;
    if (fee) {
      // cheaper = better; AED 25k → full points, AED 110k+ → 0
      const pts = Math.max(0, Math.min(15, Math.round(15 * (1 - (fee[0] - 25000) / 85000))));
      score += pts;
    }
  }

  if (pr.has("brand")) {
    max += 12;
    if (isGlobalBrand(u)) {
      score += 12;
      reasons.push({ k: "reasonBrand" });
    } else if (u.type === "branch") score += 5;
  }

  if (pr.has("housing")) {
    max += 10;
    if (u.housing?.onCampus) {
      score += 10;
      reasons.push({ k: "reasonHousing" });
    }
  } else if (u.housing?.onCampus && (q.who === "parent" || q.who === "student")) {
    reasons.push({ k: "reasonHousing" });
  }

  if (pr.has("scholarship")) {
    max += 8;
    if (u.scholarships) {
      score += 8;
      reasons.push({ k: "reasonScholarship" });
    }
  }

  if (pr.has("career")) {
    max += 8;
    if (isGlobalBrand(u) || nationallyLicensed(u)) score += 6;
    if (u.highlights?.some((h) => /intern|placement|employ|career/i.test(h))) score += 2;
  }

  if (pr.has("flex") || q.who === "pro") {
    max += 12;
    const flex = u.modes.filter((m) => m !== "full-time").length;
    score += Math.min(12, flex * 5);
  }

  if (u.emiratiPriority && q.country !== "AE") {
    score -= 15;
    watch.push({ k: "watchEmirati" });
  }

  // Small tie-breakers: richer verified data, published rankings, scholarships, published fees
  const tie = (u.dataQuality === "verified" ? 2 : 0) + (u.rankings?.qsWorld ? 1.5 : 0) + (u.scholarships ? 1 : 0) + (fee ? 1 : 0);
  const raw = (score / Math.max(max, 1)) * 100 + tie - watch.length * 2;
  return {
    slug: u.slug,
    raw,
    score: Math.max(30, Math.min(97, Math.round(raw))),
    reasons: dedupe(reasons),
    watch: dedupe(watch),
  };
}

function dedupe<T extends { k: string }>(arr: T[]): T[] {
  const seen = new Set<string>();
  return arr.filter((x) => (seen.has(x.k) ? false : (seen.add(x.k), true)));
}

export function runMatch(unis: University[], q: MatchInput, limit = 12): MatchResult[] {
  return unis
    .map((u) => scoreUniversity(u, q))
    .filter((r): r is MatchResult => r !== null)
    .sort((a, b) => b.raw - a.raw)
    .slice(0, limit);
}

/** Encode answers into a compact query string so results can be shared (e.g. with parents). */
export function encodeAnswers(q: MatchInput): string {
  const p = new URLSearchParams({
    w: q.who,
    c: q.country,
    l: q.level,
    s: q.subject,
    e: q.emirate,
    b: q.budget ? String(q.budget) : "",
    m: q.mode,
    p: q.priorities.join("."),
  });
  return p.toString();
}

export function decodeAnswers(sp: URLSearchParams): MatchInput | null {
  const l = sp.get("l");
  if (!l) return null;
  return {
    who: (sp.get("w") as Who) || "student",
    country: sp.get("c") || "ZZ",
    level: l as Level,
    subject: (sp.get("s") as SubjectId | "any") || "any",
    emirate: sp.get("e") || "any",
    budget: sp.get("b") ? Number(sp.get("b")) : null,
    mode: (sp.get("m") as Mode | "any") || "any",
    priorities: (sp.get("p") || "").split(".").filter(Boolean) as Priority[],
  };
}
