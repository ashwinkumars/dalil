import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Home, Bus, MapPin, ShieldCheck } from "lucide-react";
import { hasLocale, intlLocale, htmlLang } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { emirates } from "@/data/emirates";
import type { EmirateId } from "@/data/types";
import { keyFacts } from "@/data/facts";
import { universities } from "@/data/universities";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, SectionTitle, UniCard } from "@/components/ui";
import { siteUrl } from "@/lib/site";
import { careers } from "@/data/careers";
import { EmirateCareersBlock } from "@/components/EmirateCareersBlock";
import Link from "next/link";

export function generateStaticParams() {
  return emirates.map((e) => ({ emirate: e.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/emirates/[emirate]">): Promise<Metadata> {
  const { lang, emirate } = await params;
  const e = emirates.find((x) => x.id === emirate);
  if (!hasLocale(lang) || !e) return {};
  const d = await getDictionary(lang);
  const name = d.emirates[e.id];
  return pageMeta({ lang, path: `/emirates/${e.id}`, title: fmt(d.emirate.metaTitle, { emirate: name }), description: fmt(d.emirate.metaDescription, { emirate: name }), siteName: d.meta.siteName });
}

export default async function EmiratePage({ params }: PageProps<"/[lang]/emirates/[emirate]">) {
  const { lang, emirate } = await params;
  const e = emirates.find((x) => x.id === emirate);
  if (!hasLocale(lang) || !e) notFound();
  const d = await getDictionary(lang);
  const intl = intlLocale[lang];
  const name = d.emirates[e.id as EmirateId];
  const list = universities.filter((u) => u.emirate === e.id);
  const safety = keyFacts.safestCities.ranks[e.id];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Place", name, inLanguage: htmlLang[lang], geo: { "@type": "GeoCoordinates", latitude: e.lat, longitude: e.lng }, containedInPlace: { "@type": "Country", name: "United Arab Emirates" }, url: `${siteUrl}/${lang}/emirates/${e.id}` }} />
      <PageHeader lang={lang} tone="sun" emoji="🏙️" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.nav.emirates }, { name }]} title={fmt(d.emirate.h1, { emirate: name })} intro={d.emirateBlurb[e.id as EmirateId]}>
        <nav className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4" aria-label={d.nav.emirates}>
          {emirates.map((x) => (
            <a key={x.id} href={`/${lang}/emirates/${x.id}`} aria-current={x.id === e.id ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${x.id === e.id ? "bg-white text-night" : "bg-white/10 text-white ring-1 ring-white/20"}`}>
              {d.emirates[x.id]}
            </a>
          ))}
        </nav>
      </PageHeader>
      <Container className="pt-6"><SecurityNote lang={lang} d={d} country="AE" /></Container>
      <Container className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-palm"><Home className="size-4" aria-hidden /> {d.emirate.rent}</h2>
          <p className="mt-2 text-sm">{d.cost.h_shared}: <b>{money(e.rent.shared[0], "AED", intl)}–{money(e.rent.shared[1], "AED", intl)}</b> {d.common.perMonth}</p>
          <p className="mt-1 text-sm">{d.cost.h_studio}: <b>{money(e.rent.studio[0], "AED", intl)}–{money(e.rent.studio[1], "AED", intl)}</b> {d.common.perMonth}</p>
        </div>
        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-palm"><Bus className="size-4" aria-hidden /> {d.cost.transport}</h2>
          <p className="mt-2 text-sm">≈ <b>{money(e.transport, "AED", intl)}</b> {d.common.perMonth}</p>
        </div>
        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-palm"><MapPin className="size-4" aria-hidden /> {d.emirate.areas}</h2>
          <p className="mt-2 text-sm" lang="en">{e.areas.join(" · ")}</p>
        </div>
        {safety ? (
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ok"><ShieldCheck className="size-4" aria-hidden /> {d.report.safetyTitle}</h2>
            <p className="mt-2 font-display text-3xl font-bold">#{safety}</p>
            <a href={keyFacts.safestCities.source} target="_blank" rel="noopener nofollow" className="text-xs text-muted underline">Numbeo via u.ae</a>
          </div>
        ) : null}
      </Container>
      {careers.emirates[e.id] ? (
        <Container className="pb-12">
          {careers.emirates[e.id]!.tagline ? (
            <p className="mb-6 font-display text-2xl font-extrabold text-palm sm:text-3xl" lang="en">
              “{careers.emirates[e.id]!.tagline}”
            </p>
          ) : null}
          <EmirateCareersBlock c={careers.emirates[e.id]!} d={d} name={name} />
          <p className="mt-4 text-xs text-muted">{d.v3.contentEnglish}</p>
          <Link href={`/${lang}/careers`} className="btn-pop mt-5 inline-flex h-11 items-center rounded-xl bg-white px-4 text-sm font-bold">
            {d.v3.em_more} →
          </Link>
        </Container>
      ) : null}
      <Container>
        <SectionTitle title={fmt(d.emirate.unis, { emirate: name })} sub={fmt(d.common.results, { n: list.length })} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => <UniCard key={u.slug} u={u} lang={lang} d={d} />)}
        </div>
        <p className="mt-6 text-xs text-muted">{d.cost.assumptions}</p>
      </Container>
    </>
  );
}
