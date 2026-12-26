import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { gulf, cOf } from "@/data/countries-gcc";
import { guides } from "@/data/country-guides";
import { countryName } from "@/data/countries";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd } from "@/components/ui";
import { siteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/countries">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/countries", title: `${d.v4.countries_title} | ${d.meta.siteName}`, description: d.v4.countries_sub, siteName: d.meta.siteName });
}

export default async function CountriesPage({ params }: PageProps<"/[lang]/countries">) {
  const { lang, d } = await ctx(params);
  const v = d.v4;
  const p = (s: string) => `/${lang}${s}`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: v.countries_title,
          itemListElement: gulf.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/${lang}/countries/${g.slug}`, name: countryName(g.id, htmlLang[lang]) })),
        }}
      />
      <PageHeader lang={lang} tone="gold" emoji="🗺️" crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: v.nav_countries }]} title={v.countries_title} intro={v.countries_sub} />
      <Container className="pt-6"><SecurityNote lang={lang} d={d} /></Container>
      <Container className="py-10 sm:py-14">
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gulf.map((g, i) => {
            const n = universities.filter((u) => cOf(u) === g.id).length;
            const gd = guides[g.id];
            const name = countryName(g.id, htmlLang[lang]);
            return (
              <li key={g.id}>
                <Link href={p(`/countries/${g.slug}`)} className={`card flex h-full flex-col p-6 ${g.tone} ${i % 2 ? "lg:mt-6" : ""}`}>
                  <span className="text-6xl" aria-hidden>{g.emoji}</span>
                  <h2 className="mt-3 font-display text-3xl font-extrabold">{fmt(v.why, { country: name })}</h2>
                  {gd?.tagline ? (
                    <p className="mt-2 font-semibold opacity-90" lang="en">
                      {gd.tagline}
                    </p>
                  ) : null}
                  <p className="mt-4 text-sm font-bold opacity-90">{fmt(v.unis_in, { n, country: name })}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-5 font-bold">
                    {fmt(v.explore, { country: name })} <ArrowRight className="flip-rtl size-4" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
