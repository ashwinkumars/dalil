/** The one application form. Shared by the form, the printable pack, the university portal and server validation. */
export type FieldType = "text" | "date" | "email" | "tel" | "select" | "textarea" | "country" | "month";

export interface Field {
  id: string;
  type: FieldType;
  req?: boolean;
  /** Option ids; labels come from the dictionary as `o_<id>` */
  opts?: string[];
  max?: number;
  /** Show only when another field has one of these values */
  when?: [string, string[]];
  /** Autocomplete token for phones and browsers */
  ac?: string;
  ltr?: boolean;
}

export interface Section {
  id: string;
  emoji: string;
  fields: Field[];
}

const POST = ["master", "mba", "phd"];

export const sections: Section[] = [
  {
    id: "student",
    emoji: "🙋",
    fields: [
      { id: "given", type: "text", req: true, max: 100, ac: "given-name" },
      { id: "family", type: "text", req: true, max: 100, ac: "family-name" },
      { id: "dob", type: "date", req: true, ac: "bday" },
      { id: "gender", type: "select", req: true, opts: ["female", "male"] },
      { id: "nationality", type: "country", req: true },
      { id: "residence", type: "country", req: true },
      { id: "email", type: "email", req: true, max: 200, ac: "email", ltr: true },
      { id: "phone", type: "tel", req: true, max: 30, ac: "tel", ltr: true },
      { id: "address", type: "text", req: true, max: 300, ac: "street-address" },
      { id: "passport", type: "text", req: true, max: 30, ltr: true },
      { id: "passportExp", type: "date", req: true },
      { id: "gulfVisa", type: "select", req: true, opts: ["v_none", "v_family", "v_work", "v_citizen", "v_other"] },
    ],
  },
  {
    id: "guardian",
    emoji: "👨‍👩‍👧",
    fields: [
      { id: "gName", type: "text", req: true, max: 150 },
      { id: "gRel", type: "select", req: true, opts: ["r_parent", "r_guardian", "r_spouse", "r_other"] },
      { id: "gEmail", type: "email", max: 200, ltr: true },
      { id: "gPhone", type: "tel", req: true, max: 30, ltr: true },
      { id: "funding", type: "select", req: true, opts: ["f_family", "f_self", "f_employer", "f_loan", "f_scholarship"] },
    ],
  },
  {
    id: "education",
    emoji: "🎒",
    fields: [
      { id: "level", type: "select", req: true, opts: ["foundation", "diploma", "bachelor", "master", "mba", "phd"] },
      { id: "curriculum", type: "select", req: true, opts: ["c_cbse", "c_isc", "c_state", "c_alevel", "c_ib", "c_ap", "c_moe", "c_tawjihi", "c_fsc", "c_gaokao", "c_ege", "c_bac", "c_other"] },
      { id: "school", type: "text", req: true, max: 200 },
      { id: "schoolCountry", type: "country", req: true },
      { id: "schoolYear", type: "month", req: true },
      { id: "schoolScore", type: "text", req: true, max: 60 },
      { id: "degree", type: "text", req: true, max: 200, when: ["level", POST] },
      { id: "degreeUni", type: "text", req: true, max: 200, when: ["level", POST] },
      { id: "degreeYear", type: "month", req: true, when: ["level", POST] },
      { id: "degreeScore", type: "text", req: true, max: 60, when: ["level", POST] },
      { id: "work", type: "textarea", max: 1500, when: ["level", POST] },
    ],
  },
  {
    id: "tests",
    emoji: "📝",
    fields: [
      { id: "eng", type: "select", req: true, opts: ["e_none", "e_ielts", "e_toefl", "e_pte", "e_duolingo", "e_emsat", "e_native", "e_other"] },
      { id: "engScore", type: "text", req: true, max: 30, when: ["eng", ["e_ielts", "e_toefl", "e_pte", "e_duolingo", "e_emsat", "e_other"]] },
      { id: "engDate", type: "date", when: ["eng", ["e_ielts", "e_toefl", "e_pte", "e_duolingo", "e_emsat", "e_other"]] },
      { id: "otherTests", type: "text", max: 200 },
    ],
  },
  {
    id: "plan",
    emoji: "🎯",
    fields: [
      { id: "start", type: "month", req: true },
      { id: "housing", type: "select", req: true, opts: ["yes", "no", "unsure"] },
      { id: "visaHelp", type: "select", req: true, opts: ["yes", "no", "unsure"] },
      { id: "scholarship", type: "select", req: true, opts: ["yes", "no"] },
      { id: "support", type: "text", max: 300 },
      { id: "statement", type: "textarea", req: true, max: 4000 },
    ],
  },
];

