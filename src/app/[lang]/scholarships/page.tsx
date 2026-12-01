import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { emirates } from "@/data/emirates";
import { media } from "@/data/media";
import { details } from "@/data/details";
import { PageHeader } from "@/components/PageHeader";
import { Container, badgeText } from "@/components/ui";
import { ScholarshipFinder, type SchUni } from "@/components/ScholarshipFinder";

function rows(d: Awaited<ReturnType<typeof ctx>>["d"]): SchUni[] {
  return universities
    .filter((u) => details[u.slug]?.scholarships.length)
    .map((u) => ({
      slug: u.slug,
      name: u.name,
      initials: badgeText(u),
      website: u.website,
      logo: media[u.slug]?.logo,
      emirate: u.emirate,
      emirateLabel: d.emirates[u.emirate],
      pageUrl: details[u.slug]!.scholarshipsUrl,
      items: details[u.slug]!.scholarships,
    }))
    .sort((a, b) => b.items.length - a.items.length);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/scholarships">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const r = rows(d);
  const n = r.reduce((s, u) => s + u.items.length, 0);
  return pageMeta({ lang, path: "/scholarships", title: `${d.v3.sch_title} | ${d.meta.siteName}`, description: fmt(d.v3.sch_sub, { n, u: r.length }), siteName: d.meta.siteName });
}

export default async function ScholarshipsPage({ params }: PageProps<"/[lang]/scholarships">) {
  const { lang, d } = await ctx(params);
  const r = rows(d);
  const n = r.reduce((s, u) => s + u.items.length, 0);
  const v = d.v3;
  return (
    <>
      <PageHeader
        lang={lang}
        tone="gold"
        emoji="🏅"
        crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: v.nav_scholarships }]}
        title={v.sch_title}
        intro={fmt(v.sch_sub, { n, u: r.length })}
      />
      <Container className="py-8 sm:py-12">
        <p className="mb-6 rounded-2xl border-2 border-night bg-warn-soft p-4 text-sm font-medium">⚠️ {v.sch_tip}</p>
        <ScholarshipFinder
          lang={lang}
          unis={r}
          emirates={emirates.map((e) => [e.id, d.emirates[e.id]] as [string, string]).filter(([id]) => r.some((u) => u.emirate === id))}
          labels={{
            search: v.sch_search,
            level: v.sch_level,
            value: v.sch_value,
            eligibility: v.sch_eligibility,
            official: v.sch_official,
            all: v.tours_all,
            ug: d.levels.bachelor,
            pg: d.levels.master,
            empty: v.sch_empty,
            count: v.sch_count,
            emirate: d.filters.emirate,
          }}
        />
        <p className="mt-8 text-xs text-muted">{v.contentEnglish}</p>
      </Container>
    </>
  );
}
