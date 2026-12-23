"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { CountryId, Level, RegionId, University } from "@/data/types";
import { gulf, cOf, curOf, countryById, countryOfRegion } from "@/data/countries-gcc";
import { estimateCost, regionCost, type HousingType, type Lifestyle } from "@/lib/cost";
import { feeFor } from "@/lib/match";
import { fallbackRates, displayCurrencies, countries } from "@/data/countries";
import { regionName } from "@/lib/geo";
import { fmt, money } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

type D = { cost: Dict["cost"]; levels: Dict["levels"]; emirates: Dict["emirates"]; common: Dict["common"]; v4: Dict["v4"]; v5: Dict["v5"]; region: string };
const LEVELS: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const YEARS: Record<Level, number> = { foundation: 1, diploma: 2, bachelor: 4, master: 2, mba: 1, phd: 4 };
const FIELD = "h-13 w-full rounded-xl border-2 border-night bg-white px-3 text-base font-medium disabled:opacity-40";

export function CostCalculator({ unis, d, intl, lang }: { unis: University[]; d: D; intl: string; lang: string }) {
  const sp = useSearchParams();
  const v = d.v5;
  const c = d.cost;
  const first = unis.find((u) => u.slug === sp?.get("u"));
  const pc = sp?.get("country") as CountryId | null;
  const [country, setCountry] = useState<CountryId>(first ? cOf(first) : pc && gulf.some((g) => g.id === pc) ? pc : "AE");
  const [region, setRegion] = useState<RegionId>(first?.emirate ?? countryById(country).regions[0]);
  const [slug, setSlug] = useState(first?.slug ?? "");
  const uni = unis.find((u) => u.slug === slug);
  const [level, setLevel] = useState<Level>(first ? (first.levels.includes("bachelor") ? "bachelor" : first.levels[0]) : "bachelor");
  const [prog, setProg] = useState("");
  const [tuition, setTuition] = useState<number | null>(() => { const f = first && feeFor(first, first.levels.includes("bachelor") ? "bachelor" : first.levels[0]); return f ? Math.round((f[0] + f[1]) / 2) : null; });
  const [housing, setHousing] = useState<HousingType>("shared");
  const [lifestyle, setLifestyle] = useState<Lifestyle>("comfy");
  const [schol, setSchol] = useState(0);
  const [years, setYears] = useState(YEARS[level]);
  const [cur, setCur] = useState(() => {
    const x = countries.find((k) => k.iso === sp?.get("c"));
    return x?.currency && fallbackRates[x.currency] ? x.currency : ({ hi: "INR", ur: "PKR", ru: "RUB", zh: "CNY", fr: "EUR" } as Record<string, string>)[lang] ?? "USD";
  });
  const [rates, setRates] = useState<Record<string, number>>(fallbackRates);
  const [asOf, setAsOf] = useState("");
  useEffect(() => {
    let alive = true;
    fetch("/api/rates").then((r) => r.json()).then((j) => { if (alive && j?.rates) { setRates(j.rates); setAsOf(j.asOf); } }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const here = useMemo(() => unis.filter((u) => cOf(u) === country), [unis, country]);
  const regions = countryById(country).regions.filter((r) => here.some((u) => u.emirate === r));
  const inRegion = here.filter((u) => u.emirate === region && u.levels.includes(level));
  /** Typical published tuition for this level in the country: the median, shown when a university is not chosen or hasn't published fees */
  const typical = useMemo(() => {
    const x = here.map((u) => feeFor(u, level)).filter(Boolean).map((f) => (f![0] + f![1]) / 2).sort((a, b) => a - b);
    return x.length ? { v: Math.round(x[Math.floor(x.length / 2)]), n: x.length } : null;
  }, [here, level]);
  const fee = uni ? feeFor(uni, level) : undefined;
  const progs = (uni?.progNames ?? []).map((p) => p.split("|")).filter(([l]) => l === level);
  const used = tuition ?? typical?.v ?? 0;

  const choose = (u: University | undefined, lv: Level) => {
    const f = u && feeFor(u, lv);
    setTuition(f ? Math.round((f[0] + f[1]) / 2) : null);
    setProg("");
    if (u?.housing?.onCampus) setHousing("campus");
  };
  const onCountry = (x: CountryId) => {
    setCountry(x);
    const list = unis.filter((u) => cOf(u) === x);
    setRegion(countryById(x).regions.filter((r) => list.some((u) => u.emirate === r))[0]);
    setSlug("");
    setTuition(null);
    if (housing === "campus") setHousing("shared");
  };

  const b = useMemo(() => estimateCost({ tuition: used, emirate: region, housing, lifestyle, scholarshipPct: schol, campusHousingMonthly: uni?.housing?.fromAEDMonth }), [used, region, housing, lifestyle, schol, uni]);
  const rc = regionCost(region);
  const rate = rates[cur] ?? 1;
  const rows: [string, number | null][] = [
    [c.tuition, b.tuition - b.scholarship],
    [c.housing, b.housing],
    [c.living, b.living],
    [c.transport, b.transport],
    [v.k_visa, housing === "family" ? 0 : rc.visa],
    [c.insurance, rc.insurance],
  ];
  const max = Math.max(...rows.map((r) => r[1] ?? 0), 1);
  const others = useMemo(
    () => gulf.map((g) => ({ g, t: estimateCost({ tuition: 0, emirate: g.regions[0], housing: housing === "campus" ? "shared" : housing, lifestyle, scholarshipPct: 0 }).total })).sort((a, z) => a.t - z.t),
    [housing, lifestyle],
  );
  const oMax = Math.max(...others.map((o) => o.t));
  const seg = (on: boolean) => `min-h-12 rounded-xl border-2 border-night px-2 text-sm font-bold leading-tight ${on ? "bg-gold" : "bg-white"}`;
  const label = "grid gap-1.5 text-sm font-bold";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px]">
      <div className="card grid gap-5 p-4 sm:p-6">
        <label className={label}>
          <span>1. {d.v4.country}</span>
          <select className={FIELD} value={country} onChange={(e) => onCountry(e.target.value as CountryId)}>
            {gulf.map((g) => <option key={g.id} value={g.id}>{g.emoji} {regionName(g.id, intl)}</option>)}
          </select>
        </label>
        {regions.length > 1 ? (
          <label className={label}>
            <span>2. {d.region}</span>
            <select className={FIELD} value={region} onChange={(e) => { setRegion(e.target.value as RegionId); setSlug(""); setTuition(null); }}>
              {regions.map((r) => <option key={r} value={r}>{d.emirates[r]} ({here.filter((u) => u.emirate === r).length})</option>)}
            </select>
          </label>
        ) : null}
        <label className={label}>
          <span>{regions.length > 1 ? 3 : 2}. {c.university}</span>
          <select
            className={FIELD}
            value={slug}
            onChange={(e) => { setSlug(e.target.value); choose(unis.find((u) => u.slug === e.target.value), level); }}
          >
            <option value="">{v.k_noUni}</option>
            {inRegion.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className={label}>
            {c.level}
            <select className={FIELD} value={level} onChange={(e) => { const l = e.target.value as Level; setLevel(l); setYears(YEARS[l]); choose(uni, l); }}>
              {(uni ? uni.levels : LEVELS).map((l) => <option key={l} value={l}>{d.levels[l]}</option>)}
            </select>
          </label>
          {progs.length ? (
            <label className={label}>
              {d.v5.k_program}
              <select className={FIELD} value={prog} onChange={(e) => setProg(e.target.value)}>
                <option value="">{v.k_anyProgram}</option>
                {progs.map(([, , n], i) => <option key={i} value={n}>{n}</option>)}
              </select>
            </label>
          ) : null}
        </div>

        <label className={label}>
          {c.tuition} ({d.common.aed} {d.common.perYear})
          <input type="number" inputMode="numeric" min={0} step={500} className={FIELD} value={tuition ?? typical?.v ?? ""} onChange={(e) => setTuition(e.target.value === "" ? null : Math.max(0, Number(e.target.value) || 0))} dir="ltr" />
          <span className="text-xs font-medium text-muted">
            {fee
              ? `${v.k_feeOfficial}: ${money(uni!.fees![(level === "mba" && !uni!.fees!.mba ? "master" : level)]![0], curOf(uni!), intl)}${fee[0] !== fee[1] ? ` – ${money(uni!.fees![(level === "mba" && !uni!.fees!.mba ? "master" : level)]![1], curOf(uni!), intl)}` : ""}`
              : tuition !== null
                ? v.k_feeYours
                : typical
                  ? fmt(uni ? v.k_feeMissing : v.k_feeTypical, { n: typical.n, country: regionName(country, intl) })
                  : v.k_feeNone}
          </span>
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm font-bold">{c.housingType}</legend>
          <div className="grid grid-cols-2 gap-2">
            {([["campus", c.h_campus], ["shared", c.h_shared], ["studio", v.k_oneBed], ["family", v.k_family]] as [HousingType, string][]).map(([k, l]) => (
              <button key={k} type="button" className={seg(housing === k)} onClick={() => setHousing(k)} aria-pressed={housing === k}>{l}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-sm font-bold">{c.lifestyle}</legend>
          <div className="grid grid-cols-3 gap-2">
            {([["lean", c.l_lean], ["comfy", c.l_comfy], ["free", c.l_free]] as [Lifestyle, string][]).map(([k, l]) => (
              <button key={k} type="button" className={seg(lifestyle === k)} onClick={() => setLifestyle(k)} aria-pressed={lifestyle === k}>{l}</button>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className={label}>
            {c.scholarshipPct}: {schol}%
            <input type="range" min={0} max={100} step={5} value={schol} onChange={(e) => setSchol(Number(e.target.value))} className="h-10 accent-[var(--color-sun)]" />
          </label>
          <label className={label}>
            {fmt(c.totalProgram, { n: years })}
            <input type="range" min={1} max={6} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className="h-10 accent-[var(--color-palm)]" />
          </label>
        </div>
      </div>

      <div className="grid content-start gap-6 lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden">
          <div className="bg-night p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-sand-200">{c.total}</p>
              <label className="flex items-center gap-2 text-xs text-sand-200">
                {c.currency}
                <select value={cur} onChange={(e) => setCur(e.target.value)} className="h-11 rounded-lg bg-white/10 px-2 text-sm font-bold text-white">
                  {displayCurrencies.map((k) => <option key={k} value={k} className="text-night">{k}</option>)}
                </select>
              </label>
            </div>
            <p className="mt-1 font-display text-4xl font-extrabold tabular-nums" aria-live="polite">{money(b.total * rate, cur, intl)}</p>
            <p className="mt-1 text-sm text-sand-200 tabular-nums">
              {money(b.total / countryById(country).aedPer, countryById(country).currency, intl)} · {fmt(c.totalProgram, { n: years })}: <b className="text-white">{money(b.total * rate * years, cur, intl)}</b>
            </p>
          </div>
          <ul className="grid gap-3 p-5">
            {rows.map(([l, n]) => (
              <li key={l}>
                <div className="flex justify-between text-sm">
                  <span>{l}</span>
                  <span className="font-bold tabular-nums">{n === null ? <span className="font-medium text-muted">{v.k_askUni}</span> : money(n * rate, cur, intl)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-sand-100">
                  <div className="h-full rounded-full bg-sun" style={{ width: `${((n ?? 0) / max) * 100}%` }} />
                </div>
              </li>
            ))}
            {b.scholarship ? <li className="flex justify-between text-sm font-bold text-ok"><span>{c.scholarship}</span><span className="tabular-nums">− {money(b.scholarship * rate, cur, intl)}</span></li> : null}
          </ul>
          <p className="px-5 pb-5 text-xs text-muted">
            {rc.proxy ? `${fmt(v.k_proxy, { city: rc.city })} ` : ""}
            {v.k_assume}
            {cur !== "AED" ? <span dir="ltr"> {fmt(c.rateNote, { rate: rate.toLocaleString(intl, { maximumFractionDigits: 4 }), cur })}{asOf ? ` · ${asOf.slice(0, 16)}` : ""}</span> : null}
          </p>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg font-extrabold">{v.k_compare}</h2>
          <p className="mt-1 text-xs text-muted">{v.k_compareSub}</p>
          <ul className="mt-3 grid gap-2.5">
            {others.map(({ g, t }) => (
              <li key={g.id}>
                <button type="button" onClick={() => onCountry(g.id)} className="block w-full text-start">
                  <span className="flex justify-between text-sm"><span className={g.id === countryOfRegion(region) ? "font-extrabold" : "font-medium"}>{g.emoji} {regionName(g.id, intl)}</span><span className="font-bold tabular-nums">{money(t * rate, cur, intl)}</span></span>
                  <span className="mt-1 block h-2 overflow-hidden rounded-full bg-sand-100"><span className={`block h-full rounded-full ${g.id === country ? "bg-sun" : "bg-electric"}`} style={{ width: `${(t / oMax) * 100}%` }} /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
