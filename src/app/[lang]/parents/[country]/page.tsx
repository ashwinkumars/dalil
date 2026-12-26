import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { htmlLang, locales } from "@/i18n/config";
import { fmt, money } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { estimateCost, regionCost } from "@/lib/cost";
import { countryBySlug, cOf, gulf } from "@/data/countries-gcc";
import { countries, countryName, flag } from "@/data/countries";
import { guides } from "@/data/country-guides";
import { parentInfo } from "@/data/parents-gulf";
import { keyFacts } from "@/data/facts";
import { universities } from "@/data/universities";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { PostLinks } from "@/components/PostLinks";
import { Container, JsonLd, PrimaryLink } from "@/components/ui";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((lang) => gulf.map((g) => ({ lang, country: g.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/parents/[country]">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) return {};
  const name = countryName(g.id, htmlLang[lang]);
  return pageMeta({ lang, path: `/parents/${g.slug}`, title: fmt(d.v5.p_cMetaTitle, { country: name }), description: fmt(d.v5.p_cMetaDesc, { country: name }), siteName: d.meta.siteName });
}

/** Home time zones, hours from UTC (standard time) */
const UTC: Record<string, number> = { IN: 5.5, PK: 5, EG: 2, RU: 3, JO: 3, CN: 8, KZ: 5, PH: 8, SY: 3, NG: 1, BD: 6, FR: 1 };

export default async function ParentsCountryPage({ params }: PageProps<"/[lang]/parents/[country]">) {
  const { lang, d } = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) notFound();
  const v = d.v5;
  const intl = htmlLang[lang];
  const name = countryName(g.id, intl);
  const p = (s: string) => `/${lang}${s}`;
  const info = parentInfo[g.id];
  const gd = guides[g.id];
  const unis = universities.filter((u) => cOf(u) === g.id);
  const main = g.id === "AE" ? "dubai" : g.regions[0];
  const rc = regionCost(main);
  const loc = (aed: number) => money(Math.round(aed / g.aedPer), g.currency, intl);
  const month = estimateCost({ tuition: 0, emirate: main, housing: "shared", lifestyle: "comfy", scholarshipPct: 0 });
  const housing = unis.filter((u) => u.housing?.onCampus || u.card?.schol !== undefined).filter((u) => u.housing?.onCampus);
  const women = unis.filter((u) => u.gender === "women" || u.gender === "separate");
  const diff = (iso: string) => {
    const x = info.utc - UTC[iso];
    return x === 0 ? "0" : `${x > 0 ? "+" : "−"}${Math.abs(x)}`;
  };
  const cards: [string, string, string | undefined][] = [
    ["🛂", d.v4.visa, gd?.visa],
    ["🩺", d.v4.insurance, info.health],
    ["🛡️", d.v4.safety, gd?.safety ?? (g.id === "AE" ? d.report.safetyBody : undefined)],
    ["💼", v.p_work, info.work],
    ["🧳", v.p_visit, info.visit],
    ["🕌", d.v4.life, gd?.life],
  ];
  const faq = cards.filter((c) => c[2]).map(([, q, a]) => ({ "@type": "Question", name: `${q}: ${name}`, acceptedAnswer: { "@type": "Answer", text: a } }));

  return (
    <>
      {lang === "en" ? <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq }} /> : null}
      <PageHeader lang={lang} tone="palm" emoji="👨‍👩‍👧" crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: d.parents.title, href: p("/parents") }, { name }]} title={fmt(v.p_cTitle, { country: name })} intro={v.p_cSub}>
        <nav className="relative -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" aria-label={v.p_pick}>
          {gulf.map((x) => (
            <Link key={x.id} href={p(`/parents/${x.slug}`)} aria-current={x.id === g.id ? "page" : undefined} className={`flex h-11 shrink-0 items-center rounded-full border-2 border-night px-4 text-sm font-bold ${x.id === g.id ? "bg-night text-white" : "bg-white text-night"}`}>
              {x.emoji}&nbsp;{countryName(x.id, intl)}
            </Link>
          ))}
        </nav>
      </PageHeader>
      <Container className="pt-6"><SecurityNote lang={lang} d={d} country={g.id} /></Container>

      <Container className="grid grid-cols-1 gap-6 py-8 sm:py-12 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid content-start gap-4">
          {cards.filter((c) => c[2]).map(([e, t, b]) => (
            <section key={t} className="card p-4 sm:p-6">
              <h2 className="font-display text-xl font-extrabold sm:text-2xl"><span aria-hidden>{e}</span> {t}</h2>
              <p className="mt-2 leading-relaxed" lang={b === d.report.safetyBody ? intl : "en"}>{b}</p>
            </section>
          ))}
          <section className="card p-4 sm:p-6">
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">🏠 {v.p_housing}</h2>
            <p className="mt-2 leading-relaxed">{fmt(women.length ? v.p_housingBody : v.p_housingBody.split(/(?<=[.。۔।])\s*/).filter((x) => !x.includes("{w}")).join(" "), { n: housing.length, total: unis.length, w: women.length })}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {housing.slice(0, 8).map((u) => (
                <li key={u.slug}><Link href={p(`/universities/${u.slug}`)} className="inline-flex min-h-11 items-center rounded-full border-2 border-night bg-white px-3 text-sm font-bold">{u.shortName ?? u.name}</Link></li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="grid content-start gap-4">
          <section className="card bg-risk-soft p-4 sm:p-6">
            <h2 className="font-display text-xl font-extrabold">🚨 {d.pg.emergencyTitle}</h2>
            <ul className="mt-3 grid gap-2">
              {info.emergency.map((e) => (
                <li key={e.k + e.n}>
                  <a href={`tel:${e.n}`} className="flex min-h-12 items-center justify-between gap-3 rounded-xl border-2 border-night bg-white px-3 py-2">
                    <span><span className="block text-sm font-bold">{v[`e_${e.k}`]}</span>{e.note ? <span className="block text-xs text-muted" lang="en">{e.note}</span> : null}</span>
                    <span className="font-display text-xl font-extrabold" dir="ltr">{e.n}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section className="card bg-gold p-4 sm:p-6">
            <h2 className="font-display text-xl font-extrabold">💰 {v.p_month}</h2>
            <ul className="mt-3 divide-y-2 divide-night/10 text-sm">
              {([[d.v4.rent_shared, `${loc(rc.rent.shared[0])} – ${loc(rc.rent.shared[1])}`], [v.k_oneBed, `${loc(rc.rent.studio[0])} – ${loc(rc.rent.studio[1])}`], [d.cost.living, loc(month.living / 11)], [d.v4.transport, loc(rc.transport)]] as const).map(([a, b]) => (
                <li key={a} className="flex justify-between gap-3 py-2"><span className="font-semibold">{a}</span><span className="text-end font-bold tabular-nums">{b}</span></li>
              ))}
            </ul>
            <p className="mt-2 text-xs">{rc.url ? <a href={rc.url} target="_blank" rel="noopener nofollow" className="underline">Numbeo, {rc.city || "Dubai"}</a> : null}</p>
            <Link href={p(`/cost-calculator?country=${g.id}`)} className="btn-pop mt-3 inline-flex h-12 items-center rounded-xl bg-white px-4 text-sm font-bold">{d.nav.cost}</Link>
          </section>
          <section className="card p-4 sm:p-6">
            <h2 className="font-display text-xl font-extrabold">🏛️ {v.p_authority}</h2>
            <p className="mt-2 text-sm leading-relaxed" lang="en">{info.authority.name}</p>
            <a href={info.authority.url} target="_blank" rel="noopener nofollow" className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-electric underline">{v.d_official}</a>
          </section>
          <section className="card p-4 sm:p-6">
            <h2 className="font-display text-xl font-extrabold">🕐 {v.p_time}</h2>
            <p className="mt-1 text-xs text-muted">{v.p_timeSub}</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 text-sm">
              {countries.filter((c) => c.iso in UTC).map((c) => (
                <li key={c.iso} className="flex justify-between border-b border-night/10 py-1.5"><span>{flag(c.iso)} {countryName(c.iso, intl)}</span><span className="font-bold tabular-nums" dir="ltr">{diff(c.iso)} h</span></li>
              ))}
            </ul>
          </section>
          <section className="card p-4 sm:p-6">
            <h2 className="font-display text-xl font-extrabold">📢 {v.p_advice}</h2>
            <p className="mt-2 text-sm leading-relaxed">{v.p_adviceBody}</p>
            <a href={info.advice} target="_blank" rel="noopener nofollow" className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-electric underline">{v.p_adviceLink}</a>
          </section>
        </aside>
      </Container>

      <section className="border-t-2 border-night bg-night py-8 text-white sm:py-12">
        <Container className="flex flex-wrap items-center gap-3">
          <PrimaryLink href={p(`/match?who=parent&e=${g.id}`)}>{d.report.startAsParent} <ArrowRight className="flip-rtl size-4" aria-hidden /></PrimaryLink>
          <Link href={p(`/universities?country=${g.id}`)} className="btn-pop inline-flex h-12 items-center rounded-2xl bg-white px-5 font-bold text-night">{fmt(d.v4.see_unis, { country: name })}</Link>
          <Link href={p(`/careers/${g.slug}`)} className="btn-pop inline-flex h-12 items-center rounded-2xl bg-gold px-5 font-bold text-night">{fmt(v.j_cTitle, { country: name })}</Link>
        </Container>
      </section>
      <Container className="py-6">
        <p className="text-xs text-muted">
          {d.v4.contentEnglish} {d.common.sources}:{" "}
          {[...info.sources, ...(g.id === "AE" ? [keyFacts.safestCities.source] : [])].map((s, i) => (
            <span key={s}>{i ? ", " : ""}<a href={s} target="_blank" rel="noopener nofollow" className="underline">{new URL(s).hostname.replace(/^www\./, "")}</a></span>
          ))}
        </p>
      </Container>
      <Container className="pb-12"><PostLinks lang={lang} d={d} country={g.id} topics={["safety", "cost", "study"]} n={6} /></Container>
    </>
  );
}
