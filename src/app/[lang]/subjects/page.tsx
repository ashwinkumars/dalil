import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { SUBJECTS } from "@/lib/study";
import { subjectGuides } from "@/data/subject-guides";
import { universities } from "@/data/universities";
import { PageHeader } from "@/components/PageHeader";
import { Container, GhostLink, JsonLd } from "@/components/ui";
import { SubjectGrid } from "@/components/SubjectUnis";

export async function generateMetadata({ params }: PageProps<"/[lang]/subjects">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/subjects", title: d.n1.sbMeta, description: d.n1.sbMetaD, siteName: d.meta.siteName });
}

export default async function SubjectsPage({ params }: PageProps<"/[lang]/subjects">) {
  const { lang, d } = await ctx(params);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: d.n1.sbH, itemListElement: SUBJECTS.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: d.subjects[s], url: `${siteUrl}/${lang}/subjects/${s}` })) }} />
      <PageHeader lang={lang} tone="palm" emoji="📚" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.n1.navSubj }]} title={d.n1.sbH} intro={d.n1.sbIntro} />
      <Container className="py-6 sm:py-10">
        <SubjectGrid lang={lang} d={d.n1} items={SUBJECTS.map((s) => ({ id: s, name: d.subjects[s], emoji: subjectGuides[s].emoji, lead: subjectGuides[s].lead, interests: subjectGuides[s].interests, n: universities.filter((u) => u.subjects.includes(s)).length }))} />
        <div className="mt-10 flex flex-wrap gap-3"><GhostLink href={`/${lang}/match`}>{d.nav.match}</GhostLink><GhostLink href={`/${lang}/careers`}>{d.v3.nav_careers}</GhostLink></div>
      </Container>
    </>
  );
}
