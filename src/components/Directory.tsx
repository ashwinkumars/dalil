"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { EmirateId, Level, Mode, SubjectId, University, InstitutionType } from "@/data/types";
import { UniCard, type CardDict } from "./ui";
import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/format";

type Labels = CardDict & {
  subjects: Record<SubjectId, string>;
  modes: Record<Mode, string>;
  filterLabels: { emirate: string; level: string; subject: string; type: string; mode: string; federalOnly: string };
};

export function Directory({
  lang,
  unis,
  d,
  initial,
}: {
  lang: Locale;
  unis: University[];
  d: Labels;
  initial?: { emirate?: EmirateId; level?: Level; subject?: SubjectId; mode?: Mode };
}) {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp?.get("q") ?? "");
  const [emirate, setEmirate] = useState<string>(initial?.emirate ?? "");
  const [level, setLevel] = useState<string>(initial?.level ?? sp?.get("level") ?? "");
  const [subject, setSubject] = useState<string>(initial?.subject ?? sp?.get("subject") ?? "");
  const [type, setType] = useState<string>("");
  const [mode, setMode] = useState<string>(initial?.mode ?? "");
  const [federal, setFederal] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return unis.filter((u) => {
      if (needle) {
        const hay = `${u.name} ${u.shortName ?? ""} ${u.city} ${u.area ?? ""} ${u.subjects.map((s) => d.subjects[s]).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (emirate && u.emirate !== emirate) return false;
      if (level && !u.levels.includes(level as Level)) return false;
      if (subject && !u.subjects.includes(subject as SubjectId)) return false;
      if (type && u.type !== (type as InstitutionType)) return false;
      if (mode && !u.modes.includes(mode as Mode)) return false;
      if (federal && !u.regulators.mohesr) return false;
      return true;
    });
  }, [unis, q, emirate, level, subject, type, mode, federal, d.subjects]);

  const active = [emirate, level, subject, type, mode].filter(Boolean).length + (federal ? 1 : 0) + (q ? 1 : 0);
  const sel = "h-11 w-44 shrink-0 rounded-xl border border-night/15 bg-white px-3 text-sm sm:w-auto sm:min-w-0";

  return (
    <div>
      <div className="card sticky top-[4.25rem] z-20 p-3 sm:p-4">
        <label className="relative block">
          <span className="sr-only">{d.common.searchPlaceholder}</span>
          <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={d.common.searchPlaceholder}
            className="h-12 w-full rounded-xl border border-night/15 bg-sand-50 ps-11 pe-4 text-base outline-none focus:border-sun focus:ring-2 focus:ring-sun/30"
            type="search"
          />
        </label>
        <div className="no-scrollbar -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
          <select aria-label={d.filterLabels.emirate} className={sel} value={emirate} onChange={(e) => setEmirate(e.target.value)}>
            <option value="">{d.filterLabels.emirate}: {d.common.all}</option>
            {(Object.keys(d.emirates) as EmirateId[]).map((k) => (
              <option key={k} value={k}>{d.emirates[k]}</option>
            ))}
          </select>
          <select aria-label={d.filterLabels.level} className={sel} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{d.filterLabels.level}: {d.common.all}</option>
            {(Object.keys(d.levels) as Level[]).map((k) => (
              <option key={k} value={k}>{d.levels[k]}</option>
            ))}
          </select>
          <select aria-label={d.filterLabels.subject} className={sel} value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">{d.filterLabels.subject}: {d.common.all}</option>
            {(Object.keys(d.subjects) as SubjectId[]).map((k) => (
              <option key={k} value={k}>{d.subjects[k]}</option>
            ))}
          </select>
          <select aria-label={d.filterLabels.type} className={sel} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{d.filterLabels.type}: {d.common.all}</option>
            {(Object.keys(d.types) as InstitutionType[]).map((k) => (
              <option key={k} value={k}>{d.types[k]}</option>
            ))}
          </select>
          <select aria-label={d.filterLabels.mode} className={sel} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">{d.filterLabels.mode}: {d.common.all}</option>
            {(Object.keys(d.modes) as Mode[]).map((k) => (
              <option key={k} value={k}>{d.modes[k]}</option>
            ))}
          </select>
          <label className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-night/15 bg-white px-3 text-sm">
            <input type="checkbox" checked={federal} onChange={(e) => setFederal(e.target.checked)} className="size-4 accent-[var(--color-ok)]" />
            {d.filterLabels.federalOnly}
          </label>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm font-medium text-muted" aria-live="polite">
          {fmt(d.common.results, { n: list.length })}
        </p>
        {active ? (
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm font-medium text-sun-dark"
            onClick={() => {
              setQ(""); setEmirate(""); setLevel(""); setSubject(""); setType(""); setMode(""); setFederal(false);
            }}
          >
            <X className="size-4" aria-hidden /> {d.common.clear}
          </button>
        ) : null}
      </div>

      {list.length === 0 ? (
        <p className="card mt-4 p-6 text-muted">{d.common.noResults}</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => (
            <li key={u.slug}>
              <UniCard u={u} lang={lang} d={d} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
