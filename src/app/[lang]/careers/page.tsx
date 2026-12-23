import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { htmlLang } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { payRows, topOpen, topPay } from "@/lib/work";
import { regionName } from "@/lib/geo";
import { gulf } from "@/data/countries-gcc";
import { guides } from "@/data/country-guides";
import { companies, roleEmoji } from "@/data/work-gulf";
import { people } from "@/data/people-gulf";
import { PageHeader } from "@/components/PageHeader";
import { PayExplorer } from "@/components/PayExplorer";
import { Container, PrimaryLink, SectionTitle } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/careers">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/careers", title: d.v5.j_metaTitle, description: d.v5.j_metaDesc, siteName: d.meta.siteName });
}

export default async function CareersPage({ params }: PageProps<"/[lang]/careers">) {
  const { lang, d } = await ctx(params);
  const v = d.v5;
  const intl = htmlLang[lang];
  const p = (s: string) => `/${lang}${s}`;
  const stars = gulf.flatMap((g) => people[g.id].filter((x) => x.uni).slice(0, 2).map((x) => ({ g, x })));
  return (
    <>
      <PageHeader lang={lang} tone="sun" emoji="🚀" crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: d.v3.nav_careers }]} title={v.j_title} intro={v.j_sub} />

      <section className="py-8 sm:py-14">
        <Container>
          <SectionTitle title={v.j_pick} />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gulf.map((g) => {
              const hot = topOpen(g.id)[0];
              const rich = topPay(g.id)[0];
              return (
                <li key={g.id}>
                  <Link href={p(`/careers/${g.slug}`)} className={`card flex h-full flex-col p-4 sm:p-5 ${g.tone}`}>
                    <span className="flex items-center justify-between font-display text-xl font-extrabold sm:text-2xl">
                      <span>{g.emoji} {regionName(g.id, intl)}</span>
                      <ArrowRight className="flip-rtl size-5" aria-hidden />
                    </span>
                    <span className="mt-2 text-sm font-semibold opacity-90" lang="en">{guides[g.id]?.sectors.slice(0, 3).join(", ")}</span>
                    <span className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-night">
                      {hot ? <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-night">🔥 {v.roles[hot.role]}</span> : null}
                      {rich ? <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-night">💰 {v.roles[rich.role]}</span> : null}
                      <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-night">🏢 {companies[g.id][0].name}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="border-y-2 border-night bg-gold py-8 sm:py-14">
        <Container>
          <SectionTitle title={v.j_payTitle} sub={v.j_paySub} />
          <PayExplorer rows={payRows()} emoji={roleEmoji} d={{ v5: v }} intl={intl} />
        </Container>
      </section>

      <section className="py-8 sm:py-14">
        <Container>
          <SectionTitle title={v.j_people} sub={v.j_peopleSub} />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stars.map(({ g, x }) => (
              <li key={x.name} className="card flex flex-col p-4 sm:p-5" lang="en">
                <p className="font-display text-lg font-extrabold leading-tight">{g.emoji} {x.name}</p>
                <p className="mt-1 text-sm font-bold text-sun-dark">{x.now}</p>
                <p className="mt-2 text-sm leading-relaxed text-night/80">{x.path}</p>
                <span className="mt-auto flex flex-wrap gap-x-4 pt-2 text-sm font-bold text-electric">
                  <Link href={p(`/universities/${x.uni}`)} className="inline-flex min-h-11 items-center underline" lang={intl}>{v.j_seeUni}</Link>
                  <a href={x.source} target="_blank" rel="noopener nofollow" className="inline-flex min-h-11 items-center underline" lang={intl}>{v.source}</a>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <PrimaryLink href={p("/match")}>{d.v3.careers_cta} <ArrowRight className="flip-rtl size-4" aria-hidden /></PrimaryLink>
          </div>
          <p className="mt-8 text-xs text-muted">{fmt(v.j_note, { site: "Naukrigulf" })} {d.v3.contentEnglish}</p>
        </Container>
      </section>
    </>
  );
}
