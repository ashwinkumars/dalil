import { toAED, nationallyLicensed, cOf } from "@/data/countries-gcc";
import type { CountryId, Level, Mode, SubjectId, University } from "@/data/types";

export type Who = "student" | "parent" | "pro";
export type Priority = "federal" | "cost" | "brand" | "housing" | "scholarship" | "career" | "flex";
export type Group = "public" | "private" | "global";
export type Need = "need" | "nice" | "no";
export type Start = "any" | "soon" | "autumn";
export type Living = "any" | "campus" | "own" | "family";
export type Campus = "any" | "coed" | "women" | "separate";
export type After = "any" | "gulf" | "home" | "abroad";

export interface MatchInput {
  who: Who;
  /** Nationality, ISO2 */
  country: string;
  /** Gulf country the student already lives in, or "" */
  lives: string;
  sex: "" | "f" | "m";
  level: Level;
  /** Up to three fields; empty = not sure yet */
  subjects: SubjectId[];
  /** Free text, e.g. "cybersecurity" */
  interest: string;
  /** Country codes and/or region ids; empty = anywhere */
  where: string[];
  /** Max AED tuition a year */
  budget: number | null;
  schol: Need;
  /** School/previous degree average, % */
  grade: number | null;
  /** IELTS overall; 0 = not taken yet */
  ielts: number | null;
  start: Start;
  mode: Mode | "any";
  living: Living;
  campus: Campus;
  groups: Group[];
  after: After;
  priorities: Priority[];
}

export const EMPTY: MatchInput = {
  who: "student", country: "", lives: "", sex: "", level: "bachelor", subjects: [], interest: "", where: [], budget: null, schol: "nice",
  grade: null, ielts: null, start: "any", mode: "any", living: "any", campus: "any", groups: [], after: "any", priorities: [],
};

export type Dim = "course" | "entry" | "money" | "place" | "timing" | "life" | "standing";
export const DIMS: Dim[] = ["course", "entry", "money", "place", "timing", "life", "standing"];

export type Note =
  | { k: "programs"; list: string[] }
  | { k: "subject"; subject: SubjectId }
  | { k: "place"; where: string }
  | { k: "budget" | "citizen" | "schol" | "housing" | "ranked" | "licensed" | "family" | "women" | "gradeOk" | "ieltsOk" | "foundation" }
  | { k: "mode"; mode: Mode }
  | { k: "start"; month: number };
export type Watch =
  | { k: "wBudget" | "wFees" | "wCitizens" | "wSchol" | "wHousing" | "wOutside" | "wFreezone" | "wProgram" | "wDates" }
  | { k: "wGrade"; n: number }
  | { k: "wIelts"; n: number }
  | { k: "wMode"; mode: Mode };

export interface MatchResult {
  slug: string;
  score: number;
  /** Share of the asked criteria that rest on published data, 0–100 */
  coverage: number;
  dims: Partial<Record<Dim, number | null>>;
  good: Note[];
  watch: Watch[];
  outside: boolean;
}

/** Fee band for a level, always in AED; MBA falls back to master's fees. */
export function feeFor(u: University, level: Level): [number, number] | undefined {
  const f = u.fees;
  if (!f) return undefined;
  const band = level === "mba" ? (f.mba ?? f.master) : f[level];
  return band ? [toAED(u, band[0]), toAED(u, band[1])] : undefined;
}

export const offersLevel = (u: University, level: Level) => u.levels.includes(level) || (level === "mba" && u.levels.includes("master") && u.subjects.includes("business"));

export const groupOf = (u: University): Group =>
  u.type === "branch" ? "global" : u.type === "public" || u.type === "federal" ? "public" : "private";

