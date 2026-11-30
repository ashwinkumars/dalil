"use client";

import { useState } from "react";
import { ShieldCheck, AlertTriangle, Info, ExternalLink } from "lucide-react";
import { countries, countryName, flag } from "@/data/countries";
import { recognitionOutlook, recognitionRules, pick, pickList } from "@/data/recognition";
import type { University } from "@/data/types";
import type { Dict } from "@/i18n/dictionaries";

export function RecognitionWidget({
  lang,
  intl,
  d,
  unis,
  fixedUni,
  defaultIso = "",
}: {
  lang: string;
  intl: string;
  d: Dict["rec"] & { chooseCountry: string; anyUni: string };
  unis?: University[];
  fixedUni?: University;
  defaultIso?: string;
}) {
  const [iso, setIso] = useState(defaultIso);
  const [slug, setSlug] = useState(fixedUni?.slug ?? "");
  const u = fixedUni ?? unis?.find((x) => x.slug === slug);
  const rule = recognitionRules.find((r) => r.iso === iso);
  const outlook = u && iso ? recognitionOutlook(u, iso).status : null;
  const tone =
    outlook === "strong"
      ? { cls: "bg-ok-soft text-ok", Icon: ShieldCheck, label: d.statusStrong }
      : outlook === "check"
        ? { cls: "bg-warn-soft text-warn", Icon: Info, label: d.statusCheck }
        : { cls: "bg-risk-soft text-risk", Icon: AlertTriangle, label: d.statusCaution };
  const opts = countries.filter((c) => recognitionRules.some((r) => r.iso === c.iso));

  return (
    <div className="card p-5 sm:p-6">
      <div className={`grid gap-3 ${fixedUni ? "" : "sm:grid-cols-2"}`}>
        <label className="grid gap-1 text-sm font-medium">
          {d.pickCountry}
          <select className="h-12 rounded-xl border border-night/15 bg-white px-3 text-base" value={iso} onChange={(e) => setIso(e.target.value)}>
            <option value="">{d.chooseCountry}</option>
            {opts.map((c) => (
              <option key={c.iso} value={c.iso}>
                {flag(c.iso)} {countryName(c.iso, intl)}
              </option>
            ))}
          </select>
        </label>
        {!fixedUni && unis ? (
          <label className="grid gap-1 text-sm font-medium">
            {d.pickUni}
            <select className="h-12 rounded-xl border border-night/15 bg-white px-3 text-base" value={slug} onChange={(e) => setSlug(e.target.value)}>
              <option value="">{d.anyUni}</option>
              {unis.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {outlook ? (
        <div className={`mt-4 flex items-center gap-3 rounded-2xl p-4 ${tone.cls}`} role="status">
          <tone.Icon className="size-6 shrink-0" aria-hidden />
          <p className="font-display text-lg font-semibold">{tone.label}</p>
        </div>
      ) : null}

      {rule ? (
        <div className="mt-4 space-y-4 text-sm leading-relaxed">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{d.authority}</p>
            <p className="mt-1 font-medium">{pick(rule.authority, lang)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{d.process}</p>
            <p className="mt-1">{pick(rule.process, lang)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{d.conditions}</p>
            <ul className="mt-1 list-disc space-y-1 ps-5">
              {pickList(rule.points, lang).map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <a href={rule.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 font-semibold text-palm hover:underline">
            {d.officialSource} <ExternalLink className="size-4" aria-hidden />
          </a>
          <p className="text-xs text-muted">{d.disclaimer}</p>
        </div>
      ) : null}
    </div>
  );
}
