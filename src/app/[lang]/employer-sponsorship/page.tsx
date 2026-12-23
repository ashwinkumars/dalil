import type { Metadata } from "next";
import { htmlLang, intlLocale } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { SponsorPack } from "@/components/SponsorPack";
import { Faq } from "@/components/Faq";
import { PageHeader } from "@/components/PageHeader";
import { Container, PrimaryLink } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/employer-sponsorship">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/employer-sponsorship", title: d.r2.spT, description: d.r2.spMeta, siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/employer-sponsorship">) {
  const { lang, d } = await ctx(params);
  const t = d.r2;
  const pick = Object.fromEntries(Object.entries(t).filter(([k]) => /^(sp|clPrint)/.test(k)));
  return (
    <>
      <PageHeader lang={lang} tone="electric" emoji="🤝" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navSponsor }]} title={t.spT} intro={t.spD} />
      <Container className="py-6 sm:py-10">
        <SponsorPack t={pick} intl={intlLocale[lang]} copied={d.common.copied} />
        <section className="card mt-6 p-5 sm:p-6">
          <h2 className="font-display text-2xl font-extrabold">{t.spTerms}</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">{[t.st1, t.st2, t.st3, t.st4, t.st5, t.st6].map((x) => <li key={x} className="flex gap-2"><span aria-hidden>✍️</span>{x}</li>)}</ul>
          <p className="mt-4 text-sm text-muted">{t.spLaw}</p>
        </section>
        <Faq title={t.spAsk} inLanguage={htmlLang[lang]} items={[[t.sq1, t.sa1], [t.sq2, t.sa2], [t.sq3, t.sa3], [t.sq4, t.sa4]]} />
        <div className="mt-6"><PrimaryLink href={`/${lang}/universities?mode=evening`}>{t.spFind}</PrimaryLink></div>
      </Container>
    </>
  );
}
