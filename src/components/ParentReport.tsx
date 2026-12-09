"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Printer, ShieldCheck, Wallet, GraduationCap, Plane } from "lucide-react";
import type { University } from "@/data/types";
import { decodeAnswers, runMatch, feeFor } from "@/lib/match";
import { estimateCost } from "@/lib/cost";
import { countries, countryName, fallbackRates } from "@/data/countries";
import { recognitionOutlook } from "@/data/recognition";
import { fmt, money } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

type D = Pick<Dict, "report" | "levels" | "subjects" | "emirates" | "types" | "common" | "rec" | "uni">;

export function ParentReport({ lang, intl, unis, d }: { lang: string; intl: string; unis: University[]; d: D }) {
  const sp = useSearchParams();
  const a = useMemo(() => decodeAnswers(new URLSearchParams(sp?.toString() || "")), [sp]);
  if (!a) {
    return (
      <div className="card p-8 text-center">
        <p className="text-muted">{d.report.empty}</p>
        <Link href={`/${lang}/match?who=parent`} className="mt-4 inline-flex h-11 items-center rounded-xl bg-sun px-5 font-semibold text-white">
          {d.report.startAsParent}
        </Link>
      </div>
    );
  }
  const top = runMatch(unis, a, 3);
  const cur = countries.find((c) => c.iso === a.country)?.currency ?? "USD";
  const rate = fallbackRates[cur] ?? fallbackRates.USD;
  const cName = countryName(a.country, intl);
  const r = d.report;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex justify-end">
        <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-night px-4 text-sm font-semibold text-white">
          <Printer className="size-4" aria-hidden /> {d.common.print}
        </button>
      </div>
      <article className="card space-y-6 p-6 sm:p-8">
        <header className="border-b border-night/10 pb-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-sun-dark">Dalil · {r.title}</p>
          <h2 className="mt-1 font-display text-2xl font-bold">{fmt(r.preparedFor, { country: cName })}</h2>
          <p className="mt-1 text-muted">
            {fmt(r.studying, { level: d.levels[a.level], subject: a.subject !== "any" ? ` · ${d.subjects[a.subject]}` : "" })}
          </p>
        </header>

        <section>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><GraduationCap className="size-5 text-palm" aria-hidden /> {r.top}</h3>
          <ol className="mt-3 space-y-3">
            {top.map((m, i) => {
              const u = unis.find((x) => x.slug === m.slug)!;
              const f = feeFor(u, a.level);
              const cost = estimateCost({ tuition: f ? (f[0] + f[1]) / 2 : 60000, emirate: u.emirate, housing: u.housing?.onCampus ? "campus" : "shared", lifestyle: "comfy", scholarshipPct: 0, campusHousingMonthly: u.housing?.fromAEDMonth });
              const rec = recognitionOutlook(u, a.country).status;
              return (
                <li key={u.slug} className="rounded-2xl bg-sand-50 p-4 ring-1 ring-night/5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold">{i + 1}. {u.name}</p>
                    <span className="shrink-0 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-bold text-ok">{m.score}%</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{d.types[u.type]} · {d.emirates[u.emirate]}</p>
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-muted">{d.uni.accreditation}</dt>
                      <dd className="font-medium">{u.authority ? `${u.authority} ✓` : u.regulators.mohesr ? "MoHESR ✓" : u.regulators.khda ? "KHDA" : u.regulators.local}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">{d.rec.pickCountry}: {cName}</dt>
                      <dd className="font-medium">{rec === "strong" ? d.rec.statusStrong : rec === "check" ? d.rec.statusCheck : d.rec.statusCaution}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">{r.costTitle}</dt>
                      <dd className="font-medium">{money(cost.total * rate, cur, intl)}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-xs text-muted">{fmt(r.costBody, { emirate: "" }).replace(" .", ".")}</p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-ok-soft/60 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-ok"><ShieldCheck className="size-5" aria-hidden /> {r.safetyTitle}</h3>
            <p className="mt-1 text-sm">{r.safetyBody}</p>
          </div>
          <div className="rounded-2xl bg-palm-soft/60 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-palm"><Plane className="size-5" aria-hidden /> {r.outcomesTitle}</h3>
            <p className="mt-1 text-sm">{r.outcomesBody}</p>
          </div>
        </section>
        <footer className="flex items-center gap-2 border-t border-night/10 pt-4 text-xs text-muted">
          <Wallet className="size-4" aria-hidden /> {d.common.dataNote}
        </footer>
      </article>
    </div>
  );
}
