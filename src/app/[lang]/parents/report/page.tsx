import type { Metadata } from "next";
import { Suspense } from "react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { slimUniversities } from "@/data/universities";
import { ParentReport } from "@/components/ParentReport";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/parents/report">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/parents/report", title: d.report.metaTitle, description: d.report.sub, siteName: d.meta.siteName, noindex: true });
}

export default async function ReportPage({ params }: PageProps<"/[lang]/parents/report">) {
  const { lang, d } = await ctx(params);
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.parents.title, href: `/${lang}/parents` }, { name: d.report.title }]} title={d.report.title} intro={d.report.sub} />
      <Container className="py-8">
        <Suspense fallback={null}>
          <ParentReport lang={lang} intl={htmlLang[lang]} unis={slimUniversities()} d={{ report: d.report, levels: d.levels, subjects: d.subjects, emirates: d.emirates, types: d.types, common: d.common, rec: d.rec, uni: d.uni }} />
        </Suspense>
      </Container>
    </>
  );
}
