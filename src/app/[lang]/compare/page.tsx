import type { Metadata } from "next";
import { Suspense } from "react";
import { intlLocale } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { slimUniversities } from "@/data/universities";
import { CompareView } from "@/components/CompareView";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/compare">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/compare", title: d.compare.metaTitle, description: d.compare.metaDescription, siteName: d.meta.siteName, noindex: true });
}

export default async function ComparePage({ params }: PageProps<"/[lang]/compare">) {
  const { lang, d } = await ctx(params);
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.compare.title }]} title={d.compare.title} />
      <Container className="py-8">
        <Suspense fallback={null}>
          <CompareView lang={lang} intl={intlLocale[lang]} unis={slimUniversities()} d={{ types: d.types, emirates: d.emirates, levels: d.levels, common: d.common, uni: d.uni, v2: d.v2, v4: d.v4, compare: d.compare, modes: d.modes }} />
        </Suspense>
      </Container>
    </>
  );
}
