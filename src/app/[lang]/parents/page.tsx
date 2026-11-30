import type { Metadata } from "next";
import Link from "next/link";
import { CheckSquare, FileText, ArrowRight, ShieldCheck } from "lucide-react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { keyFacts } from "@/data/facts";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, PrimaryLink } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/parents">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/parents", title: d.parents.metaTitle, description: d.parents.metaDescription, siteName: d.meta.siteName });
}

export default async function ParentsPage({ params }: PageProps<"/[lang]/parents">) {
  const { lang, d } = await ctx(params);
  const pa = d.parents;
  const faqs: [string, string][] = [
    [pa.q1, pa.a1], [pa.q2, pa.a2], [pa.q3, pa.a3], [pa.q4, pa.a4], [pa.q5, pa.a5], [pa.q6, pa.a6],
  ];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: htmlLang[lang], mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <PageHeader lang={lang} dark crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: pa.title }]} title={pa.h1} intro={pa.sub}>
        <div className="mt-6 flex flex-wrap gap-3">
          <PrimaryLink href={`/${lang}/match?who=parent`}>{d.report.startAsParent} <ArrowRight className="flip-rtl size-4" aria-hidden /></PrimaryLink>
        </div>
      </PageHeader>
      <Container className="grid grid-cols-1 gap-8 py-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="divide-y divide-night/10 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
          {faqs.map(([q, a], i) => (
            <details key={q} className="group p-5" open={i < 2}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold">
                {q}
                <span className="text-2xl text-sun transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
        <aside className="space-y-5">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold"><FileText className="size-5 text-sun" aria-hidden /> {pa.reportTitle}</h2>
            <p className="mt-2 text-muted">{pa.reportSub}</p>
            <Link href={`/${lang}/match?who=parent`} className="mt-4 inline-flex items-center gap-1 font-semibold text-sun-dark">{pa.reportCta} <ArrowRight className="flip-rtl size-4" aria-hidden /></Link>
          </div>
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold"><CheckSquare className="size-5 text-palm" aria-hidden /> {pa.checklistTitle}</h2>
            <ul className="mt-3 space-y-2.5">
              {pa.checklist.map((c) => (
                <li key={c} className="flex gap-2 text-sm"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />{c}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted">
            <a href={keyFacts.safestCities.source} target="_blank" rel="noopener nofollow" className="underline">u.ae</a> ·{" "}
            <a href={keyFacts.studentVisa.source} target="_blank" rel="noopener nofollow" className="underline">u.ae student visa</a> ·{" "}
            <a href={keyFacts.goldenVisaTopGraduates.source} target="_blank" rel="noopener nofollow" className="underline">Golden Visa</a>
          </p>
        </aside>
      </Container>
    </>
  );
}