/** progNames entries are "level|subject|name" */
function programmesFor(u: University, q: MatchInput): { all: string[]; hits: string[] } {
  const words = q.interest.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !["and", "the", "for", "with"].includes(w));
  const lv = (u.progNames ?? []).map((p) => p.split("|")).filter(([l]) => l === q.level || (q.level === "mba" && l === "master"));
  const all = lv.filter(([, s]) => !q.subjects.length || q.subjects.includes(s as SubjectId)).map((p) => p[2]);
  const hits = words.length ? lv.map((p) => p[2]).filter((n) => words.every((w) => n.toLowerCase().includes(w))) : [];
  return { all, hits };
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function scoreUniversity(u: University, q: MatchInput): MatchResult | null {
  // ── Hard limits: things that make a place impossible, not just less ideal ──
  if (!offersLevel(u, q.level)) return null;
  const { all, hits } = programmesFor(u, q);
  const fields = q.subjects.filter((s) => u.subjects.includes(s));
  if (q.subjects.length && !fields.length && !hits.length) return null;
  if (u.gender === "women" && q.sex === "m") return null;
  if (u.gender === "men" && q.sex === "f") return null;
  if (q.campus === "women" && u.gender && u.gender !== "women" && u.gender !== "separate") return null;

  const pr = new Set(q.priorities);
  const c = cOf(u);
  const citizen = q.country === c;
  const good: Note[] = [];
  const watch: Watch[] = [];
  const dims: Partial<Record<Dim, number | null>> = {};
  const w: Record<Dim, number> = { course: 30, entry: 0, money: 0, place: 0, timing: 0, life: 0, standing: 12 };

  // Course: named programme > programme list in the field > field only
  if (hits.length) {
    dims.course = 1;
    good.push({ k: "programs", list: hits.slice(0, 3) });
  } else if (all.length && q.subjects.length) {
    dims.course = (q.interest ? 0.72 : 0.92) + Math.min(0.08, all.length * 0.01);
    good.push({ k: "programs", list: all.slice(0, 3) });
  } else if (q.subjects.length) {
    dims.course = q.interest ? 0.5 : 0.68;
    good.push({ k: "subject", subject: fields[0] });
    watch.push({ k: "wProgram" });
  } else dims.course = 0.8;
  if (q.subjects.length > 1) dims.course = clamp(dims.course - 0.08 * (q.subjects.length - Math.max(1, fields.length)));

  // Entry: only judged against thresholds the university publishes
  if (q.grade !== null || q.ielts !== null) {
    w.entry = 14;
    const parts: number[] = [];
    if (q.grade !== null && u.req?.grade && q.level !== "phd" && q.level !== "master" && q.level !== "mba") {
      if (q.grade >= u.req.grade) { parts.push(1); good.push({ k: "gradeOk" }); }
      else { parts.push(q.grade >= u.req.grade - 5 ? 0.5 : 0.1); watch.push({ k: "wGrade", n: u.req.grade }); }
    }
    if (q.ielts !== null && u.req?.ielts) {
      if (q.ielts >= u.req.ielts) { parts.push(1); good.push({ k: "ieltsOk" }); }
      else {
        const path = u.levels.includes("foundation");
        parts.push(path ? 0.6 : q.ielts === 0 ? 0.55 : 0.3);
        watch.push({ k: "wIelts", n: u.req.ielts });
        if (path) good.push({ k: "foundation" });
      }
    }
    dims.entry = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
  }

  // Money
  const fee = feeFor(u, q.level);
  const free = citizen && groupOf(u) === "public";
  const hasSchol = !!u.card?.schol || !!u.scholarships;
  if (q.budget || pr.has("cost") || q.schol === "need") {
    w.money = pr.has("cost") ? 28 : 20;
    const parts: number[] = [];
    if (free) { parts.push(1); good.push({ k: "citizen" }); }
    else if (fee && q.budget) {
      const mid = (fee[0] + fee[1]) / 2;
      if (fee[1] <= q.budget) { parts.push(1); good.push({ k: "budget" }); }
      else if (mid <= q.budget) { parts.push(0.85); good.push({ k: "budget" }); }
      else if (fee[0] <= q.budget) { parts.push(0.6); watch.push({ k: "wBudget" }); }
      else { parts.push(clamp(0.45 - (fee[0] - q.budget) / q.budget)); watch.push({ k: "wBudget" }); }
    } else if (fee && pr.has("cost")) parts.push(clamp(1 - (fee[0] - 20000) / 90000));
    if (q.schol !== "no" && !free) {
      if (hasSchol) { parts.push(1); good.push({ k: "schol" }); }
      else if (q.schol === "need") { parts.push(0.15); watch.push({ k: "wSchol" }); }
    }
    dims.money = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
  }
  if (!fee && !free) watch.push({ k: "wFees" });

  // Place
  let outside = false;
  if (q.where.length) {
    w.place = 16;
    const region = q.where.includes(u.emirate);
    const regionsAsked = q.where.filter((x) => !/^[A-Z]{2}$/.test(x));
    const country = q.where.includes(c);
    const regionInCountry = country && regionsAsked.length > 0 && !region;
    if (region || country) {
      dims.place = region ? 1 : regionInCountry ? 0.75 : 1;
      good.push({ k: "place", where: region ? u.emirate : c });
    } else {
      dims.place = 0;
      outside = true;
      watch.push({ k: "wOutside" });
    }
  }

  // Timing
  if (q.start !== "any") {
    w.timing = 8;
    const months = u.startMonths ?? [];
    const want = q.start === "soon" ? [1, 2, 3, 4] : [8, 9, 10];
    const hit = months.find((m) => want.includes(m));
    if (hit) { dims.timing = 1; good.push({ k: "start", month: hit }); }
    else if (!months.length) { dims.timing = null; watch.push({ k: "wDates" }); }
    else dims.timing = 0.2;
  }

  // Life: study mode, housing, campus type
  {
    const parts: (number | null)[] = [];
    if (q.mode !== "any") {
      const ok = u.modes.includes(q.mode);
      parts.push(ok ? 1 : 0.1);
      if (ok) { if (q.mode !== "full-time") good.push({ k: "mode", mode: q.mode }); }
      else watch.push({ k: "wMode", mode: q.mode });
    }
    if (q.living === "campus" || pr.has("housing")) {
      if (u.housing?.onCampus) { parts.push(1); good.push({ k: "housing" }); }
      else { parts.push(u.housing ? 0.1 : null); watch.push({ k: "wHousing" }); }
    } else if (q.living === "family" && q.lives) {
      const near = q.lives === c;
      parts.push(near ? 1 : 0.2);
      if (near) good.push({ k: "family" });
    }
    if (q.campus !== "any") {
      const ok = q.campus === "coed" ? u.gender === "coed" : u.gender === "women" || u.gender === "separate";
      parts.push(u.gender ? (ok ? 1 : 0.2) : null);
      if (ok && q.campus !== "coed") good.push({ k: "women" });
    }
    if (parts.length) {
      w.life = pr.has("housing") || pr.has("flex") ? 18 : 12;
      const known = parts.filter((x): x is number => x !== null);
      dims.life = known.length ? known.reduce((a, b) => a + b, 0) / known.length : null;
    }
  }

  // Standing: licence, rank, kind of degree, fit with plans after graduation
  {
    const parts: number[] = [];
    const lic = nationallyLicensed(u);
    parts.push(lic ? 1 : 0.35);
    if (lic) good.push({ k: "licensed" });
    else if (pr.has("federal") || q.after === "gulf") watch.push({ k: "wFreezone" });
    if (pr.has("federal")) parts.push(lic ? 1 : 0);
    const n = u.card?.rankN;
    if (pr.has("brand") || q.after === "abroad") parts.push(n ? clamp(1 - Math.log10(Math.max(1, n / 60)) / 1.6) : u.type === "branch" ? 0.6 : 0.15);
    if (n && n <= 1000) good.push({ k: "ranked" });
    if (q.groups.length) parts.push(q.groups.includes(groupOf(u)) ? 1 : 0.1);
    if (q.after === "gulf" || pr.has("career")) parts.push(lic ? (n && n <= 1000 ? 1 : 0.75) : 0.4);
    w.standing = 10 + (pr.has("brand") ? 8 : 0) + (pr.has("federal") ? 8 : 0) + (pr.has("career") ? 5 : 0) + (q.groups.length ? 6 : 0);
    dims.standing = parts.reduce((a, b) => a + b, 0) / parts.length;
  }

  // Combine. Missing data scores a cautious 0.5 and lowers coverage instead of being hidden.
  let sum = 0, tot = 0, known = 0;
  for (const k of DIMS) {
    if (!(k in dims)) continue;
    const v = dims[k];
    tot += w[k];
    if (v === null || v === undefined) sum += w[k] * 0.5;
    else { sum += w[k] * v; known += w[k]; }
  }
  let score = (sum / tot) * 100;
  if (u.emiratiPriority && !citizen) { score -= 22; watch.unshift({ k: "wCitizens" }); }
  score += (u.dataQuality === "verified" ? 0.6 : 0) + (fee ? 0.4 : 0);
  return {
    slug: u.slug,
    score: Math.round(Math.max(5, Math.min(98, score))),
    coverage: Math.round((known / tot) * 100),
    dims,
    good: uniq(good),
    watch: uniq(watch),
    outside,
  };
}

