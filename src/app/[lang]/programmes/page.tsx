import type { Metadata } from "next";
import { Suspense } from "react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { htmlLang } from "@/i18n/config";
import { gulf } from "@/data/countries-gcc";
import { countryName, flag } from "@/data/countries";
import { allProgrammes, programmeStats, searchProgrammes } from "@/data/programmes";
import { filterLabels } from "@/lib/filter-labels";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeFinder } from "@/components/ProgrammeFinder";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/programmes">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/programmes", title: d.v6.pgMeta, description: fmt(d.v6.pgMetaD, programmeStats), siteName: d.meta.siteName });
}

export default async function Programmes({ params }: PageProps<"/[lang]/programmes">) {
  const { lang, d } = await ctx(params);
  const t = d.v6;
  const countries = gulf.map((g) => ({ v: g.id, l: countryName(g.id, htmlLang[lang]), emoji: flag(g.id), n: allProgrammes.filter((x) => x.country === g.id).length })).filter((x) => x.n);
  return (
    <>
      <PageHeader lang={lang} tone="gold" emoji="📘" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navProg }]} title={t.pgH} intro={fmt(t.pgIntro, programmeStats)} />
      <Container className="py-6 sm:py-10">
        <Suspense>
          <ProgrammeFinder lang={lang} d={t} fl={filterLabels(d, t.pgSearch)} first={searchProgrammes({})} countries={countries} subjects={d.subjects} />
        </Suspense>
        <p className="mt-8 text-sm text-muted">{t.upCheck}</p>
      </Container>
    </>
  );
}
