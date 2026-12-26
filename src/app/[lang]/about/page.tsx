import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, SourceList } from "@/components/ui";
import Link from "next/link";
import { siteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/about", title: d.about.metaTitle, description: d.about.metaDescription, siteName: d.meta.siteName });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang, d } = await ctx(params);
  const a = d.about;
  const t = d.n1;
  const uses = [["/match", "✨", d.nav.match], ["/universities", "🎓", d.nav.universities], ["/rankings", "🏆", t.navRank], ["/subjects", "📚", t.navSubj], ["/life", "🏙️", t.navLife], ["/cost-calculator", "🧮", d.nav.cost], ["/scholarships", "🏅", d.v3.nav_scholarships], ["/careers", "🚀", d.v3.nav_careers], ["/apply", "📝", d.ap.nav], ["/faq", "❓", t.navFaq]] as const;
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: a.title }]} title={a.title} intro={t.abB2} tone="gold" emoji="🧭" />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", url: `${siteUrl}/${lang}/about`, mainEntity: { "@type": "Organization", name: "Dalil", url: siteUrl, parentOrganization: { "@type": "Organization", name: "Ubrik", url: "https://ubrik.com" } } }} />
      <Container className="max-w-3xl space-y-8 py-10">
        <section className="card p-6">
          <h2 className="font-display text-2xl font-bold">{t.abBuiltT}</h2>
          <p className="mt-3 text-lg leading-relaxed">{t.abB1}</p>
          <a href="https://ubrik.com" target="_blank" rel="noopener" className="btn-pop mt-4 inline-flex min-h-12 items-center rounded-2xl bg-white px-5 font-bold">{t.abSite}</a>
        </section>
        <section className="rounded-3xl border-2 border-night bg-mango-soft p-6">
          <h2 className="font-display text-xl font-bold">{t.abDiscT}</h2>
          <p className="mt-2 leading-relaxed">{t.abDisc}</p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">{t.abUseT}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {uses.map(([h, e, l]) => <li key={h}><Link href={`/${lang}${h}`} className="card flex h-full min-h-14 items-center gap-2 p-3 font-bold hover:bg-gold"><span aria-hidden className="text-xl">{e}</span>{l}</Link></li>)}
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="font-display text-2xl font-bold">{a.promiseTitle}</h2>
          <ul className="mt-4 space-y-3">
            {a.promise.map((p) => (
              <li key={p} className="flex gap-2"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />{p}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">{a.dataTitle}</h2>
          <p className="mt-3 leading-relaxed text-muted">{a.data}</p>
          <SourceList
            label={d.common.sources}
            sources={[
              "https://www.mohesr.gov.ae/EN/Pages/licensedinstitutions.aspx",
              "https://caa.ae/Pages/Institutes/All.aspx",
              "https://caa.ae/Pages/FAQs.aspx",
              "https://web.khda.gov.ae/en/education-directory/Higher-Education",
              "https://www.adek.gov.ae/en/Education-System/Higher-Education/List-of-Higher-Education-Institutions-in-Abu-Dhabi",
              "https://dok.rak.ae/",
              "https://www.moe.gov.sa/",
              "https://etec.gov.sa/",
              "https://www.edu.gov.qa/",
              "https://www.moheri.gov.om/",
              "https://hec.gov.bh/",
              "https://www.puc.edu.kw/",
            ]}
          />
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">{a.matchTitle}</h2>
          <p className="mt-3 leading-relaxed text-muted">{a.match}</p>
        </section>
        <section className="rounded-2xl bg-sun-soft p-6">
          <h2 className="font-display text-xl font-bold">{a.correctTitle}</h2>
          <p className="mt-2">{a.correct}</p>
          <a href={`/${lang}/contact`} className="mt-3 inline-block font-semibold text-sun-dark">{d.common.talkToHuman} →</a>
        </section>
      </Container>
    </>
  );
}
