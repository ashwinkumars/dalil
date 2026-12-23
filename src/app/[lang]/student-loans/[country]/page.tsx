import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { htmlLang, locales } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { countries, countryName, flag } from "@/data/countries";
import { loans } from "@/data/loans";
import { LenderCard, LoanHow } from "@/components/Loans";
import { Faq } from "@/components/Faq";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";

const slugOf = (iso: string) => countries.find((c) => c.iso === iso)!.slug;
export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => loans.map((l) => ({ lang, country: slugOf(l.iso) })));

async function load(params: PageProps<"/[lang]/student-loans/[country]">["params"]) {
  const c = await ctx(params);
  const { country } = await params;
  const l = loans.find((x) => slugOf(x.iso) === country);
  if (!l) notFound();
  return { ...c, l, country, name: countryName(l.iso, htmlLang[c.lang]) };
}
export async function generateMetadata({ params }: PageProps<"/[lang]/student-loans/[country]">): Promise<Metadata> {
  const { lang, d, country, name } = await load(params);
  return pageMeta({ lang, path: `/student-loans/${country}`, title: fmt(d.r2.loCT, { country: name }), description: fmt(d.r2.loCMeta, { country: name }), siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/student-loans/[country]">) {
  const { lang, d, l, name } = await load(params);
  const t = d.r2;
  const yes = l.lenders.filter((x) => x.gulf === "yes");
  return (
    <>
      <PageHeader lang={lang} tone="gold" emoji={flag(l.iso)} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navLoans, href: `/${lang}/student-loans` }, { name }]} title={fmt(t.loCT, { country: name })} />
      <Container className="max-w-5xl py-6 sm:py-10">
        <p className="text-lg font-medium leading-relaxed" lang="en">{l.summary}</p>
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">{[...l.lenders].sort((a, b) => ["yes", "ask", "no"].indexOf(a.gulf) - ["yes", "ask", "no"].indexOf(b.gulf)).map((x) => <LenderCard key={x.name} l={x} t={t} />)}</ul>
        <LoanHow t={t} />
        {lang === "en" ? <Faq title={d.uni.faq} inLanguage="en" items={[[`Can I get a student loan from ${name} to study in the Gulf?`, `${l.summary}${yes.length ? ` Options that cover study in the Gulf: ${yes.map((x) => x.name).join("; ")}.` : ""}`]]} /> : null}
        <nav className="mt-10 flex flex-wrap gap-2" aria-label={t.navLoans}>
          {loans.filter((x) => x.iso !== l.iso).map((x) => <Link key={x.iso} href={`/${lang}/student-loans/${slugOf(x.iso)}`} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">{flag(x.iso)} {countryName(x.iso, htmlLang[lang])}</Link>)}
        </nav>
        <p className="mt-8 text-xs text-muted">{t.loNote} {fmt(t.upd, { date: "2026-12-23" })}. {d.v3.contentEnglish}</p>
      </Container>
    </>
  );
}
