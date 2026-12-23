import type { Level, SubjectId } from "@/data/types";

export interface CkIn { level: Level; subject: SubjectId; inside: boolean; ielts?: number; deadline?: string; schol?: number; authority: string; emergency: string }
export interface CkItem { k: string; vars?: Record<string, string | number> }
export interface CkGroup { g: "plan" | "docs" | "subject" | "visa" | "go" | "arrive"; items: CkItem[] }

/** Everything needed for one application, in order. Keys are `k_*` strings in the r2 dictionary. */
export function buildChecklist(i: CkIn): CkGroup[] {
  const pg = i.level === "master" || i.level === "mba" || i.level === "phd";
  const x = (k: string, vars?: CkItem["vars"]): CkItem => ({ k, vars });
  const subject: CkItem[] = [];
  if (i.subject === "medicine") subject.push(x("bio"), x("interview"), x("vacc"));
  if (i.subject === "health") subject.push(x("bio"), x("vacc"));
  if (i.subject === "design" || i.subject === "architecture") subject.push(x("portfolio"));
  if (["engineering", "architecture", "computing", "science"].includes(i.subject) && !pg) subject.push(x("math"));
  if (i.subject === "aviation") subject.push(x("math"), x("medfit"));
  if (i.subject === "media" && !pg) subject.push(x("portfolio"));
  if (i.level === "mba") subject.push(x("work"), x("gmat"), x("interview"));
  if (i.level === "phd") subject.push(x("proposal"), x("interview"));
  const uniq = subject.filter((a, n, s) => s.findIndex((b) => b.k === a.k) === n);
  return [
    {
      g: "plan",
      items: [
        x("licence", { authority: i.authority }),
        x("req"),
        i.deadline ? x("deadline", { date: i.deadline }) : x("deadlineAsk"),
        x("budget"),
        i.schol ? x("schol_n", { n: i.schol }) : x("schol"),
        x("recog"),
      ],
    },
    {
      g: "docs",
      items: [
        x("passport"), x("photo"),
        ...(pg ? [x("degree"), ...(i.level === "phd" ? [x("masters")] : []), x("cv"), x("refs"), x("sop")] : [x("marks"), x("leaving")]),
        x("attest"), x("translate"), x("equiv"),
        i.ielts ? x("ielts", { x: i.ielts.toFixed(1) }) : x("eng"),
      ],
    },
    ...(uniq.length ? [{ g: "subject" as const, items: uniq }] : []),
    { g: "visa", items: [x("fees"), x("offer"), x("deposit"), ...(i.inside ? [x("parentVisa")] : [x("sponsor"), x("visaDocs"), x("funds"), x("police")]), x("insurance")] },
    ...(i.inside ? [] : [{ g: "go" as const, items: [x("housing"), x("flight"), x("cash"), x("originals")] }]),
    { g: "arrive", items: [...(i.inside ? [] : [x("medical"), x("id"), x("bank")]), x("register"), x("emergency", { x: i.emergency })] },
  ];
}
