import type { Metadata } from "next";
import { Suspense } from "react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { slimUniversities } from "@/data/universities";
import { CostCalculator } from "@/components/CostCalculator";
import { PageHeader } from "@/components/PageHeader";
import { Container, SourceList } from "@/components/ui";
import { costDefaults } from "@/data/facts";

export async function generateMetadata({ params }: PageProps<"/[lang]/cost-calculator">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/cost-calculator", title: d.cost.metaTitle, description: d.cost.metaDescription, siteName: d.meta.siteName });
}

export default async function CostPage({ params }: PageProps<"/[lang]/cost-calculator">) {
  const { lang, d } = await ctx(params);
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.cost.title }]} title={d.cost.title} intro={d.cost.intro} />
      <Container className="py-8">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <CostCalculator unis={slimUniversities()} d={{ cost: d.cost, levels: d.levels, emirates: d.emirates, common: d.common }} intl={htmlLang[lang]} lang={lang} />
        </Suspense>
        <SourceList sources={costDefaults.sources} label={d.common.sources} />
      </Container>
    </>
  );
}
