import type { Metadata } from "next";
import { Lightbulb } from "lucide-react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { slimUniversities } from "@/data/universities";
import { recognitionRules, pick } from "@/data/recognition";
import { countryName, flag } from "@/data/countries";
import { RecognitionWidget } from "@/components/RecognitionWidget";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/recognition">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/recognition", title: d.rec.metaTitle, description: d.rec.metaDescription, siteName: d.meta.siteName });
}

export default async function RecognitionPage({ params }: PageProps<"/[lang]/recognition">) {
  const { lang, d } = await ctx(params);
  const intl = htmlLang[lang];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: intl,
          mainEntity: recognitionRules.map((r) => ({
            "@type": "Question",
            name: `${d.rec.title} — ${countryName(r.iso, intl)}`,
            acceptedAnswer: { "@type": "Answer", text: `${pick(r.authority, lang)}. ${pick(r.process, lang)}` },
          })),
        }}
      />
      <PageHeader lang={lang} dark crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.nav.recognition }]} title={d.rec.title} intro={d.rec.intro} />
      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <Lightbulb className="size-5 text-gold" aria-hidden /> {d.rec.keyIdea}
            </h2>
            <p className="mt-3 leading-relaxed text-muted">{d.rec.keyIdeaBody}</p>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {recognitionRules.map((r) => (
              <li key={r.iso} className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm ring-1 ring-night/5">
                <span aria-hidden>{flag(r.iso)}</span>
                {countryName(r.iso, intl)}
              </li>
            ))}
          </ul>
        </div>
        <RecognitionWidget lang={lang} intl={intl} d={{ ...d.rec, chooseCountry: d.uni.chooseCountry, anyUni: d.cost.anyUni }} unis={slimUniversities()} />
      </Container>
    </>
  );
}
