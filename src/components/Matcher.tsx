"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  AlertTriangle,
  GraduationCap,
  Users,
  Briefcase,
  Share2,
  Pencil,
  Link2,
  ShieldCheck,
} from "lucide-react";
import type { EmirateId, Level, Mode, SubjectId, University } from "@/data/types";
import { countries, countryName, fallbackRates, flag } from "@/data/countries";
import { runMatch, encodeAnswers, decodeAnswers, feeFor, type MatchInput, type Priority, type Who, type Reason, type Watch } from "@/lib/match";
import { fmt, money } from "@/i18n/format";
import { CompareButton } from "./CompareTray";
import type { Dict } from "@/i18n/dictionaries";
import { whatsappLink } from "@/lib/site";
import { SwipeDeck } from "./SwipeDeck";
import { deckLabels } from "@/lib/deck";
import { UniLogo } from "./UniLogo";
import { KindSticker, badgeText, headlineRank } from "./ui";
import { kindOf } from "@/lib/kind";
import { media } from "@/data/media";

export type MatcherDict = Pick<Dict, "match" | "levels" | "subjects" | "emirates" | "modes" | "types" | "v2"> & {
  common: Dict["common"];
};

const LEVELS: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const SUBJECTS: SubjectId[] = [
  "business",
  "engineering",
  "computing",
  "health",
  "medicine",
  "law",
  "design",
  "media",
  "hospitality",
  "education",
  "science",
  "humanities",
  "architecture",
  "aviation",
];
const WHERE: string[] = ["AE", "dubai", "abu-dhabi", "sharjah", "SA", "QA", "OM", "BH", "KW"];
const FLAG: Record<string, string> = { AE: "🇦🇪", SA: "🇸🇦", QA: "🇶🇦", OM: "🇴🇲", BH: "🇧🇭", KW: "🇰🇼" };
const MODES: Mode[] = ["full-time", "evening", "weekend", "online-hybrid"];
const PRIORITIES: Priority[] = ["recognition", "federal", "cost", "brand", "housing", "scholarship", "career", "flex"];
const BUDGETS = [40000, 60000, 80000, 100000, 150000];

type Step = "who" | "vibes" | "country" | "level" | "subject" | "emirate" | "budget" | "mode";
const STEPS: Step[] = ["who", "vibes", "country", "level", "subject", "emirate", "budget", "mode"];

