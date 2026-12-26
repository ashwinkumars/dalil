import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { htmlLang, intlLocale, locales } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt, money } from "@/i18n/format";
import { countryBySlug, countryById, curOf, gulf } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { feeStats, local, yearCost } from "@/lib/big4";
import { Faq } from "@/components/Faq";
import { PageHeader } from "@/components/PageHeader";
import { PostLinks } from "@/components/PostLinks";
import { Container, PrimaryLink } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => gulf.map((g) => ({ lang, country: g.slug })));

async function load(params: PageProps<"/[lang]/cost/[country]">["params"]) {
  const c = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) notFound();
  return { ...c, g, name: countryName(g.id, htmlLang[c.lang]) };
}
export async function generateMetadata({ params }: PageProps<"/[lang]/cost/[country]">): Promise<Metadata> {
  const { lang, d, g, name } = await load(params);
  return pageMeta({ lang, path: `/cost/${g.slug}`, title: fmt(d.r2.coT, { country: name }), description: fmt(d.r2.coMeta, { country: name }), siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/cost/[country]">) {
  const { lang, d, g, name } = await load(params);
  const t = d.r2;
  const intl = intlLocale[lang];
  const s = feeStats(g.id);
  const y = yearCost(g.id);
  const L = (aed: number) => money(local(g.id, aed).n, countryById(g.id).currency, intl);
  const lines: [string, number | null][] = [[t.coRoom, y.room], [t.coLife, y.life], [t.coBus, y.bus], [t.b4Visa, y.visa], [t.coIns, y.insurance]];
  const cheap = s?.list[0];
  const faq: [string, string][] = s && cheap
    ? [
        [fmt(t.coQ1, { country: name }), fmt(t.coA1, { x: L(s.min), y: L(s.max), n: s.n, city: y.city, z: L(y.living) })],
        [fmt(t.coQ2, { country: name }), fmt(t.coA2, { name: cheap.u.name, x: money(cheap.u.fees!.bachelor![0], curOf(cheap.u), intl) })],
      ]
    : [];
  return (
    <>
      <PageHeader lang={lang} tone="electric" emoji="🧮" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name, href: `/${lang}/countries/${g.slug}` }, { name: d.nav.cost }]} title={fmt(t.coT, { country: name })} intro={faq[0]?.[1] ?? fmt(t.coMeta, { country: name })} />
      <Container className="max-w-5xl py-6 sm:py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-2xl font-extrabold">{t.coYear}</h2>
            <table className="card mt-3 w-full overflow-hidden text-sm sm:text-base">
              <tbody className="divide-y-2 divide-night/10">
                {lines.map(([l, v]) => <tr key={l}><th scope="row" className="p-3 text-start font-medium">{l}</th><td className="p-3 text-end font-bold">{v ? L(v) : t.pubNot}</td></tr>)}
                <tr className="bg-gold"><th scope="row" className="p-3 text-start font-extrabold">{t.coTotal}</th><td className="p-3 text-end font-display text-lg font-extrabold">{L(y.total)}</td></tr>
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted">{fmt(t.b4GulfLive, { city: y.city })}. {y.url ? <a href={y.url} target="_blank" rel="noopener nofollow" className="font-bold text-palm underline">Numbeo</a> : null}</p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-extrabold">{t.coCheap}</h2>
            {s ? (
              <ol className="card mt-3 divide-y-2 divide-night/10">
                {s.list.slice(0, 10).map(({ u }) => (
                  <li key={u.slug} className="flex items-center justify-between gap-3 p-3 text-sm sm:text-base">
                    <Link href={`/${lang}/universities/${u.slug}`} className="min-w-0 font-semibold underline underline-offset-2">{u.name}</Link>
                    <span className="shrink-0 font-bold">{money(u.fees!.bachelor![0], curOf(u), intl)}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="mt-3">{t.pubNot}</p>}
            <p className="mt-2 text-xs text-muted">{d.uni.feeNote}</p>
          </section>
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><PrimaryLink href={`/${lang}/cost-calculator`}>{t.coCalc}</PrimaryLink></div>
        <Faq title={d.uni.faq} items={faq} inLanguage={htmlLang[lang]} />
        <nav className="mt-10 flex flex-wrap gap-2" aria-label={t.exT}>
          {gulf.filter((x) => x.id !== g.id).map((x) => <Link key={x.id} href={`/${lang}/cost/${x.slug}`} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">{x.emoji} {countryName(x.id, htmlLang[lang])}</Link>)}
        </nav>
      </Container>
      <Container className="pb-12"><PostLinks lang={lang} d={d} country={g.id} topics={["cost"]} n={6} /></Container>
    </>
  );
}
