import type { Metadata } from "next";
import { htmlLang } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { filterLabels } from "@/lib/filter-labels";
import raw from "@/content/faq.gen.json";
import { PageHeader } from "@/components/PageHeader";
import { SecurityNote } from "@/components/SecurityNote";
import { Container, JsonLd, PrimaryLink } from "@/components/ui";
import { FaqRepo, type FaqRow } from "@/components/FaqRepo";
import { PostLinks } from "@/components/PostLinks";

const rows = raw as FaqRow[];

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/faq", title: d.n1.fqMeta, description: fmt(d.n1.fqMetaD, { n: rows.length }), siteName: d.meta.siteName });
}

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { lang, d } = await ctx(params);
  const t = d.n1;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "en", mainEntity: rows.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }} />
      <PageHeader lang={lang} tone="electric" emoji="❓" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navFaq }]} title={t.fqH} intro={fmt(t.fqIntro, { n: rows.length })} />
      <Container className="grid grid-cols-1 gap-10 py-6 sm:py-10">
        <SecurityNote lang={lang} d={d} />
        <FaqRepo lang={lang} intl={htmlLang[lang]} rows={rows} d={t} fl={filterLabels(d)} labels={{ country: d.v5.country, more: d.v4.show_more, read: d.common.learnMore }} />
        <section id="ask" className="card scroll-mt-24 bg-gold p-6 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">{t.fqAskT}</h2>
          <p className="mb-4 mt-2 text-lg">{t.fqAskB}</p>
          <PrimaryLink href={`/${lang}/contact`}>{t.fqAsk}</PrimaryLink>
        </section>
        <PostLinks lang={lang} d={d} topics={["study", "visa", "cost"]} />
      </Container>
    </>
  );
}
