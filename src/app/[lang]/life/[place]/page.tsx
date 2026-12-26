import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { htmlLang, intlLocale, locales, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { filterLabels } from "@/lib/filter-labels";
import { cityCards, cityCost, cityUnis } from "@/lib/life";
import { bestRank } from "@/lib/study";
import { cities, cityById, cityName, photoOf, type City } from "@/data/cities";
import { countryById, countryBySlug, gulf, type GulfCountry } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { Container, GhostLink, JsonLd, SectionTitle, UniCard } from "@/components/ui";
import { CityPhoto, TAG_EMOJI } from "@/components/CityBits";
import { LifeGrid } from "@/components/LifeGrid";
import { PostLinks } from "@/components/PostLinks";

type P = PageProps<"/[lang]/life/[place]">;
export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => [...gulf.map((g) => g.slug), ...cities.map((c) => c.id)].map((place) => ({ lang, place })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const { place } = await params;
  const c = cityById(place), g = countryBySlug(place);
  if (c) return pageMeta({ lang, path: `/life/${place}`, title: fmt(d.n1.lfCityT, { city: cityName(c, lang) }), description: fmt(d.n1.lfCityD, { city: cityName(c, lang), n: c.places.length }), siteName: d.meta.siteName });
  if (!g) return {};
  const country = countryName(g.id, htmlLang[lang]);
  return pageMeta({ lang, path: `/life/${place}`, title: fmt(d.n1.lfCT, { country }), description: fmt(d.n1.lfCD, { country }), siteName: d.meta.siteName });
}

export default async function PlacePage({ params }: P) {
  const { lang, d } = await ctx(params);
  const { place } = await params;
  const c = cityById(place), g = countryBySlug(place);
  if (c) return <CityPage c={c} lang={lang} d={d} />;
  if (g) return <CountryPage g={g} lang={lang} d={d} />;
  notFound();
}

const photosFor = (list: City[], lang: Locale, t: Dict["n1"]) => Object.fromEntries(list.map((c) => [c.id, <CityPhoto key={c.id} k={c.hero} alt={cityName(c, lang)} emoji={TAG_EMOJI[c.tags[0]]} credit={t.lfPhoto} className="aspect-[16/10] border-b-2 border-night" />]));

function CountryPage({ g, lang, d }: { g: GulfCountry; lang: Locale; d: Dict }) {
  const t = d.n1;
  const country = countryName(g.id, htmlLang[lang]);
  const list = cities.filter((c) => c.country === g.id);
  const places = list.flatMap((c) => c.places.map((p) => ({ ...p, city: c }))).filter((p) => p.photo && photoOf(p.photo)).slice(0, 12);
  return (
    <>
      <PageHeader lang={lang} tone="sun" emoji={g.emoji} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navLife, href: `/${lang}/life` }, { name: country }]} title={fmt(t.lfCityH, { city: country })} intro={fmt(t.lfCD, { country })} />
      <Container className="grid grid-cols-1 gap-12 py-6 sm:py-10">
        <SecurityNote lang={lang} d={d} country={g.id} />
        <LifeGrid lang={lang} intl={htmlLang[lang]} rows={cityCards(lang, list)} photos={photosFor(list, lang, t)} d={t} fl={filterLabels(d)} countryLabel={d.v5.country} unisLabel={d.v2.kindCount} />
        <section>
          <SectionTitle title={t.lfSee} />
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {places.map((p) => (
              <li key={p.city.id + p.name} className="card overflow-hidden">
                <CityPhoto k={p.photo} alt={p.name} credit={t.lfPhoto} emoji={TAG_EMOJI[p.tags[0]]} className="aspect-[4/3] border-b-2 border-night" />
                <div className="p-4"><h3 className="font-bold leading-snug" lang="en">{p.name}</h3><Link href={`/${lang}/life/${p.city.id}`} className="inline-flex min-h-11 items-center text-sm font-bold underline">{cityName(p.city, lang)}</Link></div>
              </li>
            ))}
          </ul>
        </section>
        <PostLinks lang={lang} d={d} country={g.id} topics={["life", "cost"]} />
        <div className="flex flex-wrap gap-3">
          <GhostLink href={`/${lang}/countries/${g.slug}`}>{country}</GhostLink>
          <GhostLink href={`/${lang}/careers/${g.slug}`}>{d.v3.nav_careers}</GhostLink>
          <GhostLink href={`/${lang}/life`}>{t.lfAll}</GhostLink>
        </div>
      </Container>
    </>
  );
}

