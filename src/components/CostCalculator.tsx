"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { RegionId, Level, University } from "@/data/types";
import { gulf } from "@/data/countries-gcc";
import { gulfCost } from "@/data/gulf-cost";
import { estimateCost, type HousingType, type Lifestyle } from "@/lib/cost";
import { feeFor } from "@/lib/match";
import { fallbackRates, displayCurrencies, countries } from "@/data/countries";
import { fmt, money } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

type D = { cost: Dict["cost"]; levels: Dict["levels"]; emirates: Dict["emirates"]; common: Dict["common"] };

const LEVELS: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const DEFAULT_YEARS: Record<Level, number> = { foundation: 1, diploma: 2, bachelor: 4, master: 2, mba: 1, phd: 4 };

export function CostCalculator({ unis, d, intl, lang }: { unis: University[]; d: D; intl: string; lang: string }) {
  const countryLabel = (id: string) => {
    try {
      return new Intl.DisplayNames([intl], { type: "region" }).of(id) ?? id;
    } catch {
      return id;
    }
  };
  const sp = useSearchParams();
  const [slug, setSlug] = useState(sp?.get("u") ?? "");
  const uni = unis.find((u) => u.slug === slug);
  const [level, setLevel] = useState<Level>(() => (uni?.levels.includes("bachelor") ? "bachelor" : uni?.levels[0]) ?? "bachelor");
  const [emirate, setEmirate] = useState<RegionId>(uni?.emirate ?? "dubai");
  const fee = uni ? feeFor(uni, level) : undefined;
  const [tuition, setTuition] = useState<number>(fee ? Math.round((fee[0] + fee[1]) / 2) : 60000);
  const [housing, setHousing] = useState<HousingType>(uni?.housing?.onCampus ? "campus" : "shared");
  const [lifestyle, setLifestyle] = useState<Lifestyle>("comfy");
  const [schol, setSchol] = useState(0);
  const [years, setYears] = useState(DEFAULT_YEARS[level]);
  const [cur, setCur] = useState(() => {
    const c = countries.find((x) => x.iso === sp?.get("c"));
    return c?.currency && fallbackRates[c.currency] ? c.currency : lang === "hi" ? "INR" : lang === "ur" ? "PKR" : lang === "ru" ? "RUB" : lang === "zh" ? "CNY" : lang === "fr" ? "EUR" : "USD";
  });
  const [rates, setRates] = useState<Record<string, number>>(fallbackRates);
  const [asOf, setAsOf] = useState<string>("");

  useEffect(() => {
    let alive = true;
    fetch("/api/rates")
      .then((r) => r.json())
      .then((j) => {
        if (alive && j?.rates) {
          setRates(j.rates);
          setAsOf(j.asOf);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // When university or level changes, sync tuition/emirate/years
  const syncFromUni = (u: University | undefined, lv: Level) => {
    if (!u) return;
    setEmirate(u.emirate);
    const f = feeFor(u, lv);
    if (f) setTuition(Math.round((f[0] + f[1]) / 2));
    if (u.housing?.onCampus) setHousing("campus");
  };

  const b = useMemo(
    () => estimateCost({ tuition, emirate, housing, lifestyle, scholarshipPct: schol, campusHousingMonthly: uni?.housing?.fromAEDMonth }),
    [tuition, emirate, housing, lifestyle, schol, uni],
  );
  const rate = rates[cur] ?? 1;
  const c = d.cost;
  const rows: [string, number][] = [
    [c.tuition, b.tuition - b.scholarship],
    [c.housing, b.housing],
    [c.living, b.living],
    [c.transport, b.transport],
    [c.visa, b.visa],
    [c.insurance, b.insurance],
  ];
  const max = Math.max(...rows.map((r) => r[1]), 1);
  const field = "h-12 w-full rounded-xl border border-night/15 bg-white px-3 text-base";
  const seg = (on: boolean) => `h-11 flex-1 rounded-lg px-2 text-sm font-medium transition ${on ? "bg-night text-white" : "text-night/70 hover:bg-white"}`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px]">
      <div className="card space-y-5 p-5 sm:p-6">
        <label className="grid gap-1 text-sm font-medium">
          {c.university}
          <select
            className={field}
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              const u = unis.find((x) => x.slug === e.target.value);
              const lv = u && !u.levels.includes(level) ? u.levels[0] : level;
              if (lv !== level) {
                setLevel(lv);
                setYears(DEFAULT_YEARS[lv]);
              }
              syncFromUni(u, lv);
            }}
          >
            <option value="">{c.anyUni}</option>
            {unis.map((u) => (
              <option key={u.slug} value={u.slug}>
                {u.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            {c.level}
            <select
              className={field}
              value={level}
              onChange={(e) => {
                const lv = e.target.value as Level;
                setLevel(lv);
                setYears(DEFAULT_YEARS[lv]);
                syncFromUni(uni, lv);
              }}
            >
              {(uni ? uni.levels : LEVELS).map((l) => (
                <option key={l} value={l}>
                  {d.levels[l]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {c.emirate}
            <select className={field} value={emirate} onChange={(e) => setEmirate(e.target.value as RegionId)} disabled={!!uni}>
              {gulf.filter((g) => g.id === "AE" || gulfCost[g.id as Exclude<typeof g.id, "AE">].sources.length > 0 || g.regions.includes(emirate)).map((g) => (
                <optgroup key={g.id} label={`${g.emoji} ${countryLabel(g.id)}`}>
                  {g.regions.map((k) => (
                    <option key={k} value={k}>
                      {d.emirates[k]}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1 text-sm font-medium">
          {c.tuition} ({d.common.aed} {d.common.perYear})
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            className={field}
            value={tuition}
            onChange={(e) => setTuition(Math.max(0, Number(e.target.value) || 0))}
            dir="ltr"
          />
          {uni && !fee ? <span className="text-xs font-normal text-warn">{d.common.notPublished}</span> : null}
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{c.housingType}</legend>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-sand-100 p-1 sm:grid-cols-4">
            {(
              [
                ["campus", c.h_campus],
                ["shared", c.h_shared],
                ["studio", c.h_studio],
                ["family", c.h_family],
              ] as [HousingType, string][]
            ).map(([k, label]) => (
              <button key={k} type="button" className={seg(housing === k)} onClick={() => setHousing(k)} aria-pressed={housing === k}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{c.lifestyle}</legend>
          <div className="flex gap-1 rounded-xl bg-sand-100 p-1">
            {(
              [
                ["lean", c.l_lean],
                ["comfy", c.l_comfy],
                ["free", c.l_free],
              ] as [Lifestyle, string][]
            ).map(([k, label]) => (
              <button key={k} type="button" className={seg(lifestyle === k)} onClick={() => setLifestyle(k)} aria-pressed={lifestyle === k}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="grid gap-1 text-sm font-medium">
          {c.scholarshipPct}: <span className="font-display text-lg">{schol}%</span>
          <input type="range" min={0} max={100} step={5} value={schol} onChange={(e) => setSchol(Number(e.target.value))} className="accent-[var(--color-sun)]" />
        </label>

        <label className="grid gap-1 text-sm font-medium">
          {fmt(c.totalProgram, { n: years })}
          <input type="range" min={1} max={6} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className="accent-[var(--color-palm)]" />
        </label>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-[var(--radius-card)] bg-night text-white shadow-[var(--shadow-lift)]">
          <div className="p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-sand-200">{c.total}</p>
              <label className="flex items-center gap-1.5 text-xs text-sand-200">
                {c.currency}
                <select value={cur} onChange={(e) => setCur(e.target.value)} className="h-9 rounded-lg bg-white/10 px-2 text-sm text-white">
                  {displayCurrencies.map((k) => (
                    <option key={k} value={k} className="text-night">
                      {k}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="mt-2 font-display text-4xl font-bold tabular-nums" aria-live="polite">
              {money(b.total * rate, cur, intl)}
            </p>
            {cur !== "AED" ? <p className="mt-1 text-sm text-sand-200 tabular-nums">{money(b.total, "AED", intl)}</p> : null}
            <p className="mt-4 rounded-xl bg-white/10 p-3 text-sm">
              {fmt(c.totalProgram, { n: years })}: <span className="font-semibold tabular-nums">{money(b.total * rate * years, cur, intl)}</span>
            </p>
          </div>
          <div className="bg-white p-6 text-night">
            <p className="mb-3 text-sm font-semibold">{c.breakdown}</p>
            <ul className="space-y-3">
              {rows.map(([label, v]) => (
                <li key={label}>
                  <div className="flex justify-between text-sm">
                    <span>{label}</span>
                    <span className="font-medium tabular-nums">{money(v * rate, cur, intl)}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-sun" style={{ width: `${(v / max) * 100}%` }} />
                  </div>
                </li>
              ))}
              {b.scholarship ? (
                <li className="flex justify-between text-sm text-ok">
                  <span>{c.scholarship}</span>
                  <span className="tabular-nums">− {money(b.scholarship * rate, cur, intl)}</span>
                </li>
              ) : null}
            </ul>
            <p className="mt-4 text-xs text-muted">{c.assumptions}</p>
            {cur !== "AED" ? (
              <p className="mt-1 text-xs text-muted" dir="ltr">
                {fmt(c.rateNote, { rate: rate.toLocaleString(intl, { maximumFractionDigits: 4 }), cur })}
                {asOf ? ` · ${asOf.slice(0, 16)}` : ""}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
