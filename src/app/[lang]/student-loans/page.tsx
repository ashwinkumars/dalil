import type { Metadata } from "next";
import Link from "next/link";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { countries, countryName, flag } from "@/data/countries";
import { loanMyths, loans, loansNone } from "@/data/loans";
import { LoanHow } from "@/components/Loans";
import { PageHeader } from "@/components/PageHeader";
import { Container, GhostLink } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/student-loans">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/student-loans", title: d.r2.loT, description: fmt(d.r2.loMeta, { n: loans.length }), siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/student-loans">) {
  const { lang, d } = await ctx(params);
  const t = d.r2;
  const n = (iso: string) => countryName(iso, htmlLang[lang]);
  return (
    <>
      <PageHeader lang={lang} tone="gold" emoji="🏦" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navLoans }]} title={t.loT} intro={t.loD} />
      <Container className="max-w-5xl py-6 sm:py-10">
        <h2 className="font-display text-2xl font-extrabold">{t.loPick}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {loans.map((l) => {
            const best = l.lenders.some((x) => x.gulf === "yes") ? "yes" : l.lenders.some((x) => x.gulf === "ask") ? "ask" : "no";
            return (
              <li key={l.iso}>
                <Link href={`/${lang}/student-loans/${countries.find((c) => c.iso === l.iso)!.slug}`} className="card flex h-full flex-col gap-1 p-4">
                  <span className="text-3xl" aria-hidden>{flag(l.iso)}</span>
                  <span className="font-display text-lg font-bold leading-tight">{n(l.iso)}</span>
                  <span className={`text-xs font-bold ${{ yes: "text-ok", ask: "text-warn", no: "text-risk" }[best]}`}>{{ yes: t.loYes, ask: t.loAsk, no: t.loNo }[best]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted">{fmt(t.loNone, { list: loansNone.map(n).join(", ") })}</p>
        <p className="mt-2 text-sm text-muted">{t.loMyth}: {loanMyths.map((m) => <span key={m.name} lang="en"><a className="font-bold text-palm underline" href={m.url} target="_blank" rel="noopener nofollow">{m.name}</a>. {m.note}</span>)}</p>
        <LoanHow t={t} />
        <h2 className="mt-10 font-display text-2xl font-extrabold">{t.loOther}</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <GhostLink href={`/${lang}/scholarships`}>{d.v3.nav_scholarships}</GhostLink>
          <GhostLink href={`/${lang}/employer-sponsorship`}>{t.navSponsor}</GhostLink>
          <GhostLink href={`/${lang}/cost-calculator`}>{d.nav.cost}</GhostLink>
        </div>
        <p className="mt-8 text-xs text-muted">{t.loNote}</p>
      </Container>
    </>
  );
}
