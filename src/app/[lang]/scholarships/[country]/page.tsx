import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { htmlLang, locales } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { countryBySlug, gulf } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { scholarshipRows } from "@/lib/scholarships";
import { filterLabels } from "@/lib/filter-labels";
import { ScholarshipFinder } from "@/components/ScholarshipFinder";
import { PageHeader } from "@/components/PageHeader";
import { PostLinks } from "@/components/PostLinks";
import { Container, JsonLd } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => gulf.map((g) => ({ lang, country: g.slug })));

async function load(params: PageProps<"/[lang]/scholarships/[country]">["params"]) {
  const c = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) notFound();
  const rows = scholarshipRows().filter((r) => r.country === g.id);
  return { ...c, g, rows, name: countryName(g.id, htmlLang[c.lang]), u: new Set(rows.map((r) => r.slug).filter(Boolean)).size };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/scholarships/[country]">): Promise<Metadata> {
  const x = await load(params);
  return pageMeta({ lang: x.lang, path: `/scholarships/${x.g.slug}`, title: fmt(x.d.r2.shT, { country: x.name }), description: fmt(x.d.r2.shMeta, { n: x.rows.length, u: x.u, country: x.name }), siteName: x.d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/scholarships/[country]">) {
  const { lang, d, g, rows, name, u } = await load(params);
  const v = d.v3;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: fmt(d.r2.shT, { country: name }), numberOfItems: rows.length, itemListElement: rows.slice(0, 30).map((r, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "MonetaryGrant", name: r.name, description: r.who || undefined, url: r.url, funder: r.uni ? { "@type": "CollegeOrUniversity", name: r.uni } : undefined } })) }} />
      <PageHeader lang={lang} tone="gold" emoji="🏅" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: v.nav_scholarships, href: `/${lang}/scholarships` }, { name }]} title={fmt(d.r2.shT, { country: name })} intro={fmt(d.r2.shMeta, { n: rows.length, u, country: name })} />
      <Container className="py-5 sm:py-12">
        <p className="mb-4 text-sm font-medium text-muted">⚠️ {v.sch_tip}</p>
        <ScholarshipFinder lang={lang} intl={htmlLang[lang]} rows={rows} fl={filterLabels(d, v.sch_search)} d={{ v5: d.v5, emirates: d.emirates, levels: d.levels, official: v.sch_official, empty: v.sch_empty, more: d.v4.show_more, region: d.filters.emirate, level: d.filters.level }} />
        <nav className="mt-10 flex flex-wrap gap-2" aria-label={v.nav_scholarships}>
          {gulf.filter((x) => x.id !== g.id).map((x) => <Link key={x.id} href={`/${lang}/scholarships/${x.slug}`} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">{x.emoji} {countryName(x.id, htmlLang[lang])}</Link>)}
        </nav>
        <p className="mt-8 text-xs text-muted">{v.contentEnglish}</p>
      </Container>
      <Container className="pb-12"><PostLinks lang={lang} d={d} country={g.id} topics={["scholarship"]} n={9} /></Container>
    </>
  );
}
