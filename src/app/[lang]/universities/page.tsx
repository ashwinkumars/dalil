import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, htmlLang } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { universities, slimUniversities } from "@/data/universities";
import { Directory } from "@/components/Directory";
import { Breadcrumbs, Container, JsonLd } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/universities">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = await getDictionary(lang);
  const n = universities.length;
  return pageMeta({ lang, path: "/universities", title: fmt(d.dir.metaTitle, { n }), description: fmt(d.dir.metaDescription, { n }), siteName: d.meta.siteName });
}

export default async function UniversitiesPage({ params }: PageProps<"/[lang]/universities">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  const labels = { types: d.types, emirates: d.emirates, levels: d.levels, common: d.common, uni: d.uni, v2: d.v2, v4: d.v4, subjects: d.subjects, modes: d.modes, filterLabels: d.filters };
  return (
    <Container className="py-6 sm:py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          inLanguage: htmlLang[lang],
          numberOfItems: universities.length,
          itemListElement: universities.map((u, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/${lang}/universities/${u.slug}`, name: u.name })),
        }}
      />
      <Breadcrumbs lang={lang} items={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.nav.universities }]} />
      <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{d.dir.title}</h1>
      <p className="mt-2 max-w-3xl text-muted">{d.dir.intro}</p>
      <div className="mt-6">
        <Suspense fallback={null}>
          <Directory lang={lang} unis={slimUniversities()} d={labels} />
        </Suspense>
      </div>
    </Container>
  );
}
