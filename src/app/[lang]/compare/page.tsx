import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { countryName } from "@/data/countries";
import { pairs } from "@/lib/versus";
import { htmlLang, intlLocale } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { slim, universities } from "@/data/universities";
import { rankings } from "@/data/rankings";
import { CompareView } from "@/components/CompareView";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/compare">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/compare", title: d.compare.metaTitle, description: d.compare.metaDescription, siteName: d.meta.siteName });
}

export default async function ComparePage({ params }: PageProps<"/[lang]/compare">) {
  const { lang, d } = await ctx(params);
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.compare.title }]} title={d.compare.title} intro={d.v5.c_intro} />
      <Container className="py-5 sm:py-8">
        <Suspense fallback={null}>
          <CompareView lang={lang} intl={intlLocale[lang]} unis={universities.map((u) => ({ ...slim(u), founded: u.founded, ranks: rankings[u.slug], nProgs: u.programs?.length }))} d={{ types: d.types, emirates: d.emirates, levels: d.levels, common: d.common, uni: d.uni, v2: d.v2, v4: d.v4, v5: d.v5, subjects: d.subjects, compare: d.compare, modes: d.modes }} />
        </Suspense>
        <section className="mt-12">
          <h2 className="font-display text-2xl font-extrabold">{d.r2.vsMore}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {pairs().map((x) => (
              <li key={x.slug}>
                <Link href={`/${lang}/compare/${x.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold ring-1 ring-night/20 hover:bg-gold">
                  {[x.a, x.b].map((s) => (s.kind === "uni" ? (s.u.shortName ?? s.u.name) : countryName(s.id, htmlLang[lang]))).join(" / ")}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