function CityPage({ c, lang, d }: { c: City; lang: Locale; d: Dict }) {
  const t = d.n1;
  const g = countryById(c.country);
  const city = cityName(c, lang);
  const country = countryName(c.country, htmlLang[lang]);
  const cost = cityCost(c);
  const unis = cityUnis(c.id).sort((a, b) => bestRank(a.slug) - bestRank(b.slug));
  const others = cities.filter((x) => x.country === c.country && x.id !== c.id);
  const m = (n: number) => money(n, cost!.cur, intlLocale[lang]);
  const Bl = ({ e, h, l, bg = "bg-white" }: { e: string; h: string; l: string[]; bg?: string }) => (
    <section className={`card p-5 ${bg}`}>
      <h2 className="font-display text-xl font-extrabold"><span aria-hidden>{e}</span> {h}</h2>
      <ul className="mt-3 grid gap-2.5 leading-relaxed" lang="en">{l.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-current" />{x}</li>)}</ul>
    </section>
  );
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TouristDestination", name: city, description: c.lead, url: `${siteUrl}/${lang}/life/${c.id}`, ...(photoOf(c.hero) ? { image: photoOf(c.hero)!.u } : {}), containedInPlace: { "@type": "Country", name: country }, includesAttraction: c.places.map((p) => ({ "@type": "TouristAttraction", name: p.name, description: p.text, isAccessibleForFree: !!p.free })) }} />
      <PageHeader lang={lang} tone="sun" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navLife, href: `/${lang}/life` }, { name: country, href: `/${lang}/life/${g.slug}` }, { name: city }]} title={fmt(t.lfCityH, { city })}>
        <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-white/95 sm:text-lg" lang="en">{c.lead}</p>
        <p className="mt-4 flex flex-wrap gap-2">{c.tags.map((x) => <Link key={x} href={`/${lang}/life?tag=${x}`} className="inline-flex min-h-10 items-center rounded-full bg-white px-3.5 text-sm font-bold text-night"><span aria-hidden>{TAG_EMOJI[x]}</span>&nbsp;{t[`tg_${x}`]}</Link>)}</p>
      </PageHeader>
      <Container className="grid grid-cols-1 gap-12 py-6 sm:py-10">
        <SecurityNote lang={lang} d={d} country={c.country} />
        {photoOf(c.hero) ? <CityPhoto k={c.hero} alt={city} credit={t.lfPhoto} eager className="aspect-[4/3] rounded-3xl border-2 border-night sm:aspect-[21/9]" /> : null}
        <section>
          <SectionTitle title={t.lfSee} />
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.places.map((p) => (
              <li key={p.name} className="card flex flex-col overflow-hidden">
                {photoOf(p.photo) ? <CityPhoto k={p.photo} alt={p.name} credit={t.lfPhoto} emoji={TAG_EMOJI[p.tags[0]]} className="aspect-[16/10] border-b-2 border-night" /> : <span aria-hidden className="grid aspect-[16/6] place-items-center border-b-2 border-night bg-gold text-5xl">{TAG_EMOJI[p.tags[0]]}</span>}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-lg font-extrabold leading-snug" lang="en">{p.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed" lang="en">{p.text}</p>
                  <p className="mt-auto flex flex-wrap gap-1.5 pt-3">
                    {p.free ? <span className="rounded-full bg-ok-soft px-2.5 py-1 text-xs font-bold text-ok">{t.lfFree}</span> : null}
                    {p.tags.map((x) => <span key={x} className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-bold">{t[`tg_${x}`]}</span>)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <SectionTitle title={t.lfCost} />
          {cost ? (
            <>
              <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {([["🛏️", t.lfRoom, `${m(cost.shared[0])} – ${m(cost.shared[1])}`], ["🏠", t.lfStudio, `${m(cost.studio[0])} – ${m(cost.studio[1])}`], ["🚇", t.lfMove, m(cost.transport)], ["🍲", t.lfDaily, m(cost.living)]] as const).map(([e, l, v]) => (
                  <div key={l} className="card p-4"><dt className="text-sm font-bold text-muted"><span aria-hidden>{e}</span> {l}</dt><dd className="mt-1 font-display text-lg font-extrabold leading-snug sm:text-xl">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-muted">{cost.url ? <a href={cost.url} target="_blank" rel="noopener nofollow" className="underline">Numbeo, Dec 2026</a> : <span lang="en">Estimated from public rental listings and Dubai&apos;s cost level.</span>} <Link href={`/${lang}/cost-calculator`} className="ms-2 font-bold underline">{d.nav.cost}</Link></p>
            </>
          ) : <p className="card p-5">{t.lfNoCost} <Link href={`/${lang}/cost-calculator`} className="font-bold underline">{d.nav.cost}</Link></p>}
        </section>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Bl e="🎉" h={t.lfFun} l={c.fun} bg="bg-gold" />
          <Bl e="💚" h={t.lfWhy} l={c.why} />
          <Bl e="🧗" h={t.lfHard} l={c.hard} />
          <Bl e="👨‍👩‍👧" h={t.lfPar} l={c.parents} bg="bg-mango-soft" />
        </div>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {([["🚌", t.lfAround, c.around], ["☀️", t.lfWhen, c.weather], ["🎒", t.lfTrips, c.trips]] as const).map(([e, h, b]) => <div key={h} className="card p-5"><h2 className="font-display text-xl font-extrabold"><span aria-hidden>{e}</span> {h}</h2><p className="mt-2 leading-relaxed" lang="en">{b}</p></div>)}
        </section>
        {unis.length ? (
          <section>
            <SectionTitle title={fmt(t.lfUnis, { city })} action={unis.length > 6 ? <GhostLink href={`/${lang}/universities?q=${encodeURIComponent(c.name.en)}`}>{fmt(d.v2.kindCount, { n: unis.length })}</GhostLink> : undefined} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{unis.slice(0, 6).map((u) => <UniCard key={u.slug} u={u} lang={lang} d={d} />)}</div>
          </section>
        ) : null}
        <PostLinks lang={lang} d={d} city={c.id} country={c.country} topics={["life", "cost"]} />
        {others.length ? (
          <section>
            <h2 className="font-display text-xl font-extrabold">{fmt(t.lfOther, { country })}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{others.map((x) => <li key={x.id}><Link href={`/${lang}/life/${x.id}`} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">{cityName(x, lang)}</Link></li>)}<li><Link href={`/${lang}/life`} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-night px-4 text-sm font-bold text-white">{t.lfAll}</Link></li></ul>
          </section>
        ) : null}
        <p className="text-sm"><a href={c.guide.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1 underline">{t.lfGuide}: <span lang="en">{c.guide.label}</span> <ExternalLink className="size-3.5" aria-hidden /></a></p>
      </Container>
    </>
  );
}
