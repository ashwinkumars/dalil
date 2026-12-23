import type { Dict } from "@/i18n/dictionaries";
import type { Lender } from "@/data/loans";

export function LenderCard({ l, t }: { l: Lender; t: Dict["r2"] }) {
  const s = { yes: ["bg-ok-soft text-ok", `✓ ${t.loYes}`], ask: ["bg-warn-soft text-warn", `? ${t.loAsk}`], no: ["bg-risk-soft text-risk", `✕ ${t.loNo}`] }[l.gulf];
  return (
    <li className="card grid content-start gap-2 p-5">
      <span className={`justify-self-start rounded-full px-3 py-1 text-xs font-bold ${s[0]}`}>{s[1]}</span>
      <h3 className="font-display text-lg font-bold leading-tight" lang="en">{l.name}</h3>
      {l.amount ? <p className="font-semibold" lang="en">{l.amount}</p> : null}
      <p className="text-sm text-night/80" lang="en">{l.terms}</p>
      <a href={l.url} target="_blank" rel="noopener nofollow" className="inline-flex min-h-11 items-center font-bold text-palm underline">{t.loOpen} ↗</a>
    </li>
  );
}

export function LoanHow({ t }: { t: Dict["r2"] }) {
  return (
    <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-extrabold">{t.loHow}</h2>
        <ol className="mt-3 list-decimal space-y-2 ps-5">{[t.lo1, t.lo2, t.lo3, t.lo4, t.lo5, t.lo6].map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-extrabold">{t.loDocs}</h2>
        <ul className="mt-3 list-disc space-y-2 ps-5">{[t.ld1, t.ld2, t.ld3, t.ld4, t.ld5, t.ld6].map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <p className="rounded-2xl bg-risk-soft p-4 font-semibold text-risk lg:col-span-2">⚠️ {t.loWarn}</p>
    </div>
  );
}