function uniq<T extends { k: string }>(a: T[]): T[] {
  const seen = new Set<string>();
  return a.filter((x) => (seen.has(x.k) ? false : (seen.add(x.k), true)));
}

/** Ranked results. Places outside the chosen countries only appear when fewer than three fit inside. */
export function runMatch(unis: University[], q: MatchInput, limit = 12): MatchResult[] {
  // Equal scores: best world rank first, then whoever publishes more facts. Never the alphabet alone.
  const by = new Map(unis.map((u) => [u.slug, u]));
  const rank = (s: string) => by.get(s)!.card?.rankN ?? 9999;
  const facts = (s: string) => {
    const u = by.get(s)!;
    return (u.fees ? 3 : 0) + (u.admissions ? 2 : 0) + (u.req ? 2 : 0) + (u.progNames?.length ? 1 : 0) + (u.scholarships ? 1 : 0);
  };
  const all = unis
    .map((u) => scoreUniversity(u, q))
    .filter((r): r is MatchResult => r !== null)
    .sort((a, b) => b.score - a.score || b.coverage - a.coverage || rank(a.slug) - rank(b.slug) || facts(b.slug) - facts(a.slug) || a.slug.localeCompare(b.slug));
  const inside = all.filter((r) => !r.outside);
  return (inside.length >= 3 ? inside : [...inside, ...all.filter((r) => r.outside)]).slice(0, limit);
}

