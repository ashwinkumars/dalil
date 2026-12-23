import type { Metadata } from "next";
import { htmlLang, intlLocale } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { cOf, gulf } from "@/data/countries-gcc";
import { countryName, flag } from "@/data/countries";
import { parentInfo } from "@/data/parents-gulf";
import { SUBJECTS } from "@/lib/study";
import { buildChecklist } from "@/lib/checklist";
import { ChecklistTool } from "@/components/ChecklistTool";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/checklist">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/checklist", title: d.r2.clT, description: d.r2.clMeta, siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/checklist">) {
  const { lang, d } = await ctx(params);
  const t = d.r2;
  const r = t as unknown as Record<string, string>;
  const pick = Object.fromEntries(Object.entries(r).filter(([k]) => /^(cl|g_|k_)/.test(k)));
  const steps = buildChecklist({ level: "bachelor", subject: "business", inside: false, authority: parentInfo.AE.authority.name, emergency: "999" });
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "HowTo", name: t.clT, description: t.clMeta, inLanguage: htmlLang[lang], step: steps.map((g) => ({ "@type": "HowToSection", name: r[`g_${g.g}`], itemListElement: g.items.map((i) => ({ "@type": "HowToStep", text: fmt(r[`k_${i.k}`], i.vars ?? {}) })) })) }} />
      <PageHeader lang={lang} tone="palm" emoji="✅" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navChecklist }]} title={t.clT} intro={t.clD} />
      <Container className="max-w-3xl py-6 sm:py-10">
        <ChecklistTool
          t={pick}
          levels={d.levels}
          subjects={Object.fromEntries(SUBJECTS.map((s) => [s, d.subjects[s]]))}
          lang={lang}
          intl={intlLocale[lang]}
          applyLabel={t.applyB}
          countries={gulf.map((g) => ({ id: g.id, name: countryName(g.id, htmlLang[lang]), flag: flag(g.id), authority: parentInfo[g.id].authority.name, emergency: parentInfo[g.id].emergency[0].n }))}
          unis={universities.map((u) => ({ slug: u.slug, name: u.name, c: cOf(u), levels: u.levels, subjects: u.subjects, ielts: u.req?.ielts, schol: u.card?.schol, url: u.admissions?.url ?? u.website, closes: u.admissions?.windows.filter((w) => w.closes).map((w) => ({ l: w.levels, d: w.closes! })) }))}
        />
      </Container>
    </>
  );
}
