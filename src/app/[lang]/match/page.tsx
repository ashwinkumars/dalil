import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, htmlLang } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";
import { slimUniversities } from "@/data/universities";
import { Matcher } from "@/components/Matcher";
import { Container, Breadcrumbs } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/match">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = await getDictionary(lang);
  return pageMeta({ lang, path: "/match", title: d.match.metaTitle, description: d.match.metaDescription, siteName: d.meta.siteName });
}

export default async function MatchPage({ params }: PageProps<"/[lang]/match">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  const { match, levels, subjects, emirates, modes, types, common, v2 } = d;
  return (
    <Container className="py-6 sm:py-10">
      <Breadcrumbs lang={lang} items={[{ name: common.breadcrumbHome, href: `/${lang}` }, { name: match.title }]} />
      <h1 className="sr-only">{match.title}</h1>
      <div className="mt-6">
        <Suspense fallback={<div className="card mx-auto h-96 max-w-2xl animate-pulse" />}>
          <Matcher lang={lang} intl={htmlLang[lang]} d={{ match, levels, subjects, emirates, modes, types, common, v2 }} unis={slimUniversities()} />
        </Suspense>
      </div>
    </Container>
  );
}