export function Matcher({
  lang,
  intl,
  d,
  unis,
}: {
  lang: string;
  intl: string;
  d: MatcherDict;
  unis: University[];
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const whereLabel = (e: string) => {
    if (!/^[A-Z]{2}$/.test(e)) return d.emirates[e as keyof typeof d.emirates] ?? e;
    try {
      return new Intl.DisplayNames([intl], { type: "region" }).of(e) ?? e;
    } catch {
      return e;
    }
  };
  const whoParam = sp?.get("who");
  const initialWho: Who | undefined = whoParam === "student" || whoParam === "parent" || whoParam === "pro" ? whoParam : undefined;
  const decoded = useMemo(() => decodeAnswers(new URLSearchParams(sp?.toString() || "")), [sp]);

  const vibe = sp?.get("vibe");
  const vibePriorities = vibe ? (vibe.split(".").filter((x) => (PRIORITIES as string[]).includes(x)) as Priority[]) : null;
  const [step, setStep] = useState(vibePriorities ? 2 : initialWho ? 1 : 0);
  const [a, setA] = useState<MatchInput>(
    decoded ?? {
      who: initialWho ?? "student",
      country: sp?.get("c") ?? "",
      level: initialWho === "pro" ? "mba" : "bachelor",
      subject: "any",
      emirate: "any",
      budget: null,
      mode: initialWho === "pro" ? "evening" : "any",
      priorities: vibePriorities ?? [],
    },
  );
  const [showResults, setShowResults] = useState(!!decoded);

  const cur = STEPS[step];
  const total = STEPS.length;
  const finish = (ans: MatchInput = a) => {
    const qs = encodeAnswers(ans);
    router.replace(`?${qs}`, { scroll: false });
    setShowResults(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const set = <K extends keyof MatchInput>(k: K, v: MatchInput[K], advance = true) => {
    const next = { ...a, [k]: v };
    setA(next);
    if (!advance) return;
    if (step >= total - 1) setTimeout(() => finish(next), 150);
    else setTimeout(() => setStep((s) => Math.min(s + 1, total - 1)), 120);
  };

  if (showResults) {
    return (
      <Results
        lang={lang}
        intl={intl}
        d={d}
        a={a}
        unis={unis}
        onEdit={() => {
          setShowResults(false);
          setStep(0);
        }}
      />
    );
  }

  const m = d.match;
  const chip = (on: boolean) =>
    `flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-night px-4 py-3 text-start text-base font-semibold transition active:translate-x-0.5 active:translate-y-0.5 ${
      on ? "bg-gold shadow-[3px_3px_0_var(--color-night)]" : "bg-white hover:bg-sand-100"
    }`;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm text-muted">
          <span>{fmt(m.progress, { n: step + 1, total })}</span>
          {step > 0 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 font-medium text-night">
              <ArrowLeft className="flip-rtl size-4" aria-hidden /> {d.common.back}
            </button>
          ) : null}
        </div>
        <div className="h-4 overflow-hidden rounded-full border-2 border-night bg-white" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={total}>
          <div className="h-full bg-sun transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
      </div>

      <div className="card p-5 sm:p-8">
        {cur === "who" && (
          <Q title={m.q_who}>
            {(
              [
                ["student", m.q_who_student, GraduationCap],
                ["parent", m.q_who_parent, Users],
                ["pro", m.q_who_pro, Briefcase],
              ] as const
            ).map(([v, label, Icon]) => (
              <button key={v} type="button" className={chip(a.who === v)} onClick={() => {
                setA((p) => ({ ...p, who: v, mode: v === "pro" ? "evening" : p.mode, level: v === "pro" ? "mba" : p.level }));
                setTimeout(() => setStep(1), 120);
              }}>
                <Icon className="size-5 text-palm" aria-hidden />
                {label}
              </button>
            ))}
          </Q>
        )}

        {cur === "vibes" && (
          <div>
            <h2 className="mb-6 text-center font-display text-2xl font-extrabold leading-tight sm:text-3xl">{d.v2.h1}</h2>
            <SwipeDeck
              labels={deckLabels(d.v2, d.common.back)}
              onDone={(liked) => {
                setA((p) => ({ ...p, priorities: liked }));
                setTimeout(() => setStep(2), 150);
              }}
            />
          </div>
        )}

        {cur === "country" && (
          <Q title={m.q_country} hint={m.q_country_hint}>
            <div className="grid grid-cols-2 gap-2">
              {countries
                .filter((c) => c.hub)
                .map((c) => (
                  <button key={c.iso} type="button" className={chip(a.country === c.iso) + " min-h-12 text-sm"} onClick={() => set("country", c.iso)}>
                    <span aria-hidden className="text-lg">{flag(c.iso)}</span>
                    {countryName(c.iso, intl)}
                  </button>
                ))}
            </div>
            <select
              className="mt-2 h-12 w-full rounded-xl border border-night/15 bg-white px-3"
              value={countries.find((c) => c.iso === a.country && !c.hub) ? a.country : ""}
              onChange={(e) => e.target.value && set("country", e.target.value)}
              aria-label={m.q_country}
            >
              <option value="">…</option>
              {countries
                .filter((c) => !c.hub)
                .map((c) => (
                  <option key={c.iso} value={c.iso}>
                    {countryName(c.iso, intl)}
                  </option>
                ))}
            </select>
          </Q>
        )}

        {cur === "level" && (
          <Q title={m.q_level}>
            {LEVELS.map((l) => (
              <button key={l} type="button" className={chip(a.level === l)} onClick={() => set("level", l)}>
                {d.levels[l]}
              </button>
            ))}
          </Q>
        )}

        {cur === "subject" && (
          <Q title={m.q_subject}>
            <div className="grid gap-2 sm:grid-cols-2">
              {SUBJECTS.map((s) => (
                <button key={s} type="button" className={chip(a.subject === s) + " min-h-12 text-sm"} onClick={() => set("subject", s)}>
                  {d.subjects[s]}
                </button>
              ))}
              <button type="button" className={chip(a.subject === "any") + " min-h-12 text-sm sm:col-span-2"} onClick={() => set("subject", "any")}>
                {m.q_subject_any}
              </button>
            </div>
          </Q>
        )}

        {cur === "emirate" && (
          <Q title={m.q_emirate}>
            <div className="grid gap-2 sm:grid-cols-2">
              {WHERE.map((e) => (
                <button key={e} type="button" className={chip(a.emirate === e) + " min-h-12"} onClick={() => set("emirate", e)}>
                  {FLAG[e] ? <span aria-hidden>{FLAG[e]}</span> : <span aria-hidden className="ps-5" />} {whereLabel(e)}
                </button>
              ))}
              <button type="button" className={chip(a.emirate === "any") + " min-h-12 sm:col-span-2"} onClick={() => set("emirate", "any")}>
                {m.q_emirate_any}
              </button>
            </div>
          </Q>
        )}

        {cur === "budget" && (
          <Q title={m.q_budget} hint={m.q_budget_hint}>
            {BUDGETS.map((b, i) => (
              <button key={b} type="button" className={chip(a.budget === b)} onClick={() => set("budget", b)}>
                {i === 0 ? "≤ " : i === BUDGETS.length - 1 ? "≤ " : "≤ "}
                {money(b, "AED", intl)} {d.common.perYear}
              </button>
            ))}
            <button type="button" className={chip(a.budget === null)} onClick={() => set("budget", null)}>
              {m.q_budget_any}
            </button>
          </Q>
        )}

        {cur === "mode" && (
          <Q title={m.q_mode}>
            {MODES.map((md) => (
              <button key={md} type="button" className={chip(a.mode === md)} onClick={() => set("mode", md)}>
                {d.modes[md]}
              </button>
            ))}
            <button type="button" className={chip(a.mode === "any")} onClick={() => set("mode", "any")}>
              {m.q_budget_any}
            </button>
          </Q>
        )}

        {cur !== "who" && cur !== "vibes" ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => (step >= total - 1 ? finish() : setStep(step + 1))} className="text-sm font-semibold text-muted underline-offset-2 hover:underline">
              {d.common.skip}
            </button>
            {step >= 4 ? (
              <button type="button" onClick={() => finish()} className="btn-pop inline-flex h-12 items-center gap-2 rounded-2xl bg-sun px-5 font-bold text-white">
                {m.seeResults} <ArrowRight className="flip-rtl size-5" aria-hidden />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Q({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{title}</legend>
      {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
      <div className="mt-5 grid gap-2">{children}</div>
    </fieldset>
  );
}

function Results({
  lang,
  intl,
  d,
  a,
  unis,
  onEdit,
}: {
  lang: string;
  intl: string;
  d: MatcherDict;
  a: MatchInput;
  unis: University[];
  onEdit: () => void;
}) {
  const m = d.match;
  const results = useMemo(() => runMatch(unis, a, 15), [unis, a]);
  const bySlug = useMemo(() => new Map(unis.map((u) => [u.slug, u])), [unis]);
  const country = countries.find((c) => c.iso === a.country);
  const cur = country?.currency && fallbackRates[country.currency] ? country.currency : "AED";
  const rate = fallbackRates[cur] ?? 1;
  const cName = a.country ? countryName(a.country, intl) : "";
  const [copied, setCopied] = useState(false);
  const whereLabel = (e: string) => (/^[A-Z]{2}$/.test(e) ? countryName(e, intl) : (d.emirates[e as keyof typeof d.emirates] ?? e));

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/${lang}/parents/report?${encodeAnswers(a)}` : "";
  const resultsUrl = typeof window !== "undefined" ? window.location.href : "";

  const reasonText = (r: Reason) => {
    switch (r.k) {
      case "reasonLevel":
        return fmt(m.reasonLevel, { level: d.levels[r.level] });
      case "reasonSubject":
        return fmt(m.reasonSubject, { subject: d.subjects[r.subject] });
      case "reasonEmirate":
        return fmt(m.reasonEmirate, { emirate: whereLabel(r.emirate) });
      case "reasonMode":
        return fmt(m.reasonMode, { mode: d.modes[r.mode] });
      case "reasonRecognition":
        return fmt(m.reasonRecognition, { country: cName });
      default:
        return m[r.k];
    }
  };
  const watchText = (w: Watch) => {
    switch (w.k) {
      case "watchRecognition":
        return fmt(m.watchRecognition, { country: cName || "—" });
      case "watchMode":
        return fmt(m.watchMode, { mode: d.modes[w.mode] });
      default:
        return m[w.k];
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-4xl font-extrabold">{m.resultsTitle}</h2>
          <p className="mt-1 text-muted">{m.resultsSub}</p>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <a
            href={whatsappLink(`${m.shareParentMsg}\n${shareUrl}`, "")}
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white"
          >
            <Share2 className="size-4" aria-hidden /> {a.who === "parent" ? d.common.shareWhatsApp : m.shareParent}
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(resultsUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              } catch {}
            }}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium ring-1 ring-night/15"
          >
            <Link2 className="size-4" aria-hidden /> {copied ? d.common.copied : d.common.copyLink}
          </button>
          <button type="button" onClick={onEdit} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium ring-1 ring-night/15">
            <Pencil className="size-4" aria-hidden /> {m.editAnswers}
          </button>
        </div>
      </div>

      {results[0] ? <TopMatch r={results[0]} u={bySlug.get(results[0].slug)!} lang={lang} d={d} /> : null}

      {results.length === 0 ? (
        <p className="card p-6 text-muted">{m.noMatches}</p>
      ) : (
        <ol className="grid gap-4 lg:grid-cols-2">
          {results.map((r, i) => {
            const u = bySlug.get(r.slug)!;
            const fee = feeFor(u, a.level);
            return (
              <li key={r.slug} className="card relative flex flex-col p-5">
                <div className="flex items-start gap-4">
                  <ScoreRing value={r.score} rank={i + 1} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <UniLogo name={u.name} logo={media[u.slug]?.logo} website={u.website} initials={badgeText(u)} size="sm" />
                      <KindSticker kind={kindOf(u)} label={d.v2[`kind_${kindOf(u)}`]} />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-muted">{d.emirates[u.emirate]}</p>
                    <h3 className="mt-1 font-display text-lg font-semibold leading-snug">
                      <Link href={`/${lang}/universities/${u.slug}`} className="hover:underline">
                        {u.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm">
                      {fee ? (
                        <>
                          <span className="font-semibold">{money(fee[0], "AED", intl)}</span>
                          {fee[1] !== fee[0] ? <> – {money(fee[1], "AED", intl)}</> : null} {d.common.perYear}
                          {cur !== "AED" ? <span className="block text-muted">≈ {money(fee[0] * rate, cur, intl)}{fee[1] !== fee[0] ? ` – ${money(fee[1] * rate, cur, intl)}` : ""}</span> : null}
                        </>
                      ) : (
                        <span className="text-muted">{d.common.notPublished}</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-sm font-bold text-ok">{m.why}</p>
                    <ul className="space-y-1 text-sm">
                      {r.reasons.slice(0, 5).map((x, j) => (
                        <li key={j} className="flex gap-1.5">
                          {x.k === "reasonFederal" ? <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> : <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />}
                          {reasonText(x)}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {r.watch.length ? (
                    <div>
                      <p className="mb-1.5 text-sm font-bold text-warn">{m.watch}</p>
                      <ul className="space-y-1 text-sm">
                        {r.watch.map((x, j) => (
                          <li key={j} className="flex gap-1.5">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                            {watchText(x)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-night/10 pt-4">
                  <Link href={`/${lang}/universities/${u.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-sun-dark">
                    {d.common.learnMore} <ArrowRight className="flip-rtl size-4" aria-hidden />
                  </Link>
                  <CompareButton slug={u.slug} label={d.common.compare} small />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function ScoreRing({ value, rank }: { value: number; rank: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const color = value >= 75 ? "var(--color-ok)" : value >= 55 ? "var(--color-gold)" : "var(--color-sun)";
  return (
    <div className="relative size-16 shrink-0" aria-label={`#${rank}, ${value}%`}>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="white" stroke="var(--color-sand-200)" strokeWidth="6" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display text-base font-bold">{value}%</span>
      </span>
    </div>
  );
}

function TopMatch({ r, u, lang, d }: { r: { score: number }; u: University; lang: string; d: MatcherDict }) {
  const rank = headlineRank(u.slug, d);
  const hero = media[u.slug]?.hero;
  return (
    <section className="card relative mb-8 overflow-hidden bg-sun text-white" aria-label={d.v2.topMatch}>
      <div className="grid sm:grid-cols-[1fr_auto]">
        <div className="relative p-6 sm:p-8">
          <span className="sticker tilt-l bg-gold text-night">🎉 {d.v2.topMatch}</span>
          <div className="mt-5 flex items-center gap-4">
            <UniLogo name={u.name} logo={media[u.slug]?.logo} website={u.website} initials={badgeText(u)} size="lg" />
            <div>
              <p className="font-display text-5xl font-extrabold leading-none sm:text-6xl" aria-label={fmt(d.match.matchScore, { n: r.score })}>{r.score}%</p>
            </div>
          </div>
          <h3 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{u.name}</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            <KindSticker kind={kindOf(u)} label={d.v2[`kind_${kindOf(u)}`]} />
            {rank ? <span className="sticker bg-gold text-night">🏆 {rank.label} {rank.value}</span> : null}
            <span className="sticker bg-white text-night">📍 {d.emirates[u.emirate]}</span>
          </div>
          <Link href={`/${lang}/universities/${u.slug}`} className="btn-pop mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-5 font-bold text-night">
            {d.common.learnMore} <ArrowRight className="flip-rtl size-5" aria-hidden />
          </Link>
        </div>
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero} alt="" referrerPolicy="no-referrer" className="hidden h-full max-h-96 w-80 border-s-2 border-night object-cover sm:block" onError={(e) => (e.currentTarget.style.display = "none")} />
        ) : null}
      </div>
    </section>
  );
}
