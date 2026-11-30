import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { Container, SourceList } from "@/components/ui";
import { universities } from "@/data/universities";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/about", title: d.about.metaTitle, description: d.about.metaDescription, siteName: d.meta.siteName });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang, d } = await ctx(params);
  const a = d.about;
  const verified = universities.filter((u) => u.dataQuality === "verified").length;
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: a.title }]} title={a.title} />
      <Container className="max-w-3xl space-y-8 py-10">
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
          <p className="mt-3 text-sm"><b>{universities.length}</b> · ✓ {verified}</p>
          <SourceList
            label={d.common.sources}
            sources={[
              "https://www.mohesr.gov.ae/EN/Pages/licensedinstitutions.aspx",
              "https://caa.ae/Pages/Institutes/All.aspx",
              "https://caa.ae/Pages/FAQs.aspx",
              "https://web.khda.gov.ae/en/education-directory/Higher-Education",
              "https://www.adek.gov.ae/en/Education-System/Higher-Education/List-of-Higher-Education-Institutions-in-Abu-Dhabi",
              "https://dok.rak.ae/",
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
