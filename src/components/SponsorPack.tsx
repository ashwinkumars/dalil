"use client";

import { useState } from "react";

type L = Record<string, string>;
const inp = "h-13 w-full rounded-xl border-2 border-night/20 bg-white px-3.5 text-base font-normal";

export function SponsorPack({ t, intl, copied }: { t: L; intl: string; copied: string }) {
  const [v, setV] = useState({ name: "", manager: "", company: "", role: "", course: "", uni: "", years: "2", fee: "90000", cur: "AED", share: 50, mode: "evening", gain: "", stay: "2" });
  const [ok, setOk] = useState(false);
  const [edited, setEdited] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => { setEdited(null); setV({ ...v, [k]: k === "share" ? Number(e.target.value) : e.target.value }); };
  const fee = Math.max(0, Number(v.fee.replace(/[^\d.]/g, "")) || 0);
  const years = Math.max(0.5, Number(v.years) || 1);
  const they = Math.round((fee * v.share) / 100);
  const m = (n: number, loc = intl) => new Intl.NumberFormat(loc, { style: "currency", currency: v.cur, maximumFractionDigits: 0, currencyDisplay: "code" }).format(n);
  const e = (n: number) => m(n, "en");
  const f = (x: string, d: string) => x.trim() || `[${d}]`;
  const mode = { evening: "Classes are in the evening or at weekends, so my working hours stay the same.", online: "Most of the course is online and I will study outside working hours.", full: "The course is full time, so I would like to discuss leave and how my work would be covered." }[v.mode];
  const stay = Number(v.stay) || 0;
  const letter = `Dear ${f(v.manager, "manager's name")},

I would like to ask ${f(v.company, "company")} to support my studies: ${f(v.course, "course")} at ${f(v.uni, "university")}, over ${v.years || "?"} years.

What the company gains
${f(v.gain, "One or two specific results, such as work you could bring in-house")}.

Cost
Tuition for the whole course is ${e(fee)}. I am asking the company to pay ${v.share}%, which is ${e(they)}, or about ${e(Math.round(they / years))} for each year of study. I would pay the remaining ${e(fee - they)}.

Effect on my work
${mode}

My commitment
${stay ? `I am happy to stay with the company for ${stay} ${stay === 1 ? "year" : "years"} after I finish. If I left earlier, I would repay a share that falls each month.` : "I am happy to agree terms that are fair to both sides."} I can also share my grades every term.

I have attached the course details, fee breakdown and timetable. Could we take 20 minutes to go through it?

Kind regards,
${f(v.name, "your name")}
${f(v.role, "job title")}`;
  const text = edited ?? letter;
  const field = (k: keyof typeof v, label: string, p: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label className="grid gap-1 text-sm font-bold">{label}<input className={inp} value={String(v[k])} onChange={set(k)} maxLength={150} {...p} /></label>;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="card no-print grid content-start gap-3 p-4 sm:p-6">
        <h2 className="font-display text-2xl font-extrabold">{t.sp1}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {field("name", t.spName, { autoComplete: "name" })}
          {field("role", t.spRole)}
          {field("company", t.spCompany, { autoComplete: "organization" })}
          {field("manager", t.spManager)}
        </div>
        {field("course", t.spCourse)}
        {field("uni", t.spUni)}
        <div className="grid grid-cols-3 gap-3">
          {field("fee", t.spFee, { inputMode: "numeric" })}
          <label className="grid content-end gap-1 text-sm font-bold">{t.spCur}<select className={inp} value={v.cur} onChange={set("cur")}>{["AED", "SAR", "QAR", "OMR", "BHD", "KWD", "USD", "GBP", "INR"].map((c) => <option key={c}>{c}</option>)}</select></label>
          {field("years", t.spYears, { inputMode: "decimal" })}
        </div>
        <label className="grid gap-1 text-sm font-bold">{t.spShare} {v.share}%<input type="range" min={10} max={100} step={5} value={v.share} onChange={set("share")} className="h-11 w-full accent-[var(--color-sun)]" /></label>
        <label className="grid gap-1 text-sm font-bold">{t.spMode}<select className={inp} value={v.mode} onChange={set("mode")}><option value="evening">{t.spEvening}</option><option value="online">{t.spOnline}</option><option value="full">{t.spFull}</option></select></label>
        <label className="grid gap-1 text-sm font-bold">{t.spGain}<textarea rows={3} maxLength={600} className={`${inp} h-auto py-3`} placeholder={t.spGainPh} value={v.gain} onChange={set("gain")} /></label>
        {field("stay", t.spStay, { inputMode: "numeric" })}
      </section>
      <section className="card grid content-start gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold">{t.spLetter}</h2>
          <button type="button" className="no-print min-h-11 font-bold underline" onClick={() => window.print()}>{t.clPrint}</button>
        </div>
        <p className="no-print text-sm text-muted">{t.spEnglish}</p>
        <textarea aria-label={t.spLetter} lang="en" dir="ltr" className="no-print h-[30rem] w-full rounded-xl border-2 border-night/20 bg-sand-50 p-4 text-base leading-relaxed" value={text} onChange={(x) => setEdited(x.target.value)} />
        <div lang="en" dir="ltr" className="hidden whitespace-pre-wrap print:block">{text}</div>
        <button type="button" className="btn-pop no-print min-h-12 rounded-2xl bg-sun px-5 font-bold text-white" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000); } catch {} }}>{ok ? copied : t.spCopy}</button>
        <h3 className="font-display text-xl font-bold">{t.spTable}</h3>
        <table className="w-full">
          <tbody className="divide-y divide-night/10">
            {([[t.spTotal, fee], [t.spThey, they], [t.spYou, fee - they], [t.spPerY, Math.round(they / years)]] as const).map(([l, n]) => <tr key={l}><th scope="row" className="py-2 text-start font-medium">{l}</th><td className="py-2 text-end font-bold">{m(n)}</td></tr>)}
          </tbody>
        </table>
      </section>
    </div>
  );
}
