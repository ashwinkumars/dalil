import type { Metadata } from "next";
import { Suspense } from "react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { matchUniversities } from "@/data/universities";
import { CostCalculator } from "@/components/CostCalculator";
import { PageHeader } from "@/components/PageHeader";
import { CountryCosts } from "@/components/CountryCosts";
import { Container, SectionTitle, SourceList } from "@/components/ui";
import { costDefaults } from "@/data/facts";
import { regionCosts } from "@/data/region-costs";
import { gulfCost } from "@/data/gulf-cost";

export async function generateMetadata({ params }: PageProps<"/[lang]/cost-calculator">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/cost-calculator", title: d.v5.k_metaTitle, description: d.v5.k_metaDesc, siteName: d.meta.siteName });
}

export default async function CostPage({ params }: PageProps<"/[lang]/cost-calculator">) {
  const { lang, d } = await ctx(params);
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.cost.title }]} title={d.cost.title} intro={d.cost.intro} />
      <Container className="py-5 sm:py-8">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <CostCalculator unis={matchUniversities()} d={{ cost: d.cost, levels: d.levels, emirates: d.emirates, common: d.common, v4: d.v4, v5: d.v5, region: d.filters.emirate }} intl={htmlLang[lang]} lang={lang} />
        </Suspense>
        <section className="mt-12">
          <SectionTitle title={d.v4.compare_countries} />
          <CountryCosts lang={lang} d={d} />
        </section>
        <SourceList sources={[...costDefaults.sources, ...Object.values(regionCosts).map((r) => r!.url), ...Object.values(gulfCost).flatMap((g) => g.sources)].filter((x, i, a) => a.indexOf(x) === i)} label={d.common.sources} />
      </Container>
    </>
  );
}
