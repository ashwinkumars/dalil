import type { Metadata } from "next";
import Link from "next/link";
import { CheckSquare, FileText, ArrowRight, ShieldCheck, Phone } from "lucide-react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { gulf, cOf } from "@/data/countries-gcc";
import { parentInfo } from "@/data/parents-gulf";
import { universities } from "@/data/universities";
import { countries, countryName, flag } from "@/data/countries";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, PrimaryLink, SectionTitle } from "@/components/ui";

/** Time difference vs UAE (UTC+4), standard time; summer-time countries noted with a range. */
const TZ: Record<string, string> = {
  IN: "+1:30",
  PK: "+1",
  EG: "−2 / −1",
  RU: "−1",
  JO: "−1",
  CN: "+4",
  KZ: "+1",
  PH: "+4",
  SY: "−1",
  NG: "−3",
  BD: "+2",
  FR: "−3 / −2",
};

const TONES = ["bg-white", "bg-mango-soft", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft", "bg-white", "bg-mango-soft", "bg-palm-soft"];

export async function generateMetadata({ params }: PageProps<"/[lang]/parents">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/parents", title: d.parents.metaTitle, description: d.parents.metaDescription, siteName: d.meta.siteName });
}

export default async function ParentsPage({ params }: PageProps<"/[lang]/parents">) {
  const { lang, d } = await ctx(params);
  const pa = d.parents;
  const g = d.pg;
  const p = (s: string) => `/${lang}${s}`;
  const faqs: [string, string][] = [
    [pa.q1, pa.a1],
    [pa.q2, pa.a2],
    [pa.q3, pa.a3],
    [pa.q4, pa.a4],
    [pa.q5, pa.a5],
    [pa.q6, pa.a6],
  ];
  const near = countries.filter((c) => TZ[c.iso]);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: htmlLang[lang],
          mainEntity: [...faqs, ...g.challenges.map((c) => [c.t, `${c.fact} ${c.do.join(" ")}`] as [string, string])].map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <PageHeader lang={lang} tone="palm" emoji="👨‍👩‍👧" crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: pa.title }]} title={pa.h1} intro={pa.sub}>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <PrimaryLink href={p("/match?who=parent")}>
            {d.report.startAsParent} <ArrowRight className="flip-rtl size-4" aria-hidden />
          </PrimaryLink>
        </div>
      </PageHeader>
      <Container className="pt-6"><SecurityNote lang={lang} d={d} /></Container>

      {/* BY COUNTRY */}
      <section className="border-b-2 border-night bg-gold py-8 sm:py-12">
        <Container>
          <SectionTitle title={d.v5.p_pick} sub={d.v5.p_pickSub} />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gulf.map((x) => (
              <li key={x.id}>
                <Link href={p(`/parents/${x.slug}`)} className={`card flex h-full items-center justify-between gap-3 p-4 font-display text-xl font-extrabold ${x.tone}`}>
                  <span>{x.emoji} {countryName(x.id, htmlLang[lang])}<span className="block text-sm font-semibold opacity-90">🚨 <span dir="ltr">{parentInfo[x.id].emergency[0].n}</span> · 🎓 {fmt(d.v5.j_unis, { n: universities.filter((u) => cOf(u) === x.id).length })}</span></span>
                  <ArrowRight className="flip-rtl size-5 shrink-0" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* GOALS */}
      <section className="py-8 sm:py-14">
        <Container>
          <span className="sticker tilt-l bg-gold">{g.kicker}</span>
          <div className="mt-4">
            <SectionTitle title={g.goalsTitle} sub={g.goalsSub} />
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.goals.map((x, i) => (
              <li key={i} className={`card p-5 ${["bg-gold", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft", "bg-white"][i]}`}>
                <span className="text-4xl" aria-hidden>{x.emoji}</span>
                <h3 className="mt-3 font-display text-xl font-extrabold">{x.t}</h3>
                <p className="mt-1.5 leading-relaxed text-night/80">{x.d}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* WORRIES */}
      <section id="worries" className="scroll-mt-20 border-y-2 border-night bg-night py-12 text-white sm:py-16">
        <Container>
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">{g.challengesTitle}</h2>
          <p className="mt-3 max-w-2xl text-lg text-sand-200">{g.challengesSub}</p>
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {g.challenges.map((c, i) => (
              <article key={i} className={`card p-5 text-night sm:p-6 ${TONES[i]}`}>
                <div className="flex items-start gap-3">
                  <span className="text-4xl" aria-hidden>{c.emoji}</span>
                  <h3 className="font-display text-2xl font-extrabold leading-tight">{c.t}</h3>
                </div>
                <p className="mt-4 rounded-xl border-2 border-dashed border-night/30 bg-white/70 p-3 italic">
                  <span className="not-italic font-bold">{g.worryLabel}: </span>“{c.worry}”
                </p>
                <p className="mt-4 leading-relaxed">
                  <span className="font-bold">{g.factLabel}: </span>
                  {c.fact}
                </p>
                <p className="mt-4 font-bold">{g.doLabel}</p>
                <ul className="mt-2 space-y-2">
                  {c.do.map((x, k) => (
                    <li key={k} className="flex gap-2">
                      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-palm" aria-hidden />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                {c.link ? (
                  <Link href={p(c.link)} className="btn-pop mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-sun px-4 text-sm font-bold text-white">
                    {c.linkLabel} <ArrowRight className="flip-rtl size-4" aria-hidden />
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* DISTANCE + TIMELINE */}
      <Container className="grid grid-cols-1 gap-8 py-8 sm:py-14 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-3xl font-extrabold">✈️ {g.distanceTitle}</h2>
          <p className="mt-2 text-muted">{g.distanceSub}</p>
          <div className="card mt-5 overflow-hidden">
            <table className="w-full text-start text-sm">
              <thead className="bg-gold">
                <tr>
                  <th className="p-3 text-start font-bold">{g.distanceFrom}</th>
                  <th className="p-3 text-start font-bold">{g.distanceFlight}</th>
                  <th className="p-3 text-start font-bold">{g.distanceTime}</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-night/10">
                {near.map((c) => (
                  <tr key={c.iso}>
                    <td className="p-3 font-semibold">
                      <Link href={p(`/study-from/${c.slug}`)} className="hover:underline">
                        {flag(c.iso)} {countryName(c.iso, htmlLang[lang])}
                      </Link>
                    </td>
                    <td className="p-3" dir="ltr">
                      ~{c.flightHours} h
                    </td>
                    <td className="p-3 font-semibold" dir="ltr">
                      {TZ[c.iso]} h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2 className="font-display text-3xl font-extrabold">🗓️ {g.timelineTitle}</h2>
          <ol className="mt-5 space-y-3">
            {g.timeline.map((t, i) => (
              <li key={i} className="card flex gap-4 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-night bg-sun font-display font-extrabold text-white">{i + 1}</span>
                <div>
                  <p className="font-display font-extrabold">{t.when}</p>
                  <p className="mt-0.5 text-night/80">{t.what}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      {/* ASK + FAQ + SIDEBAR */}
      <Container className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-3xl font-extrabold">❓ {g.askTitle}</h2>
            <ul className="card mt-5 divide-y-2 divide-night/10">
              {g.ask.map((q, i) => (
                <li key={i} className="flex gap-3 p-4">
                  <CheckSquare className="mt-0.5 size-5 shrink-0 text-electric" aria-hidden />
                  <span className="font-medium">{q}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-display text-3xl font-extrabold">{d.uni.faq}</h2>
            <div className="card mt-5 divide-y-2 divide-night/10">
              {faqs.map(([q, a], i) => (
                <details key={q} className="group p-5" open={i < 1}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                    {q}
                    <span className="text-2xl text-sun transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-night/80">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <aside className="space-y-5">
          <div className="card bg-gold p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <FileText className="size-5" aria-hidden /> {pa.reportTitle}
            </h2>
            <p className="mt-2">{pa.reportSub}</p>
            <Link href={p("/match?who=parent")} className="btn-pop mt-4 inline-flex h-11 items-center gap-1 rounded-xl bg-white px-4 font-bold">
              {pa.reportCta} <ArrowRight className="flip-rtl size-4" aria-hidden />
            </Link>
          </div>
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <CheckSquare className="size-5 text-palm" aria-hidden /> {pa.checklistTitle}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {pa.checklist.map((c) => (
                <li key={c} className="flex gap-2 text-sm">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="card bg-risk-soft p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Phone className="size-5 text-risk" aria-hidden /> {g.emergencyTitle}
            </h2>
            <ul className="mt-3 space-y-2 font-semibold">
              {gulf.map((x) => (
                <li key={x.id}>
                  <Link href={p(`/parents/${x.slug}`)} className="flex min-h-9 items-center justify-between hover:underline">
                    <span>{x.emoji} {countryName(x.id, htmlLang[lang])}</span>
                    <span dir="ltr">{parentInfo[x.id].emergency.slice(0, 3).map((e) => e.n).join(" / ")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </Container>
    </>
  );
}
