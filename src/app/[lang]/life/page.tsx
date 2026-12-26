import type { Metadata } from "next";
import Link from "next/link";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { filterLabels } from "@/lib/filter-labels";
import { cityCards } from "@/lib/life";
import { cities, cityName } from "@/data/cities";
import { gulf } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { fmt } from "@/i18n/format";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, SectionTitle } from "@/components/ui";
import { CityPhoto, TAG_EMOJI } from "@/components/CityBits";
import { LifeGrid } from "@/components/LifeGrid";

export async function generateMetadata({ params }: PageProps<"/[lang]/life">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/life", title: d.n1.lfMeta, description: d.n1.lfMetaD, siteName: d.meta.siteName });
}

export default async function LifePage({ params }: PageProps<"/[lang]/life">) {
  const { lang, d } = await ctx(params);
  const t = d.n1;
  const photos = Object.fromEntries(cities.map((c, i) => [c.id, <CityPhoto key={c.id} k={c.hero} alt={cityName(c, lang)} emoji={TAG_EMOJI[c.tags[0]]} credit={t.lfPhoto} eager={i < 1} className="aspect-[16/10] border-b-2 border-night" />]));
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: t.lfH, itemListElement: cities.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: cityName(c, lang), url: `${siteUrl}/${lang}/life/${c.id}` })) }} />
      <PageHeader lang={lang} tone="sun" emoji="🏙️" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navLife }]} title={t.lfH} intro={t.lfIntro} />
      <Container className="pt-6"><SecurityNote lang={lang} d={d} /></Container>
      <Container className="py-6 sm:py-10">
        <LifeGrid lang={lang} intl={htmlLang[lang]} rows={cityCards(lang)} photos={photos} d={t} fl={filterLabels(d)} countryLabel={d.v5.country} unisLabel={d.v2.kindCount} />
        <div className="mt-12"><SectionTitle title={d.v4.nav_countries} /></div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {gulf.map((g) => <li key={g.id}><Link href={`/${lang}/life/${g.slug}`} className={`card flex h-full items-center gap-3 p-4 font-bold ${g.tone}`}><span aria-hidden className="text-3xl">{g.emoji}</span>{fmt(t.lfCityH, { city: countryName(g.id, htmlLang[lang]) })}</Link></li>)}
        </ul>
      </Container>
    </>
  );
}
