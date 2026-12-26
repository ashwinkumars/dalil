import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { htmlLang, locales } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { filterLabels } from "@/lib/filter-labels";
import { regionName } from "@/lib/geo";
import { rankRows } from "@/lib/rank-rows";
import { countryBySlug, gulf } from "@/data/countries-gcc";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd } from "@/components/ui";
import { RankTable } from "@/components/RankTable";
import { RankNotes } from "../shared";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => gulf.map((g) => ({ lang, country: g.slug })));

async function load(params: PageProps<"/[lang]/rankings/[country]">["params"]) {
  const c = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) notFound();
  const rows = rankRows().filter((x) => x.country === g.id);
  return { ...c, g, rows, name: regionName(g.id, htmlLang[c.lang]) };
}
export async function generateMetadata({ params }: PageProps<"/[lang]/rankings/[country]">): Promise<Metadata> {
  const { lang, d, g, rows, name } = await load(params);
  return pageMeta({ lang, path: `/rankings/${g.slug}`, title: fmt(d.n1.rkCH, { country: name }), description: fmt(d.n1.rkCD, { n: rows.length, country: name }), siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/rankings/[country]">) {
  const { lang, d, g, rows, name } = await load(params);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: fmt(d.n1.rkCH, { country: name }), inLanguage: htmlLang[lang], numberOfItems: rows.length, itemListElement: rows.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${siteUrl}/${lang}/universities/${x.slug}` })) }} />
      <PageHeader lang={lang} tone="gold" emoji={g.emoji} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.n1.navRank, href: `/${lang}/rankings` }, { name }]} title={fmt(d.n1.rkCH, { country: name })} intro={fmt(d.n1.rkCD, { n: rows.length, country: name })} />
      <Container className="py-6 sm:py-10">
        <RankTable lang={lang} intl={htmlLang[lang]} rows={rows} d={d.n1} fl={filterLabels(d)} more={d.v4.show_more} fixed={g.id} />
        <RankNotes lang={lang} d={d} current={g.slug} />
      </Container>
    </>
  );
}
