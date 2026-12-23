"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, GraduationCap, Users, Briefcase, Share2, Pencil, Link2, AlertTriangle, Scale, Info } from "lucide-react";
import type { CountryId, Level, Mode, SubjectId, University } from "@/data/types";
import { countries, countryName, fallbackRates, flag } from "@/data/countries";
import { gulf, cOf, countryById } from "@/data/countries-gcc";
import {
  runMatch, encodeAnswers, decodeAnswers, feeFor, EMPTY, DIMS,
  type MatchInput, type MatchResult, type Priority, type Note, type Watch, type Group, type Living, type Campus, type After, type Need, type Start, type Dim,
} from "@/lib/match";
import { fmt, money } from "@/i18n/format";
import { CompareButton, setCompare } from "./CompareTray";
import type { Dict } from "@/i18n/dictionaries";
import { whatsappLink } from "@/lib/site";
import { SwipeDeck } from "./SwipeDeck";
import { deckLabels } from "@/lib/deck";
import { UniLogo } from "./UniLogo";
import { KindSticker, badgeText, headlineRank } from "./ui";
import { kindOf } from "@/lib/kind";

export type MatcherDict = Pick<Dict, "match" | "levels" | "subjects" | "emirates" | "modes" | "types" | "v2" | "v4" | "v5" | "common">;

const LEVELS: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const SUBJECTS: [SubjectId, string][] = [
  ["business", "📊"], ["engineering", "⚙️"], ["computing", "💻"], ["health", "🩺"], ["medicine", "🏥"], ["law", "⚖️"], ["design", "🎨"],
  ["media", "🎬"], ["hospitality", "🏨"], ["education", "📚"], ["science", "🔬"], ["humanities", "🌐"], ["architecture", "🏛️"], ["aviation", "✈️"],
];
const MODES: Mode[] = ["full-time", "evening", "weekend", "online-hybrid"];
const GRADES = [55, 65, 75, 85, 92];
const GRADE_L = ["< 60%", "60–69%", "70–79%", "80–89%", "90%+"];
const IELTS = [0, 5, 5.5, 6, 6.5, 7];
const PRIORITIES: Priority[] = ["federal", "cost", "brand", "housing", "scholarship", "career", "flex"];
const STORE = "dalil:match";

type Step = "who" | "about" | "level" | "subjects" | "entry" | "where" | "money" | "timing" | "life" | "type" | "deck";
const STEPS: Step[] = ["who", "about", "level", "subjects", "entry", "where", "money", "timing", "life", "type", "deck"];

