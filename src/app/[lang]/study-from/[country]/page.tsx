import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, Coins, Users, ShieldCheck, ArrowRight, ExternalLink } from "lucide-react";
import { hasLocale, htmlLang, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { hubCountries, countryBySlug, countryName, fallbackRates, flag } from "@/data/countries";
import { ruleFor, pick, pickList } from "@/data/recognition";
import { universities } from "@/data/universities";
import { estimateCost } from "@/lib/cost";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, PrimaryLink, SectionTitle, UniCard } from "@/components/ui";

export function generateStaticParams() {
  return hubCountries.map((c) => ({ country: c.slug }));
}
export const dynamicParams = false;

function names(lang: string, iso: string, d: Awaited<ReturnType<typeof getDictionary>>) {
  return iso === "AE" ? d.countryHub.residentsTitle : countryName(iso, htmlLang[lang as keyof typeof htmlLang]);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/study-from/[country]">): Promise<Metadata> {
  const { lang, country } = await params;
  const c = countryBySlug(country);
  if (!hasLocale(lang) || !c) return {};
  const d = await getDictionary(lang);
  const n = names(lang, c.iso, d);
  return pageMeta({
    lang,
    path: `/study-from/${c.slug}`,
    title: c.iso === "AE" ? d.countryHub.residentsH1 : fmt(d.countryHub.metaTitle, { country: n }),
    description: fmt(d.countryHub.metaDescription, { country: n, currency: c.currency }),
    siteName: d.meta.siteName,
  });
}

export default async function CountryHub({ params }: PageProps<"/[lang]/study-from/[country]">) {
  const { lang, country } = await params;
  const c = countryBySlug(country);
  if (!hasLocale(lang) || !c || !c.hub) notFound();
  const d = await getDictionary(lang);
  const intl = intlLocale[lang];
  const n = names(lang, c.iso, d);
  const rule = ruleFor(c.iso);
  const rate = fallbackRates[c.currency] ?? 1;
  const low = estimateCost({ tuition: 35000, emirate: "sharjah", housing: c.iso === "AE" ? "family" : "shared", lifestyle: "lean", scholarshipPct: 0 }).total;
  const high = estimateCost({ tuition: 100000, emirate: "dubai", housing: c.iso === "AE" ? "family" : "studio", lifestyle: "comfy", scholarshipPct: 0 }).total;
  const fromHome = universities.filter((u) => u.homeCountry === c.iso && c.iso !== "AE");
  const rest = universities
    .filter((u) => !fromHome.includes(u) && u.regulators.mohesr && u.fees && !u.emiratiPriority)
    .sort((a, b) => (c.iso === "AE" ? Number(b.modes.length > 1) - Number(a.modes.length > 1) : 0) || a.name.localeCompare(b.name));
  const list = [...fromHome, ...rest].slice(0, 9);
  const faqs: [string, string][] = [
    [`${d.rec.title} (${n})`, rule ? `${pick(rule.authority, lang)}. ${pick(rule.process, lang)}` : d.rec.keyIdeaBody],
    [d.countryHub.costTitle, fmt(d.countryHub.costBody, { low: money(low * rate, c.currency, intl), high: money(high * rate, c.currency, intl) })],
    [d.countryHub.faqVisa, d.countryHub.faqVisaAns],
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: htmlLang[lang], mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <PageHeader
        lang={lang}
        dark
        crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: n }]}
        title={c.iso === "AE" ? d.countryHub.residentsH1 : `${flag(c.iso)} ${fmt(d.countryHub.h1, { country: n })}`}
        intro={c.iso === "AE" ? d.countryHub.residentsIntro : undefined}
      >
        <dl className="mt-6 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
          {c.iso !== "AE" ? (
            <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
              <dt className="flex items-center gap-1.5 text-xs text-sand-200"><Plane className="size-4" aria-hidden /> {d.countryHub.flight}</dt>
              <dd className="mt-1 font-display text-xl font-semibold" dir="ltr">{fmt(d.countryHub.hours, { n: c.flightHours })}</dd>
            </div>
          ) : null}
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
            <dt className="flex items-center gap-1.5 text-xs text-sand-200"><Coins className="size-4" aria-hidden /> {d.countryHub.costTitle}</dt>
            <dd className="mt-1 font-display text-xl font-semibold">{money(low * rate, c.currency, intl, true)} – {money(high * rate, c.currency, intl, true)}</dd>
          </div>
          {c.iso !== "AE" ? (
            <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
              <dt className="flex items-center gap-1.5 text-xs text-sand-200"><Users className="size-4" aria-hidden /> {d.countryHub.community}</dt>
              <dd className="mt-1 text-sm">{fmt(d.countryHub.communityBody, { country: n })}</dd>
            </div>
          ) : null}
        </dl>
        <div className="mt-6">
          <PrimaryLink href={`/${lang}/match?c=${c.iso}`}>{d.countryHub.startHere} <ArrowRight className="flip-rtl size-4" aria-hidden /></PrimaryLink>
        </div>
      </PageHeader>

      <Container className="grid grid-cols-1 gap-8 py-10 lg:grid-cols-[1fr_1fr]">
        {rule ? (
          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><ShieldCheck className="size-6 text-ok" aria-hidden /> {d.countryHub.recognitionTitle}</h2>
            <p className="mt-3 font-semibold">{pick(rule.authority, lang)}</p>
            <p className="mt-1 text-sm text-muted">{pick(rule.process, lang)}</p>
            <ul className="mt-4 list-disc space-y-1.5 ps-5 text-sm">
              {pickList(rule.points, lang).map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <a href={rule.url} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 font-semibold text-palm hover:underline">{d.rec.officialSource} <ExternalLink className="size-4" aria-hidden /></a>
              <Link href={`/${lang}/recognition`} className="font-semibold text-sun-dark">{d.nav.recognition} →</Link>
            </div>
            <p className="mt-3 text-xs text-muted">{d.rec.disclaimer}</p>
          </section>
        ) : null}
        <section className="card p-6">
          <h2 className="font-display text-2xl font-bold">{d.countryHub.costTitle}</h2>
          <p className="mt-2 text-muted">{fmt(d.countryHub.costBody, { low: money(low * rate, c.currency, intl), high: money(high * rate, c.currency, intl) })}</p>
          <Link href={`/${lang}/cost-calculator?c=${c.iso}`} className="mt-4 inline-flex items-center gap-1 font-semibold text-sun-dark">{d.nav.cost} <ArrowRight className="flip-rtl size-4" aria-hidden /></Link>
          <h3 className="mt-6 font-semibold">{d.countryHub.faqVisa}</h3>
          <p className="mt-1 text-sm text-muted">{d.countryHub.faqVisaAns}</p>
        </section>
      </Container>

      <Container className="pb-6">
        <SectionTitle title={fmt(d.countryHub.unisTitle, { country: n })} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => <UniCard key={u.slug} u={u} lang={lang} d={d} />)}
        </div>
      </Container>
    </>
  );
}
