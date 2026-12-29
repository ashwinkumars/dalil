import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { htmlLang } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { universities } from "@/data/universities";
import { countryName } from "@/data/countries";
import { ISO } from "@/data/iso-list";
import { cOf } from "@/data/countries-gcc";
import { PageHeader } from "@/components/PageHeader";
import { CityPhoto } from "@/components/CityBits";
import { SecurityNote } from "@/components/SecurityNote";
import { Faq } from "@/components/Faq";
import { Container, JsonLd } from "@/components/ui";
import { VisitForm } from "@/components/VisitForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/edu-tourism">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/edu-tourism", title: d.v6.etMeta, description: d.v6.etMetaD, siteName: d.meta.siteName });
}

export default async function EduTourism({ params }: PageProps<"/[lang]/edu-tourism">) {
  const { lang, d } = await ctx(params);
  const t = d.v6;
  const days = [
    { t: t.etD1T, a: t.etD1A, b: t.etD1B, k: "Dubai Creek" },
    { t: t.etD2T, a: t.etD2A, b: t.etD2B, k: "Burj Khalifa" },
    { t: t.etD3T, a: t.etD3A, b: t.etD3B, k: "Corniche Road" },
    { t: t.etD4T, a: t.etD4A, b: t.etD4B, k: "Sharjah" },
  ];
  const faqs: [string, string][] = [[t.etQ1, t.etA1], [t.etQ2, t.etA2], [t.etQ3, t.etA3], [t.etQ4, t.etA4]];
  const l = htmlLang[lang];
  const countries = ISO.map((v) => ({ v, l: countryName(v, l) })).sort((a, b) => a.l.localeCompare(b.l, l));
  const unis = universities.filter((u) => cOf(u) === "AE").map((u) => ({ v: u.name, city: d.emirates[u.emirate] }));
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: t.etMeta,
          description: t.etMetaD,
          url: `${siteUrl}/${lang}/edu-tourism`,
          touristType: ["Students", "Parents"],
          provider: { "@type": "Organization", name: "Dalil", url: siteUrl },
          itinerary: { "@type": "ItemList", numberOfItems: 4, itemListElement: days.map((x, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "TouristAttraction", name: x.t, description: `${x.a}. ${x.b}.` } })) },
        }}
      />
      <PageHeader lang={lang} tone="sun" emoji="🧳" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navEdu }]} title={t.etH} intro={t.etIntro}>
        <div className="relative mt-6 flex flex-wrap items-center gap-4">
          <a href="#visit" className="btn-pop inline-flex min-h-12 items-center rounded-2xl bg-gold px-6 font-bold text-night">{t.etCta}</a>
          <span className="font-semibold">🇦🇪 {t.etOnly}</span>
        </div>
      </PageHeader>
      <Container className="py-8 sm:py-14">
        <SecurityNote lang={lang} d={d} country="AE" className="mb-10" />

        <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t.etWhyT}</h2>
        <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-3">
          {[[t.etW1T, t.etW1B], [t.etW2T, t.etW2B], [t.etW3T, t.etW3B]].map(([h, b]) => (
            <div key={h} className="border-t-4 border-sun pt-4">
              <h3 className="font-display text-xl font-bold">{h}</h3>
              <p className="mt-2 leading-relaxed text-night/80">{b}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-14 font-display text-3xl font-extrabold sm:text-4xl">{t.etDaysT}</h2>
        <p className="mt-3 max-w-3xl text-night/80">{t.etDaysB}</p>
        <ol className="mt-7 grid gap-5 md:grid-cols-2">
          {days.map((x, i) => (
            <li key={x.t} className="overflow-hidden rounded-3xl border-2 border-night bg-white">
              <CityPhoto k={x.k} alt={x.t} emoji="🕌" credit={d.n1.lfPhoto} className="aspect-[16/9]" />
              <div className="p-5">
                <p className="font-bold text-sun-dark">{fmt(t.etDay, { n: i + 1 })}</p>
                <h3 className="mt-1 font-display text-2xl font-extrabold leading-tight">{x.t}</h3>
                <p className="mt-3 flex gap-3"><span aria-hidden>🏫</span>{x.a}</p>
                <p className="mt-2 flex gap-3"><span aria-hidden>🌇</span>{x.b}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-3xl font-extrabold">{t.etHowT}</h2>
            <ol className="mt-5 grid gap-4">
              {[t.etH1, t.etH2, t.etH3].map((x, i) => (
                <li key={x} className="flex gap-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-night bg-gold font-display text-lg font-extrabold">{i + 1}</span><span className="pt-1.5 leading-relaxed">{x}</span></li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="font-display text-3xl font-extrabold">{t.etPrepT}</h2>
            <ul className="mt-5 grid gap-3">
              {[["🛂", t.etP1], ["☀️", t.etP2], ["📄", t.etP3]].map(([e, x]) => <li key={x} className="flex gap-3 leading-relaxed"><span aria-hidden>{e}</span><span>{x}</span></li>)}
            </ul>
            <a href="https://u.ae/en/information-and-services/visa-and-emirates-id" target="_blank" rel="noopener" className="mt-4 inline-flex min-h-11 items-center font-bold text-palm underline">{t.etVisa}</a>
          </section>
        </div>

        <section id="visit" className="mt-14 scroll-mt-24">
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t.etFormT}</h2>
          <VisitForm
            lang={lang}
            t={Object.fromEntries(Object.entries(t).filter(([k]) => k.startsWith("et")))}
            countries={countries}
            unis={unis}
            levels={(["foundation", "bachelor", "master", "mba", "phd"] as const).map((v) => ({ v, l: d.levels[v] }))}
            subjects={Object.entries(d.subjects).map(([v, x]) => ({ v, l: x as string }))}
          />
        </section>
        <div className="mt-14"><Faq title={d.n1.navFaq} items={faqs} inLanguage={l} /></div>
      </Container>
    </>
  );
}
