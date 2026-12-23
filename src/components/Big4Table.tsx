"use client";

import { useEffect, useState } from "react";
import { fallbackRates } from "@/data/countries";

export interface B4Col { id: string; name: string; flag: string; cur: string; rows: { v?: [number, number?]; text?: string; note?: string; src?: string }[] }

/** One card per topic; inside it, the Gulf country first and then the four others. Readable on a phone without sideways scrolling. */
export function Big4Table({ labels, cols, intl, approx, source }: { labels: string[]; cols: B4Col[]; intl: string; approx: string; source: string }) {
  const [rates, setRates] = useState<Record<string, number>>(fallbackRates);
  useEffect(() => {
    let on = true;
    fetch("/api/rates").then((r) => r.json()).then((j) => on && j?.rates && setRates(j.rates)).catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  const f = (n: number, c: string) => new Intl.NumberFormat(intl, { style: "currency", currency: c, maximumFractionDigits: 0, currencyDisplay: "code" }).format(n);
  const usd = (n: number, c: string) => (rates[c] && rates.USD ? Math.round(((n / rates[c]) * rates.USD) / 100) * 100 : null);
  const range = (v: [number, number?], c: string) => `${f(v[0], c)}${v[1] && v[1] !== v[0] ? ` – ${f(v[1], c)}` : ""}`;
  return (
    <div className="grid gap-4">
      {labels.map((l, i) => (
        <section key={l} className="card overflow-hidden">
          <h3 className="border-b-2 border-night bg-sand-100 p-3 font-display text-lg font-bold">{l}</h3>
          <ul className="grid lg:grid-cols-5">
            {cols.map((c, n) => {
              const r = c.rows[i];
              const lo = r.v ? usd(r.v[0], c.cur) : null;
              const hi = r.v?.[1] ? usd(r.v[1], c.cur) : null;
              return (
                <li key={c.id} className={`border-b border-night/10 p-3 text-sm last:border-0 lg:border-b-0 lg:border-e ${n === 0 ? "bg-gold/25" : ""}`}>
                  <p className="font-bold"><span aria-hidden>{c.flag}</span> {c.name}</p>
                  {r.v ? (
                    <p className="mt-0.5" dir="ltr">
                      <span className="font-display text-base font-extrabold">{range(r.v, c.cur)}</span>
                      {lo && c.cur !== "USD" ? <span className="block text-xs text-muted">{approx} {f(lo, "USD")}{hi && hi !== lo ? ` – ${f(hi, "USD")}` : ""}</span> : null}
                    </p>
                  ) : null}
                  {r.text ? <p className="mt-0.5">{r.text}</p> : null}
                  {r.note ? <p className="mt-0.5 text-xs text-muted">{r.note}</p> : null}
                  {r.src ? <a href={r.src} target="_blank" rel="noopener nofollow" className="mt-1 inline-flex min-h-6 items-center text-xs font-bold text-palm underline">{source}</a> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
