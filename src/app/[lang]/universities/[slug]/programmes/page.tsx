import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { siteUrl } from "@/lib/site";
import { universities, uniBySlug } from "@/data/universities";
import { programmesOf } from "@/data/programmes";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeList } from "@/components/ProgrammeList";
import { Container, GhostLink, JsonLd, PrimaryLink } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => universities.filter((u) => programmesOf(u.slug).length).map((u) => ({ slug: u.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/universities/[slug]/programmes">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const { slug } = await params;
  const u = uniBySlug(slug);
  if (!u) return {};
  const n = programmesOf(slug).length;
  const m = pageMeta({ lang, path: `/universities/${slug}/programmes`, title: fmt(d.v6.upMeta, { name: u.name }), description: fmt(d.v6.upMetaD, { name: u.name, n }), siteName: d.meta.siteName });
  // Two or three names repeat the university page: keep them out of search results.
  return n > 3 ? m : { ...m, robots: { index: false, follow: true } };
}

export default async function UniProgrammes({ params }: PageProps<"/[lang]/universities/[slug]/programmes">) {
  const { lang, d } = await ctx(params);
  const { slug } = await params;
  const u = uniBySlug(slug);
  const list = programmesOf(slug);
  if (!u || !list.length) notFound();
  const t = d.v6;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: fmt(t.upH, { name: u.name }), numberOfItems: list.length, itemListElement: list.slice(0, 200).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.n, url: `${siteUrl}/${lang}/universities/${slug}/programmes/${p.id}` })) }} />
      <PageHeader lang={lang} tone="gold" emoji="📘" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.nav.universities, href: `/${lang}/universities` }, { name: u.name, href: `/${lang}/universities/${slug}` }, { name: t.navProg }]} title={fmt(t.upH, { name: u.name })} intro={fmt(t.upIntro, { n: list.length })} />
      <Container className="max-w-4xl py-7 sm:py-12">
        <ProgrammeList lang={lang} d={d} slug={slug} list={list} />
        <p className="mt-6 text-sm text-muted">{t.upCheck}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <PrimaryLink href={`/${lang}/apply?uni=${slug}`}>{d.ap.nav}</PrimaryLink>
          <GhostLink href={`/${lang}/universities/${slug}`}>{fmt(t.prUni, { name: u.shortName ?? u.name })}</GhostLink>
          <GhostLink href={`/${lang}/programmes`}>{t.pgH}</GhostLink>
        </div>
      </Container>
    </>
  );
}