/** Compact query string so results can be shared, e.g. with parents. */
export function encodeAnswers(q: MatchInput): string {
  const p = new URLSearchParams();
  const put = (k: string, v: string | number | null) => v !== null && v !== "" && v !== "any" && p.set(k, String(v));
  p.set("l", q.level);
  put("w", q.who === "student" ? "" : q.who);
  put("c", q.country);
  put("r", q.lives);
  put("x", q.sex);
  put("s", q.subjects.join("."));
  put("i", q.interest);
  put("e", q.where.join("."));
  put("b", q.budget);
  put("f", q.schol === "nice" ? "" : q.schol);
  put("g", q.grade);
  put("t", q.ielts);
  put("st", q.start);
  put("m", q.mode);
  put("h", q.living);
  put("cp", q.campus);
  put("k", q.groups.join("."));
  put("a", q.after);
  put("p", q.priorities.join("."));
  return p.toString();
}

export function decodeAnswers(sp: URLSearchParams): MatchInput | null {
  const l = sp.get("l");
  if (!l) return null;
  const list = (k: string) => (sp.get(k) ?? "").split(".").filter((x) => x && x !== "any");
  const num = (k: string) => (sp.get(k) ? Number(sp.get(k)) || 0 : null);
  return {
    ...EMPTY,
    who: (sp.get("w") as Who) || "student",
    country: sp.get("c") || "",
    lives: sp.get("r") || "",
    sex: (sp.get("x") as "f" | "m") || "",
    level: l as Level,
    subjects: list("s") as SubjectId[],
    interest: sp.get("i") || "",
    where: list("e"),
    budget: num("b") || null,
    schol: (sp.get("f") as Need) || "nice",
    grade: num("g"),
    ielts: num("t"),
    start: (sp.get("st") as Start) || "any",
    mode: (sp.get("m") as Mode) || "any",
    living: (sp.get("h") as Living) || "any",
    campus: (sp.get("cp") as Campus) || "any",
    groups: list("k") as Group[],
    after: (sp.get("a") as After) || "any",
    priorities: list("p").filter((x) => x !== "recognition") as Priority[],
  };
}
export type { CountryId };