export function Matcher({ lang, intl, d, unis }: { lang: string; intl: string; d: MatcherDict; unis: University[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const v = d.v5;
  const m = d.match;
  const decoded = useMemo(() => decodeAnswers(new URLSearchParams(sp?.toString() || "")), [sp]);
  const whoParam = sp?.get("who") as MatchInput["who"] | null;
  const vibe = sp?.get("vibe");
  const top = useRef<HTMLDivElement>(null);

  const [a, setA] = useState<MatchInput>(
    decoded ?? {
      ...EMPTY,
      who: whoParam ?? "student",
      country: sp?.get("c") ?? "",
      where: sp?.get("e") ? [sp.get("e")!] : [],
      ...(whoParam === "pro" ? { level: "mba" as Level, mode: "evening" as const } : {}),
      priorities: vibe ? (vibe.split(".").filter((x) => (PRIORITIES as string[]).includes(x)) as Priority[]) : [],
    },
  );
  const steps = vibe ? STEPS.filter((s) => s !== "deck") : STEPS;
  const [step, setStep] = useState(whoParam ? 1 : 0);
  const [done, setDone] = useState(!!decoded);
  const [resume, setResume] = useState<{ a: MatchInput; step: number } | null>(null);

  // Pick up where the visitor left off
  useEffect(() => {
    if (decoded || vibe || whoParam) return;
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || "null");
      if (s?.a?.level && s.step > 1) setResume(s);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (step < 1) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ a, step }));
    } catch {}
  }, [a, step]);

  const cur = steps[step];
  const set = <K extends keyof MatchInput>(k: K, val: MatchInput[K]) => setA((o) => ({ ...o, [k]: val }));
  const scrollTop = () => requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  const finish = (ans: MatchInput = a) => {
    router.replace(`?${encodeAnswers(ans)}`, { scroll: false });
    setDone(true);
    window.scrollTo({ top: 0 });
  };
  const next = () => {
    if (step >= steps.length - 1) return finish();
    setStep(step + 1);
    scrollTop();
  };

  const programmes = useMemo(() => {
    const s = new Set<string>();
    for (const u of unis)
      for (const p of u.progNames ?? []) {
        const [l, subj, name] = p.split("|");
        if (l === a.level && (!a.subjects.length || a.subjects.includes(subj as SubjectId)) && name.length < 60) s.add(name);
      }
    return [...s].sort().slice(0, 300);
  }, [unis, a.level, a.subjects]);

  /** Live count so every answer visibly narrows the field */
  const live = useMemo(() => (step >= 2 ? runMatch(unis, a, 400).filter((r) => !r.outside).length : 0), [unis, a, step]);

  if (done)
    return (
      <Results
        lang={lang}
        intl={intl}
        d={d}
        a={a}
        unis={unis}
        onChange={(patch) => {
          const n = { ...a, ...patch };
          setA(n);
          router.replace(`?${encodeAnswers(n)}`, { scroll: false });
        }}
        onEdit={(to) => {
          setDone(false);
          setStep(Math.max(0, steps.indexOf(to)));
          window.scrollTo({ top: 0 });
        }}
      />
    );

  const homeCur = countries.find((c) => c.iso === a.country)?.currency;
  const showCur = homeCur && homeCur !== "AED" && fallbackRates[homeCur] ? homeCur : null;
  const canNext = cur !== "about" || !!a.country;

  return (
    <div className="mx-auto max-w-2xl pb-24 md:pb-0">
      <div ref={top} className="scroll-mt-20" />
      {resume && step === 0 ? (
        <div className="card mb-5 flex flex-wrap items-center gap-3 bg-gold p-4">
          <p className="flex-1 font-bold">{v.m_resume}</p>
          <button type="button" className="btn-pop h-11 rounded-xl bg-white px-4 text-sm font-bold" onClick={() => { setA({ ...EMPTY, ...resume.a }); setStep(Math.min(resume.step, steps.length - 1)); setResume(null); }}>
            {v.m_continue}
          </button>
        </div>
      ) : null}

      <div className="mb-4 flex items-center gap-3">
        <div className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-night bg-white" role="progressbar" aria-label={fmt(m.progress, { n: step + 1, total: steps.length })} aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length}>
          <div className="h-full bg-sun transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <span className="text-sm font-bold tabular-nums">{step + 1}/{steps.length}</span>
      </div>

      <div className="card p-4 sm:p-8">
        {cur === "who" && (
          <Q title={m.q_who}>
            <Choices
              cols={1}
              value={a.who}
              options={[["student", m.q_who_student, <GraduationCap key="s" className="size-5" />], ["parent", m.q_who_parent, <Users key="p" className="size-5" />], ["pro", m.q_who_pro, <Briefcase key="w" className="size-5" />]]}
              onPick={(x) => {
                setA((o) => ({ ...o, who: x, ...(x === "pro" ? { mode: "evening" as const, level: "mba" as Level } : {}) }));
                setTimeout(() => { setStep(1); scrollTop(); }, 120);
              }}
            />
          </Q>
        )}

        {cur === "about" && (
          <Q title={v.m_about} hint={v.m_aboutHint}>
            <Field label={v.m_nationality}>
              <select className={SEL} value={a.country} onChange={(e) => set("country", e.target.value)}>
                <option value="">…</option>
                {[...countries, ...gulf.filter((g) => !countries.some((c) => c.iso === g.id)).map((g) => ({ iso: g.id as string }))]
                  .filter((c) => c.iso !== "ZZ")
                  .map((c) => ({ iso: c.iso, n: countryName(c.iso, intl) }))
                  .sort((x, y) => x.n.localeCompare(y.n, intl))
                  .map((c) => <option key={c.iso} value={c.iso}>{flag(c.iso)} {c.n}</option>)}
                <option value="ZZ">{countryName("ZZ", intl)}</option>
              </select>
            </Field>
            <Field label={v.m_lives}>
              <select className={SEL} value={a.lives} onChange={(e) => set("lives", e.target.value)}>
                <option value="">{v.m_livesNo}</option>
                {gulf.map((g) => <option key={g.id} value={g.id}>{g.emoji} {countryName(g.id, intl)}</option>)}
              </select>
            </Field>
            <Field label={v.m_sex} hint={v.m_sexHint}>
              <Choices cols={3} small value={a.sex || "x"} options={[["f", v.m_sexF], ["m", v.m_sexM], ["x", v.m_sexX]]} onPick={(x) => set("sex", x === "x" ? "" : (x as "f" | "m"))} />
            </Field>
          </Q>
        )}

        {cur === "level" && (
          <Q title={m.q_level}>
            <Choices cols={2} value={a.level} options={LEVELS.map((l) => [l, d.levels[l]])} onPick={(x) => { set("level", x); setTimeout(next, 120); }} />
          </Q>
        )}

        {cur === "subjects" && (
          <Q title={v.m_fields} hint={v.m_fieldsHint}>
            <Multi
              max={3}
              value={a.subjects}
              options={SUBJECTS.map(([s, e]) => [s, d.subjects[s], e])}
              onChange={(x) => set("subjects", x)}
            />
            <Field label={v.m_interest} hint={v.m_interestHint}>
              <input className={SEL} list="progs" value={a.interest} maxLength={60} onChange={(e) => set("interest", e.target.value)} placeholder={v.m_interestPh} />
              <datalist id="progs">{programmes.map((p) => <option key={p} value={p} />)}</datalist>
            </Field>
          </Q>
        )}

        {cur === "entry" && (
          <Q title={v.m_entry} hint={v.m_entryHint}>
            <Field label={v.m_grade}>
              <Choices cols={3} small value={a.grade === null ? "x" : String(a.grade)} options={[...GRADES.map((g, i) => [String(g), GRADE_L[i]] as [string, string]), ["x", v.m_notSure]]} onPick={(x) => set("grade", x === "x" ? null : Number(x))} />
            </Field>
            <Field label={v.m_ielts}>
              <Choices cols={3} small value={a.ielts === null ? "x" : String(a.ielts)} options={[...IELTS.map((g) => [String(g), g === 0 ? v.m_ieltsNone : g === 7 ? "7.0+" : g.toFixed(1)] as [string, string]), ["x", v.m_notSure]]} onPick={(x) => set("ielts", x === "x" ? null : Number(x))} />
            </Field>
          </Q>
        )}

        {cur === "where" && (
          <Q title={m.q_emirate} hint={v.m_whereHint}>
            <Multi
              value={a.where.filter((x) => /^[A-Z]{2}$/.test(x))}
              options={gulf.map((g) => [g.id as string, countryName(g.id, intl), g.emoji])}
              onChange={(x) => setA((o) => ({ ...o, where: [...x, ...o.where.filter((r) => !/^[A-Z]{2}$/.test(r) && x.some((c) => (countryById(c as CountryId).regions as string[]).includes(r)))] }))}
            />
            {a.where.filter((x) => x === "AE" || x === "SA" || x === "OM").map((c) => {
              const regs = countryById(c as CountryId).regions.filter((r) => unis.some((u) => u.emirate === r));
              return (
                <Field key={c} label={fmt(v.m_regions, { country: countryName(c, intl) })}>
                  <div className="flex flex-wrap gap-2">
                    {regs.map((r) => {
                      const on = a.where.includes(r);
                      return (
                        <button key={r} type="button" aria-pressed={on} className={`h-11 rounded-full border-2 border-night px-4 text-sm font-bold ${on ? "bg-gold" : "bg-white"}`} onClick={() => set("where", on ? a.where.filter((x) => x !== r) : [...a.where, r])}>
                          {d.emirates[r]}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              );
            })}
          </Q>
        )}

        {cur === "money" && (
          <Q title={m.q_budget} hint={v.m_budgetHint}>
            <BudgetSlider a={a} set={(b) => set("budget", b)} intl={intl} cur={showCur} d={d} />
            <Field label={v.m_schol}>
              <Choices cols={3} small value={a.schol} options={[["need", v.m_scholNeed], ["nice", v.m_scholNice], ["no", v.m_scholNo]]} onPick={(x) => set("schol", x as Need)} />
            </Field>
          </Q>
        )}

        {cur === "timing" && (
          <Q title={v.m_timing}>
            <Field label={v.m_start}>
              <Choices cols={1} small value={a.start} options={[["soon", v.m_startSoon], ["autumn", v.m_startAutumn], ["any", v.m_startAny]]} onPick={(x) => set("start", x as Start)} />
            </Field>
            <Field label={m.q_mode}>
              <Choices cols={2} small value={a.mode} options={[...MODES.map((x) => [x, d.modes[x]] as [string, string]), ["any", v.m_noPref]]} onPick={(x) => set("mode", x as Mode)} />
            </Field>
          </Q>
        )}

        {cur === "life" && (
          <Q title={v.m_life}>
            <Field label={v.m_living}>
              <Choices cols={2} small value={a.living} options={[["campus", v.m_livingCampus], ["own", v.m_livingOwn], ["family", v.m_livingFamily], ["any", v.m_noPref]]} onPick={(x) => set("living", x as Living)} />
            </Field>
            <Field label={v.m_campus}>
              <Choices
                cols={2}
                small
                value={a.campus}
                options={[["coed", d.v4.gender_coed], ["separate", d.v4.gender_separate], ...(a.sex === "m" ? [] : [["women", d.v4.gender_women] as [string, string]]), ["any", v.m_noPref]]}
                onPick={(x) => set("campus", x as Campus)}
              />
            </Field>
          </Q>
        )}

        {cur === "type" && (
          <Q title={v.m_type}>
            <Field label={v.m_groups} hint={v.m_groupsHint}>
              <Multi value={a.groups} options={[["public", v.m_gPublic, "🏛️"], ["private", v.m_gPrivate, "🎓"], ["global", v.m_gGlobal, "✈️"]]} onChange={(x) => set("groups", x as Group[])} />
            </Field>
            <Field label={v.m_after}>
              <Choices cols={2} small value={a.after} options={[["gulf", v.m_afterGulf], ["home", v.m_afterHome], ["abroad", v.m_afterAbroad], ["any", v.m_notSure]]} onPick={(x) => set("after", x as After)} />
            </Field>
          </Q>
        )}

        {cur === "deck" && (
          <div>
            <h2 className="mb-5 text-center font-display text-2xl font-extrabold leading-tight">{v.m_deck}</h2>
            <SwipeDeck
              compact
              labels={deckLabels(d.v2, d.common.back)}
              onDone={(liked) => {
                const n = { ...a, priorities: liked };
                setA(n);
                setTimeout(() => finish(n), 200);
              }}
            />
          </div>
        )}
      </div>

      {cur !== "who" ? (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t-2 border-night bg-sand-50 px-4 py-2.5 md:static md:mt-5 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <button type="button" onClick={() => { setStep(step - 1); scrollTop(); }} aria-label={d.common.back} className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-night bg-white">
              <ArrowLeft className="flip-rtl size-5" aria-hidden />
            </button>
            <p className="min-w-0 flex-1 text-sm font-bold leading-tight" aria-live="polite">{step >= 2 ? fmt(v.m_live, { n: live }) : ""}</p>
            {step >= 5 && step < steps.length - 1 ? (
              <button type="button" onClick={() => finish()} className="hidden h-12 rounded-xl px-3 text-sm font-bold underline underline-offset-4 sm:block">{m.seeResults}</button>
            ) : null}
            {cur !== "deck" ? (
              <button type="button" disabled={!canNext} onClick={next} className="btn-pop inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-sun px-6 font-bold text-white disabled:opacity-40">
                {step >= steps.length - 1 ? m.seeResults : d.common.next} <ArrowRight className="flip-rtl size-5" aria-hidden />
              </button>
            ) : (
              <button type="button" onClick={() => finish()} className="h-12 shrink-0 rounded-xl px-3 text-sm font-bold underline underline-offset-4">{d.common.skip}</button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

const SEL = "h-13 w-full rounded-xl border-2 border-night bg-white px-3 text-base font-medium";

function Q({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[1.6rem] font-extrabold leading-tight sm:text-3xl">{title}</h2>
      {hint ? <p className="mt-1.5 text-sm text-muted">{hint}</p> : null}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="font-bold">{label}</p>
      {hint ? <p className="mt-0.5 text-sm text-muted">{hint}</p> : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Choices<T extends string>({ value, options, onPick, cols, small }: { value: string; options: [T, string, React.ReactNode?][]; onPick: (v: T) => void; cols: 1 | 2 | 3; small?: boolean }) {
  return (
    <div className={`grid gap-2 ${cols === 3 ? "grid-cols-3" : cols === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
      {options.map(([v, l, icon]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onPick(v)}
          className={`flex items-center gap-2.5 rounded-xl border-2 border-night px-3 py-2 text-start font-semibold leading-tight ${small ? "min-h-12 text-sm" : "min-h-14"} ${cols === 3 ? "justify-center text-center" : ""} ${value === v ? "bg-gold shadow-[2px_2px_0_var(--color-night)]" : "bg-white"}`}
        >
          {icon}
          {l}
        </button>
      ))}
    </div>
  );
}

function Multi<T extends string>({ value, options, onChange, max }: { value: T[]; options: [T, string, string?][]; onChange: (v: T[]) => void; max?: number }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map(([v, l, e]) => {
        const on = value.includes(v);
        const full = !on && !!max && value.length >= max;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            disabled={full}
            onClick={() => onChange(on ? value.filter((x) => x !== v) : [...value, v])}
            className={`flex min-h-13 items-center gap-2 rounded-xl border-2 border-night px-3 py-2 text-start text-sm font-semibold leading-tight disabled:opacity-35 ${on ? "bg-gold shadow-[2px_2px_0_var(--color-night)]" : "bg-white"}`}
          >
            <span aria-hidden className="text-lg">{e}</span>
            <span className="min-w-0 flex-1">{l}</span>
            {on ? <Check className="size-4 shrink-0" aria-hidden /> : null}
          </button>
        );
      })}
    </div>
  );
}

const MAXB = 160000;
function BudgetSlider({ a, set, intl, cur, d }: { a: MatchInput; set: (b: number | null) => void; intl: string; cur: string | null; d: MatcherDict }) {
  const val = a.budget ?? MAXB;
  return (
    <div>
      <p className="font-display text-3xl font-extrabold tabular-nums">{a.budget ? `≤ ${money(a.budget, "AED", intl)}` : d.match.q_budget_any}</p>
      {a.budget && cur ? <p className="text-sm font-semibold text-muted tabular-nums">≈ {money(a.budget * (fallbackRates[cur] ?? 1), cur, intl)}</p> : null}
      <input type="range" min={10000} max={MAXB} step={5000} value={val} aria-label={d.match.q_budget} onChange={(e) => set(Number(e.target.value) >= MAXB ? null : Number(e.target.value))} className="mt-4 h-10 w-full accent-[var(--color-sun)]" />
    </div>
  );
}

/* ───────────────────────── Results ───────────────────────── */

function Results({ lang, intl, d, a, unis, onEdit, onChange }: { lang: string; intl: string; d: MatcherDict; a: MatchInput; unis: University[]; onEdit: (s: Step) => void; onChange: (p: Partial<MatchInput>) => void }) {
  const m = d.match;
  const v = d.v5;
  const all = useMemo(() => runMatch(unis, a, 60), [unis, a]);
  const by = useMemo(() => new Map(unis.map((u) => [u.slug, u])), [unis]);
  const [shown, setShown] = useState(10);
  const [copied, setCopied] = useState(false);
  const homeCur = countries.find((c) => c.iso === a.country)?.currency;
  const cur = homeCur && homeCur !== "AED" && fallbackRates[homeCur] ? homeCur : null;
  const where = (e: string) => (/^[A-Z]{2}$/.test(e) ? countryName(e, intl) : (d.emirates[e as keyof typeof d.emirates] ?? e));
  const monthName = (n: number) => new Intl.DateTimeFormat(intl, { month: "long" }).format(new Date(2027, n - 1, 1));
  const report = typeof window !== "undefined" ? `${window.location.origin}/${lang}/parents/report?${encodeAnswers(a)}` : "";

  const note = (x: Note): string => {
    switch (x.k) {
      case "programs": return fmt(v.g_programs, { list: x.list.join(", ") });
      case "subject": return fmt(m.reasonSubject, { subject: d.subjects[x.subject] });
      case "place": return fmt(m.reasonEmirate, { emirate: where(x.where) });
      case "mode": return fmt(m.reasonMode, { mode: d.modes[x.mode] });
      case "start": return fmt(v.g_start, { month: monthName(x.month) });
      default: return v[`g_${x.k}`];
    }
  };
  const warn = (x: Watch): string => {
    switch (x.k) {
      case "wGrade": return fmt(v.wGrade, { n: x.n });
      case "wIelts": return fmt(v.wIelts, { n: x.n });
      case "wMode": return fmt(m.watchMode, { mode: d.modes[x.mode] });
      default: return v[x.k];
    }
  };

  // Three quick picks besides the overall winner
  const cheap = [...all].filter((r) => feeFor(by.get(r.slug)!, a.level)).sort((x, y) => feeFor(by.get(x.slug)!, a.level)![0] - feeFor(by.get(y.slug)!, a.level)![0])[0];
  const ranked = [...all].filter((r) => by.get(r.slug)!.card?.rankN).sort((x, y) => by.get(x.slug)!.card!.rankN! - by.get(y.slug)!.card!.rankN!)[0];
  const schol = [...all].filter((r) => by.get(r.slug)!.card?.schol).sort((x, y) => y.score - x.score)[0];
  const picks = ([[v.r_cheapest, cheap, "bg-palm-soft", "💸"], [v.r_ranked, ranked, "bg-electric-soft", "🏆"], [v.r_schol, schol, "bg-mango-soft", "🏅"]] as const).filter((p) => p[1]);

  const chips: [string, Step][] = [
    [d.levels[a.level], "level"],
    [a.subjects.length ? a.subjects.map((s) => d.subjects[s]).join(", ") : m.q_subject_any, "subjects"],
    ...(a.interest ? [[`“${a.interest}”`, "subjects"] as [string, Step]] : []),
    [a.where.length ? a.where.map(where).join(", ") : m.q_emirate_any, "where"],
    [a.budget ? `≤ ${money(a.budget, "AED", intl)}` : m.q_budget_any, "money"],
    ...(a.grade ? [[GRADE_L[GRADES.indexOf(a.grade)] ?? `${a.grade}%`, "entry"] as [string, Step]] : []),
    ...(a.ielts ? [[`IELTS ${a.ielts}`, "entry"] as [string, Step]] : []),
  ];

  return (
    <div>
      <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{m.resultsTitle}</h2>
      <p className="mt-1 text-muted">{v.r_sub}</p>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {chips.map(([l, s], i) => (
          <button key={i} type="button" onClick={() => onEdit(s)} className="inline-flex h-10 max-w-[16rem] shrink-0 items-center gap-1.5 rounded-full border-2 border-night bg-white px-3 text-sm font-semibold">
            <span className="truncate">{l}</span> <Pencil className="size-3.5 shrink-0 text-muted" aria-hidden />
          </button>
        ))}
      </div>

      <details className="card mt-4 p-4">
        <summary className="cursor-pointer font-bold">🎚️ {v.r_tune}</summary>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <BudgetSlider a={a} set={(b) => onChange({ budget: b })} intl={intl} cur={cur} d={d} />
          <div>
            <p className="font-bold">{m.q_emirate}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {gulf.map((g) => {
                const on = a.where.includes(g.id);
                return (
                  <button key={g.id} type="button" aria-pressed={on} onClick={() => onChange({ where: on ? a.where.filter((x) => x !== g.id && !(g.regions as string[]).includes(x)) : [...a.where, g.id] })} className={`h-11 rounded-full border-2 border-night px-3 text-sm font-bold ${on ? "bg-gold" : "bg-white"}`}>
                    {g.emoji} {countryName(g.id, intl)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </details>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <a href={whatsappLink(`${m.shareParentMsg}\n${report}`, "")} target="_blank" rel="noopener" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#0f7a3d] px-4 text-sm font-bold text-white">
          <Share2 className="size-4" aria-hidden /> {a.who === "parent" ? d.common.shareWhatsApp : m.shareParent}
        </a>
        {all.length >= 2 ? (
          <Link href={`/${lang}/compare?u=${all.slice(0, 3).map((r) => r.slug).join(",")}`} onClick={() => setCompare(all.slice(0, 3).map((r) => r.slug))} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border-2 border-night bg-white px-4 text-sm font-bold">
            <Scale className="size-4" aria-hidden /> {v.r_compareTop}
          </Link>
        ) : null}
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {}
          }}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border-2 border-night bg-white px-4 text-sm font-bold"
        >
          <Link2 className="size-4" aria-hidden /> {copied ? d.common.copied : d.common.copyLink}
        </button>
      </div>

      {all.length === 0 ? (
        <div className="card mt-6 p-6">
          <p className="font-bold">{m.noMatches}</p>
          <button type="button" onClick={() => onEdit("subjects")} className="btn-pop mt-4 h-12 rounded-xl bg-sun px-5 font-bold text-white">{m.editAnswers}</button>
        </div>
      ) : (
        <>
          {picks.length > 1 ? (
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {picks.map(([l, r, tone, e]) => {
                const u = by.get(r!.slug)!;
                return (
                  <li key={l}>
                    <Link href={`/${lang}/universities/${u.slug}`} className={`card flex h-full items-center gap-3 p-3 ${tone}`}>
                      <span className="text-2xl" aria-hidden>{e}</span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-night/70">{l}</span>
                        <span className="block font-display font-bold leading-tight">{u.name}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <ol className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {all.slice(0, shown).map((r, i) => (
              <ResultCard key={r.slug} r={r} i={i} top={i === 0 && r.score > (all[1]?.score ?? 0)} u={by.get(r.slug)!} a={a} lang={lang} intl={intl} d={d} cur={cur} note={note} warn={warn} />
            ))}
          </ol>
          {all.length > shown ? (
            <div className="mt-6 text-center">
              <button type="button" onClick={() => setShown(shown + 10)} className="btn-pop h-12 rounded-2xl bg-white px-6 font-bold">{d.v4.show_more} ({all.length - shown})</button>
            </div>
          ) : null}
          <p className="mt-6 flex gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {v.r_how}</p>
        </>
      )}
    </div>
  );
}

function ResultCard({ r, i, top, u, a, lang, intl, d, cur, note, warn }: { r: MatchResult; i: number; top: boolean; u: University; a: MatchInput; lang: string; intl: string; d: MatcherDict; cur: string | null; note: (x: Note) => string; warn: (x: Watch) => string }) {
  const v = d.v5;
  const fee = feeFor(u, a.level);
  const rank = headlineRank(u, d);
  const kind = kindOf(u);
  const rate = cur ? (fallbackRates[cur] ?? 1) : 1;
  const tone = r.score >= 75 ? "bg-ok text-white" : r.score >= 55 ? "bg-gold text-night" : "bg-sand-200 text-night";
  const range = (f: [number, number], c: string, k: number) => `${money(f[0] * k, c, intl)}${f[1] !== f[0] ? ` – ${money(f[1] * k, c, intl)}` : ""}`;
  return (
    <li className={`card flex flex-col p-4 sm:p-5 ${top ? "ring-4 ring-gold lg:col-span-2" : ""}`}>
      {top ? <span className="sticker tilt-l mb-3 w-fit bg-sun text-white">🎉 {d.v2.topMatch}</span> : null}
      <div className="flex items-start gap-3">
        <UniLogo name={u.name} logo={u.card?.logo} website={u.website} initials={badgeText(u)} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold leading-tight sm:text-xl">
            <Link href={`/${lang}/universities/${u.slug}`} className="hover:underline">{u.name}</Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">{flag(cOf(u))} {cOf(u) === "AE" ? d.emirates[u.emirate] : u.city}</p>
        </div>
        <span className={`flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-night font-display text-lg font-extrabold leading-none ${tone}`} aria-label={fmt(d.match.matchScore, { n: r.score })}>{r.score}%</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <KindSticker kind={kind} label={d.v2[`kind_${kind}`]} tilt={false} className="!py-0.5 !text-xs" />
        {rank ? <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-bold ring-1 ring-night">🏆 {rank.label} {rank.value}</span> : null}
        <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold">{fmt(v.r_coverage, { n: r.coverage })}</span>
      </div>
      <p className="mt-3 text-sm">
        {fee ? <><b>{range(fee, "AED", 1)}</b> {d.common.perYear}{cur ? <span className="text-muted"> · ≈ {range(fee, cur, rate)}</span> : null}</> : <span className="text-muted">{v.feesNotPublished}</span>}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {r.good.slice(0, 5).map((x, j) => (
          <li key={j} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> <span>{note(x)}</span></li>
        ))}
        {r.watch.slice(0, 3).map((x, j) => (
          <li key={`w${j}`} className="flex gap-2 text-night/80"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden /> <span>{warn(x)}</span></li>
        ))}
      </ul>
      <details className="mt-3" open={i === 0}>
        <summary className="cursor-pointer py-1 text-sm font-bold text-electric">{v.r_breakdown}</summary>
        <dl className="mt-2 grid gap-2">
          {DIMS.filter((k) => k in r.dims).map((k) => {
            const s = r.dims[k];
            const known = s !== null && s !== undefined;
            return (
              <div key={k} className="grid grid-cols-[7.5rem_1fr_2.8rem] items-center gap-2 text-sm">
                <dt className="truncate font-medium">{v[`dim_${k}` as `dim_${Dim}`]}</dt>
                <dd className="h-2.5 overflow-hidden rounded-full bg-sand-100 ring-1 ring-night/20">{known ? <span className="block h-full rounded-full bg-electric" style={{ width: `${Math.round(s * 100)}%` }} /> : null}</dd>
                <dd className="text-end text-xs font-bold tabular-nums">{known ? `${Math.round(s * 100)}%` : v.r_unknown}</dd>
              </div>
            );
          })}
        </dl>
      </details>
      <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-night/10 pt-3">
        <Link href={`/${lang}/universities/${u.slug}`} className="inline-flex h-11 items-center gap-1 font-bold text-sun-dark">
          {d.common.learnMore} <ArrowRight className="flip-rtl size-4" aria-hidden />
        </Link>
        <CompareButton slug={u.slug} label={d.common.compare} small />
      </div>
    </li>
  );
}
