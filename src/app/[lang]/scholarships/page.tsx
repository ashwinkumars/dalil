import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { htmlLang } from "@/i18n/config";
import { scholarshipRows } from "@/lib/scholarships";
import { filterLabels } from "@/lib/filter-labels";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";
import { ScholarshipFinder } from "@/components/ScholarshipFinder";

export async function generateMetadata({ params }: PageProps<"/[lang]/scholarships">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const r = scholarshipRows();
  const unis = new Set(r.map((x) => x.slug).filter(Boolean)).size;
  return pageMeta({ lang, path: "/scholarships", title: `${d.v3.sch_title} | ${d.meta.siteName}`, description: fmt(d.v3.sch_sub, { n: r.length, u: unis }), siteName: d.meta.siteName });
}

export default async function ScholarshipsPage({ params }: PageProps<"/[lang]/scholarships">) {
  const { lang, d } = await ctx(params);
  const r = scholarshipRows();
  const unis = new Set(r.map((x) => x.slug).filter(Boolean)).size;
  const v = d.v3;
  return (
    <>
      <PageHeader
        lang={lang}
        tone="gold"
        emoji="🏅"
        crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: v.nav_scholarships }]}
        title={v.sch_title}
        intro={fmt(v.sch_sub, { n: r.length, u: unis })}
      />
      <Container className="py-5 sm:py-12">
        <p className="mb-4 text-sm font-medium text-muted">⚠️ {v.sch_tip}</p>
        <ScholarshipFinder
          lang={lang}
          intl={htmlLang[lang]}
          rows={r}
          fl={filterLabels(d, v.sch_search)}
          d={{ v5: d.v5, emirates: d.emirates, levels: d.levels, official: v.sch_official, empty: v.sch_empty, more: d.v4.show_more, region: d.filters.emirate, level: d.filters.level }}
        />
        <p className="mt-8 text-xs text-muted">{v.contentEnglish}</p>
      </Container>
    </>
  );
}
