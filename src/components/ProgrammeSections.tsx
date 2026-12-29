import { ExternalLink } from "lucide-react";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { intlLocale } from "@/i18n/config";
import { fmt, money } from "@/i18n/format";
import type { ProgrammeDetail } from "@/data/programmes";

export const h2c = "font-display text-2xl font-extrabold sm:text-3xl";
/** Course names, requirements and job titles stay in the university's own language */
export const Own = ({ children }: { children: string }) => <bdi lang={/[\u0600-\u06ff]/.test(children) ? "ar" : "en"} dir="auto">{children}</bdi>;

type T = Dict["v8"];
/** "@y1s2" -> "Year 1, Semester 2"; anything else is the university's own heading */
export function heading(h: string, t: T, lang: Locale): { text: string; own: boolean } {
  if (!h.startsWith("@")) return { text: h, own: true };
  const [k, track] = h.slice(1).split("|"); // "@l3|Cybersecurity": level 3 of one track
  if (track) return { text: `${track}: ${heading(`@${k}`, t, lang).text}`, own: true };
  const named: Record<string, string> = { core: t.hCore, elec: t.hElec, uni: t.hUni, col: t.hCol, maj: t.hMaj, gen: t.hGen, found: t.hFound, intern: t.hIntern, thesis: t.hThesis, plan: t.hPlan, eng: t.erEng, dl: t.dlApp, app: t.fApp, reg: t.fReg, dep: t.fDep, grad: t.fGrad, all: t.fAll };
  if (named[k]) return { text: named[k], own: false };
  const parts = [...k.matchAll(/([ystl])(\d+)|([fpuw])(?![a-z])/g)].map((m) => (m[1] ? fmt({ y: t.hY, s: t.hS, t: t.hT, l: t.hL }[m[1]]!, { n: m[2] }) : { f: t.hF, p: t.hP, u: t.hU, w: t.hW }[m[3]]!));
  return { text: parts.join(lang === "zh" ? "" : lang === "ar" || lang === "ur" ? "، " : ", ") || t.hPlan, own: false };
}
const Head = ({ h, t, lang }: { h: string; t: T; lang: Locale }) => {
  const x = heading(h, t, lang);
  return x.own ? <Own>{x.text}</Own> : <>{x.text}</>;
};

export const Bullets = ({ items, two = true }: { items: string[]; two?: boolean }) => (
  <ul className={`mt-4 grid gap-x-8 gap-y-2.5 ${two ? "sm:grid-cols-2" : ""}`}>
    {items.map((y) => <li key={y} className="flex gap-2.5 leading-relaxed"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sun" /><Own>{y}</Own></li>)}
  </ul>
);

export function StudyPlan({ sy, t, lang }: { sy: NonNullable<ProgrammeDetail["sy"]>; t: T; lang: Locale }) {
  const flat = sy.length === 1;
  return (
    <section id="plan" className="scroll-mt-24">
      <h2 className={h2c}>{t.plan}</h2>
      <p className="mt-2 max-w-2xl text-muted">{t.planB}</p>
      <div className="mt-4 grid gap-3">
        {sy.map(([h, list], i) => {
          const total = list.reduce((a, c) => a + (typeof c[c.length - 1] === "number" ? (c[c.length - 1] as number) : 0), 0);
          const all = list.every((c) => typeof c[c.length - 1] === "number");
          return (
            <details key={i} open={flat || i === 0} className="group rounded-2xl border-2 border-night bg-white">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0"><span className="block font-display text-lg font-bold leading-snug"><Head h={h || "@plan"} t={t} lang={lang} /></span><span className="block text-sm text-muted">{fmt(t.nCourses, { n: list.length })}{all && total ? `, ${t.cr}: ${total}` : ""}</span></span>
                <span aria-hidden className="text-2xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <ul className="divide-y divide-night/10 border-t-2 border-night/10 px-4 pb-2 sm:px-5">
                {list.map((c, j) => {
                  const code = typeof c[1] === "string" ? c[1] : "";
                  const cr = typeof c[c.length - 1] === "number" ? (c[c.length - 1] as number) : 0;
                  return (
                    <li key={j} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span className="min-w-0 leading-snug"><Own>{c[0] as string}</Own>{code ? <span className="ms-2 whitespace-nowrap text-sm text-muted"><bdi>{code}</bdi></span> : null}</span>
                      {cr ? <span className="shrink-0 text-sm font-bold" aria-label={`${t.cr}: ${cr}`} title={t.cr}>{cr}</span> : null}
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </section>
  );
}

export function Entry({ er, t, lang, title }: { er: NonNullable<ProgrammeDetail["er"]>; t: T; lang: Locale; title: string }) {
  return (
    <section id="entry" className="scroll-mt-24">
      <h2 className={h2c}>{title}</h2>
      {er.length === 1 && !er[0][0] ? <Bullets items={er[0][1]} two={false} /> : (
        <div className="mt-4 grid gap-3">
          {er.map(([k, v], i) => (
            <details key={i} open={i < 2} className="group rounded-2xl border-2 border-night/20 bg-white open:border-night">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-2.5 font-bold sm:px-5 [&::-webkit-details-marker]:hidden"><span>{k ? <Head h={k} t={t} lang={lang} /> : t.erGen}</span><span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span></summary>
              <div className="px-4 pb-4 sm:px-5 [&>ul]:mt-1"><Bullets items={v} two={false} /></div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}

const unitOf = (u: string, d: Pick<Dict, "v7" | "v8">) => ({ c: d.v7.perCredit, k: d.v8.perCourse, s: d.v8.perSem, y: d.v8.perYear, t: d.v7.whole })[u] ?? "";
export const feeText = (x: [string, number, string, string], lang: Locale, d: Pick<Dict, "v7" | "v8">) => `${money(x[1], x[2], intlLocale[lang])}${unitOf(x[3], d) ? ` ${unitOf(x[3], d)}` : ""}`;

export function Fees({ fe, d, lang }: { fe: NonNullable<ProgrammeDetail["fe"]>; d: Pick<Dict, "v7" | "v8">; lang: Locale }) {
  const t = d.v8;
  return (
    <section id="fees" className="scroll-mt-24">
      <h2 className={h2c}>{t.fees}</h2>
      <dl className="mt-4 divide-y-2 divide-night/10 rounded-2xl border-2 border-night bg-white">
        {fe.map((x, i) => (
          <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 px-4 py-3 sm:px-5">
            <dt className="min-w-0">{x[0] ? <Head h={x[0]} t={t} lang={lang} /> : t.fTui}</dt>
            <dd className="font-bold">{money(x[1], x[2], intlLocale[lang])}{unitOf(x[3], d) ? <span className="ms-1.5 font-normal text-muted">{unitOf(x[3], d)}</span> : null}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-muted">{t.feesB}</p>
    </section>
  );
}

export const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 font-bold text-palm underline">{children}<ExternalLink className="size-4 shrink-0" aria-hidden /></a>
);