export const DOC_KINDS = ["passport", "photo", "transcript", "certificate", "english", "statement", "reference", "cv", "degree", "equivalency", "other"] as const;
export type DocKind = (typeof DOC_KINDS)[number];

/** Documents most Gulf universities ask for at this level. Each university's own list still decides. */
export function neededDocs(level?: string): DocKind[] {
  const base: DocKind[] = ["passport", "photo", "transcript", "certificate", "english"];
  if (POST.includes(level ?? "")) return [...base, "degree", "cv", "reference", "statement"];
  return base;
}

export type FormData_ = Record<string, string>;
export const visible = (f: Field, v: FormData_) => !f.when || f.when[1].includes(v[f.when[0]] ?? "");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;

export function fieldOk(f: Field, raw: string | undefined): boolean {
  const s = (raw ?? "").trim();
  if (!s) return !f.req;
  if (f.type === "email") return EMAIL.test(s);
  if (f.type === "tel") return s.replace(/\D/g, "").length >= 7;
  if (f.type === "date") return DATE.test(s) && !Number.isNaN(Date.parse(s));
  if (f.type === "month") return MONTH.test(s);
  if (f.type === "country") return /^[A-Z]{2}$/.test(s);
  if (f.type === "select") return !!f.opts?.includes(s);
  return s.length <= (f.max ?? 500);
}

/** Field ids still missing or wrong. */
export const missing = (v: FormData_, only?: string) =>
  sections.filter((s) => !only || s.id === only).flatMap((s) => s.fields.filter((f) => visible(f, v) && !fieldOk(f, v[f.id])).map((f) => f.id));

export function progress(v: FormData_) {
  const req = sections.flatMap((s) => s.fields.filter((f) => f.req && visible(f, v)));
  return Math.round((req.filter((f) => fieldOk(f, v[f.id])).length / req.length) * 100);
}

/** Keep only known fields, trimmed and capped. */
export function clean(input: unknown): FormData_ {
  const out: FormData_ = {};
  if (!input || typeof input !== "object") return out;
  for (const f of sections.flatMap((s) => s.fields)) {
    const x = (input as Record<string, unknown>)[f.id];
    if (typeof x === "string" && x.trim()) out[f.id] = x.trim().slice(0, f.max ?? 500);
  }
  return out;
}

export function ageOn(dob: string | undefined, on = new Date()) {
  if (!dob || !DATE.test(dob)) return null;
  const [y, m, d] = dob.split("-").map(Number);
  let a = on.getUTCFullYear() - y;
  if (on.getUTCMonth() + 1 < m || (on.getUTCMonth() + 1 === m && on.getUTCDate() < d)) a--;
  return a;
}

export const UNI_STATUSES = ["in_review", "docs_needed", "interview", "conditional", "offer", "rejected", "waitlist"] as const;
export const SELF_STATUSES = ["applied", "offer", "rejected"] as const;
/** `checking`, `fix` and `not_sent` belong to Dalil's own check, before a university is involved. */
export type Status = "checking" | "fix" | "not_sent" | "ready" | "received" | "applied" | "withdrawn" | "accepted" | "declined" | (typeof UNI_STATUSES)[number];
export const CLOSED: Status[] = ["not_sent", "rejected", "withdrawn", "accepted", "declined"];
export const statusTone: Record<Status, string> = {
  checking: "bg-electric-soft text-electric",
  fix: "bg-warn-soft text-warn",
  not_sent: "bg-risk-soft text-risk",
  ready: "bg-gold text-night",
  received: "bg-electric-soft text-electric",
  applied: "bg-electric-soft text-electric",
  in_review: "bg-electric-soft text-electric",
  docs_needed: "bg-warn-soft text-warn",
  interview: "bg-electric-soft text-electric",
  waitlist: "bg-warn-soft text-warn",
  conditional: "bg-ok-soft text-ok",
  offer: "bg-ok-soft text-ok",
  accepted: "bg-ok text-white",
  rejected: "bg-risk-soft text-risk",
  declined: "bg-sand-100 text-night",
  withdrawn: "bg-sand-100 text-night",
};
