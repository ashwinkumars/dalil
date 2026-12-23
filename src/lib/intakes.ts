import type { University } from "@/data/types";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Turn the many ways universities write intakes ("Fall 2027", "Sep", "Semester 262 … begins 27 December") into start months. */
export function intakeMonths(raw: string[] | undefined): number[] {
  const out = new Set<number>();
  for (const x of raw ?? []) {
    const s = x.toLowerCase();
    if (/not (confirmed|announced)|announced in/.test(s)) continue;
    const begins = s.match(/(?:begins|starts?)\s+(?:on\s+)?(?:\d{1,2}\s+)?([a-z]{3})[a-z]*/);
    if (begins && MONTHS.includes(begins[1])) {
      out.add(MONTHS.indexOf(begins[1]) + 1);
      continue;
    }
    const sem = s.match(/\((?:first semester|[a-z]+[–-][a-z]+)\)/);
    const m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/);
    if (m) {
      out.add(MONTHS.indexOf(m[1]) + 1);
      continue;
    }
    if (sem || /fall|autumn|first semester|term 1/.test(s)) out.add(9);
    else if (/spring|second semester|winter/.test(s)) out.add(1);
    else if (/summer/.test(s)) out.add(6);
  }
  return [...out].sort((a, b) => a - b);
}

/** Next calendar date (year, month) in which one of these months comes round */
export function nextStart(months: number[], from = new Date()): { year: number; month: number } | null {
  if (!months.length) return null;
  const cur = from.getMonth() + 1;
  const later = months.filter((m) => m > cur).sort((a, b) => a - b)[0];
  return later ? { year: from.getFullYear(), month: later } : { year: from.getFullYear() + 1, month: Math.min(...months) };
}

export const startsIn = (u: Pick<University, "startMonths">, m: number) => !!u.startMonths?.includes(m);
