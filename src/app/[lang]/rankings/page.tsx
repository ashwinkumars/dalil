import type { Metadata } from "next";
import { htmlLang } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { filterLabels } from "@/lib/filter-labels";
import { rankRows } from "@/lib/rank-rows";
import { universities } from "@/data/universities";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd } from "@/components/ui";
import { RankTable } from "@/components/RankTable";
import { RankNotes } from "./shared";

export async function generateMetadata({ params }: PageProps<"/[lang]/rankings">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/rankings", title: d.n1.rkMeta, description: d.n1.rkMetaD, siteName: d.meta.siteName });
}

export default async function RankingsPage({ params }: PageProps<"/[lang]/rankings">) {
  const { lang, d } = await ctx(params);
  const rows = rankRows();
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: d.n1.rkH, inLanguage: htmlLang[lang], numberOfItems: rows.length, itemListElement: rows.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${siteUrl}/${lang}/universities/${x.slug}` })) }} />
      <PageHeader lang={lang} tone="gold" emoji="🏆" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.n1.navRank }]} title={d.n1.rkH} intro={fmt(d.n1.rkIntro, { n: rows.length, total: universities.length })} />
      <Container className="py-6 sm:py-10">
        <RankTable lang={lang} intl={htmlLang[lang]} rows={rows} d={d.n1} fl={filterLabels(d)} more={d.v4.show_more} />
        <RankNotes lang={lang} d={d} />
      </Container>
    </>
  );
}
