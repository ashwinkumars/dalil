import type { Metadata } from "next";
import Link from "next/link";
import { EmirateGrid } from "@/components/EmirateGrid";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { htmlLang, intlLocale, locales } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { gulf, countryBySlug, cOf } from "@/data/countries-gcc";
import { guides } from "@/data/country-guides";
import { rankings, rankNum } from "@/data/rankings";
import { countryName } from "@/data/countries";
import { SecurityNote } from "@/components/SecurityNote";
import { PageHeader } from "@/components/PageHeader";
import { PostLinks } from "@/components/PostLinks";
import { Container, JsonLd, PrimaryLink, SectionTitle, UniCard } from "@/components/ui";
import { MediaWall } from "@/components/MediaWall";
import { siteUrl } from "@/lib/site";
import { Big4Table } from "@/components/Big4Table";
import { big4 } from "@/data/big4";
import { big4Col, big4Labels, big4Slug, gulfCol } from "@/lib/big4";

export function generateStaticParams() {
  return locales.flatMap((lang) => gulf.map((g) => ({ lang, country: g.slug })));
}
export const dynamicParams = false;

const TONES = ["bg-gold", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft", "bg-mango-soft", "bg-white"];
const PAGE_TONE = { AE: "sun", SA: "palm", QA: "electric", OM: "electric", BH: "gold", KW: "sun" } as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/countries/[country]">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const { country } = await params;
  const g = countryBySlug(country);
  if (!g) return {};
  const name = countryName(g.id, htmlLang[lang]);
  const n = universities.filter((u) => cOf(u) === g.id).length;
  return pageMeta({
    lang,
    path: `/countries/${g.slug}`,
    title: fmt(d.seo.ctryT, { country: name }),
    description: fmt(d.seo.ctryD, { n, country: name }),
    siteName: d.meta.siteName,
  });
}

export default async function CountryPage({ params }: PageProps<"/[lang]/countries/[country]">) {
  const { lang, d } = await ctx(params);
  const { country } = await params;
  const g = countryBySlug(country);
  if (!g) notFound();
  const v = d.v4;
  const p = (s: string) => `/${lang}${s}`;
  const name = countryName(g.id, htmlLang[lang]);
  const gd = guides[g.id];
  const unis = universities.filter((u) => cOf(u) === g.id);
  const top = [...unis]
    .sort((a, b) => rankNum(rankings[a.slug]?.qsWorld?.rank ?? rankings[a.slug]?.qsArab?.rank) - rankNum(rankings[b.slug]?.qsWorld?.rank ?? rankings[b.slug]?.qsArab?.rank))
    .slice(0, 6);
  const byRegion = g.regions.map((r) => ({ r, n: unis.filter((u) => u.emirate === r).length })).filter((x) => x.n);
  const faq: [string, string][] = gd
    ? [
        [fmt(v.why, { country: name }), gd.why.join(" ")],
        ...(gd.visa ? [[`${v.visa} — ${name}`, gd.visa] as [string, string]] : []),
        ...(gd.scholarships.length ? [[`${v.gov_scholarships} — ${name}`, gd.scholarships.map((s) => `${s.name}${s.conditions ? `: ${s.conditions}` : ""}`).join(" ")] as [string, string]] : []),
        ...(gd.postStudy.length ? [[`${v.post_study} — ${name}`, gd.postStudy.map((s) => `${s.name}: ${s.conditions}`).join(" ")] as [string, string]] : []),
      ]
    : [];

  return (
    <>
      {faq.length && lang === "en" ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          }}
        />
      ) : null}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Country",
          name,
          url: `${siteUrl}/${lang}/countries/${g.slug}`,
        }}
      />
      <PageHeader
        lang={lang}
        tone={PAGE_TONE[g.id]}
        emoji={g.emoji}
        crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: v.nav_countries, href: p("/countries") }, { name }]}
        title={fmt(v.why, { country: name })}
        intro={gd?.tagline}
      >
        <div className="relative mt-6 flex flex-wrap gap-3">
          <PrimaryLink href={p(`/universities?country=${g.id}`)} className="bg-night hover:bg-night-2">
            {fmt(v.see_unis, { country: name })} ({unis.length}) <ArrowRight className="flip-rtl size-4" aria-hidden />
          </PrimaryLink>
          <Link href={p(`/match?e=${g.id}`)} className="btn-pop inline-flex h-12 items-center rounded-2xl bg-white px-5 font-bold text-night">
            {d.nav.match}
          </Link>
        </div>
      </PageHeader>
      <Container className="pt-6"><SecurityNote lang={lang} d={d} country={g.id} /></Container>

      {gd ? (
        <>
          {/* WHY */}
          <section className="py-12 sm:py-16">
            <Container>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" lang="en">
                {gd.why.map((w, i) => (
                  <li key={i} className={`card flex gap-3 p-5 font-semibold ${TONES[i % TONES.length]} ${i % 3 === 1 ? "lg:mt-4" : ""}`}>
                    <span className="text-2xl" aria-hidden>{["✨", "🎓", "💼", "🛡️", "🌍", "💰", "🏙️"][i % 7]}</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* NUMBERS */}
          {gd.economy.gdp || gd.economy.population || gd.safety ? (
            <section className="border-y-2 border-night bg-gold py-10">
              <Container>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" lang="en">
                  {(
                    [
                      ["📈", v.gdp, gd.economy.gdp],
                      ["👥", v.population, gd.economy.population],
                      ["🛢️", v.nonoil, gd.economy.nonOil],
                      ["🛡️", v.safety, gd.safety],
                    ] as const
                  )
                    .filter((x) => x[2])
                    .map(([e, l, t]) => (
                      <li key={l} className="card p-5">
                        <p className="text-sm font-bold text-night/70" lang={htmlLang[lang]}>
                          <span aria-hidden>{e}</span> {l}
                        </p>
                        <p className="mt-2 font-display text-lg font-extrabold leading-snug">{t}</p>
                      </li>
                    ))}
                </ul>
              </Container>
            </section>
          ) : null}

          {gd.videos.length ? (
            <section className="py-12 sm:py-16">
              <Container>
                <SectionTitle title={`🎬 ${v.videos}`} />
                <MediaWall
                  items={gd.videos.map((x) => ({ platform: "youtube" as const, url: x.url, title: x.title, kind: "overview" as const }))}
                  uniName={name}
                  labels={{ play: d.v2.play, kinds: { campus_tour: d.v2.vk_campus_tour, student_testimonial: d.v2.vk_student_testimonial, alumni_story: d.v2.vk_alumni_story, overview: name } }}
                />
              </Container>
            </section>
          ) : null}
        </>
      ) : null}

      {/* TOP UNIVERSITIES */}
      <section className="py-12 sm:py-16">
        <Container>
          <SectionTitle title={fmt(v.unis_in, { n: unis.length, country: name })} />
          {byRegion.length > 1 ? (
            <div className="mb-6">
              <p className="mb-2 text-sm font-bold">{v.regions}</p>
              <ul className="flex flex-wrap gap-2">
                {byRegion.map(({ r, n }) => (
                  <li key={r}>
                    <Link href={p(`/universities?country=${g.id}&region=${r}`)} className="btn-pop inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-bold">
                      {d.emirates[r]} · {n}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {top.map((u) => (
              <li key={u.slug}>
                <UniCard u={u} lang={lang} d={d} />
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <PrimaryLink href={p(`/universities?country=${g.id}`)}>
              {fmt(v.see_unis, { country: name })} <ArrowRight className="flip-rtl size-4" aria-hidden />
            </PrimaryLink>
          </div>
          {g.id === "AE" ? (
            <div className="mt-12">
              <SectionTitle title={d.home.emiratesTitle} sub={d.home.emiratesSub} />
              <EmirateGrid lang={lang} d={d} />
            </div>
          ) : null}
        </Container>
      </section>

      {gd ? (
        <>
          {/* VISA / SCHOLARSHIPS / POST-STUDY */}
          <section className="border-y-2 border-night bg-night py-12 text-white sm:py-16">
            <Container className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {gd.visa ? (
                <div className="card bg-white p-6 text-night">
                  <h2 className="font-display text-2xl font-extrabold">🛂 {v.visa}</h2>
                  <p className="mt-3 leading-relaxed" lang="en">
                    {gd.visa}
                  </p>
                </div>
              ) : null}
              {gd.scholarships.length ? (
                <div className="card bg-gold p-6 text-night">
                  <h2 className="font-display text-2xl font-extrabold">🏅 {v.gov_scholarships}</h2>
                  <ul className="mt-3 space-y-3" lang="en">
                    {gd.scholarships.map((s) => (
                      <li key={s.name}>
                        <p className="font-bold">
                          {s.url ? (
                            <a href={s.url} target="_blank" rel="noopener nofollow" className="underline">
                              {s.name}
                            </a>
                          ) : (
                            s.name
                          )}
                        </p>
                        {s.conditions ? <p className="text-sm text-night/80">{s.conditions}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {gd.postStudy.length ? (
                <div className="card bg-palm-soft p-6 text-night">
                  <h2 className="font-display text-2xl font-extrabold">🚀 {v.post_study}</h2>
                  <ul className="mt-3 space-y-3" lang="en">
                    {gd.postStudy.map((s) => (
                      <li key={s.name}>
                        <p className="font-bold">{s.name}</p>
                        <p className="text-sm text-night/80">{s.conditions}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Container>
          </section>

          <section className="py-12 sm:py-16" id="vs">
            <Container>
              <SectionTitle title={fmt(d.r2.b4T, { country: name })} sub={d.r2.b4D} />
              <Big4Table labels={big4Labels(d)} cols={[gulfCol(g.id, lang, d), ...big4.map((b) => big4Col(b, lang))]} intl={intlLocale[lang]} approx="≈" source={d.r2.srcOpen} />
              <p className="mt-3 text-sm text-muted">{d.r2.b4Note}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {big4.map((b) => (
                  <li key={b.id}>
                    <Link href={p(`/compare/${g.slug}-vs-${big4Slug[b.id]}`)} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">
                      {fmt(d.r2.b4More, { a: name, b: countryName(b.id, htmlLang[lang]) })}
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* COST + CAREERS */}
          <Container className="grid grid-cols-1 gap-8 py-12 sm:py-16 lg:grid-cols-2">
            <section>
              <h2 className="font-display text-3xl font-extrabold">💰 {v.cost}</h2>
              <div className="card mt-5 overflow-hidden">
                <table className="w-full text-sm">
                  <tbody className="divide-y-2 divide-night/10" lang="en">
                    {(
                      [
                        [v.rent_shared, gd.cost.shared],
                        [v.rent_studio, gd.cost.studio],
                        [v.transport, gd.cost.transport],
                        [v.visa_fees, gd.cost.visaFees],
                        [v.insurance, gd.cost.insurance],
                      ] as const
                    )
                      .filter((x) => x[1])
                      .map(([l, t]) => (
                        <tr key={l}>
                          <th scope="row" className="w-2/5 bg-sand-50 p-3 text-start font-bold" lang={htmlLang[lang]}>
                            {l}
                          </th>
                          <td className="p-3">{t}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              {gd.cost.city ? <p className="mt-2 text-xs text-muted">{gd.cost.city}</p> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {([[`/cost/${g.slug}`, fmt(d.r2.coT, { country: name })], ["/cost-calculator", d.nav.cost], [`/scholarships/${g.slug}`, d.v3.nav_scholarships], [`/checklist?country=${g.id}`, d.r2.navChecklist]] as const).map(([h, l]) => (
                  <Link key={h} href={p(h)} className="btn-pop inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-bold">{l}</Link>
                ))}
              </div>
              {gd.life ? (
                <div className="card mt-6 p-5">
                  <h3 className="font-display text-xl font-extrabold">🌴 {v.life}</h3>
                  <p className="mt-2 leading-relaxed" lang="en">
                    {gd.life}
                  </p>
                </div>
              ) : null}
            </section>
            <section>
              <h2 className="font-display text-3xl font-extrabold">💼 {v.economy}</h2>
              {gd.vision.name ? (
                <div className="card mt-5 bg-electric p-5 text-white">
                  <p className="text-sm font-bold opacity-90">
                    🎯 {v.vision}
                    {gd.vision.year ? ` · ${gd.vision.year}` : ""}
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold" lang="en">
                    {gd.vision.name}
                  </p>
                  {gd.vision.goal ? (
                    <p className="mt-2 text-sm text-white/90" lang="en">
                      {gd.vision.goal}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {gd.sectors.length ? (
                <>
                  <h3 className="mt-6 font-display text-xl font-extrabold">{v.sectors}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2" lang="en">
                    {gd.sectors.map((s, i) => (
                      <li key={s} className={`sticker ${i % 3 === 0 ? "bg-gold" : i % 3 === 1 ? "bg-white" : "bg-palm-soft"}`}>
                        {s}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {gd.jobs.some((j) => j.salary) ? (
                <div className="card mt-6 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gold">
                      <tr>
                        <th className="p-3 text-start font-bold">{v.role}</th>
                        <th className="p-3 text-start font-bold">{v.salary}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-night/10" lang="en">
                      {gd.jobs.filter((j) => j.salary).map((j) => (
                        <tr key={j.role}>
                          <td className="p-3 font-bold">{j.role}</td>
                          <td className="p-3 font-semibold" dir="ltr">
                            {j.salary ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          </Container>

          <Container className="pb-12">
            <p className="text-xs text-muted">{v.contentEnglish}</p>
            {gd.sources.length ? (
              <p className="mt-2 text-xs text-muted">
                {d.common.sources}:{" "}
                {gd.sources.slice(0, 12).map((s, i) => (
                  <span key={s}>
                    {i ? ", " : ""}
                    <a href={s} target="_blank" rel="noopener nofollow" className="underline">
                      {new URL(s).hostname.replace(/^www\./, "")}
                    </a>
                  </span>
                ))}{" "}
                <ExternalLink className="inline size-3" aria-hidden />
              </p>
            ) : null}
          </Container>
        </>
      ) : null}

      {/* OTHER COUNTRIES */}
      <section className="border-t-2 border-night bg-sand-100 py-12">
        <Container>
          <h2 className="font-display text-2xl font-extrabold">{v.compare_countries}</h2>
          <ul className="mt-5 flex flex-wrap gap-3">
            {gulf
              .filter((x) => x.id !== g.id)
              .map((x) => (
                <li key={x.id}>
                  <Link href={p(`/countries/${x.slug}`)} className={`btn-pop inline-flex h-12 items-center gap-2 rounded-2xl px-5 font-bold ${x.tone}`}>
                    <span aria-hidden>{x.emoji}</span> {fmt(v.why, { country: countryName(x.id, htmlLang[lang]) })}
                  </Link>
                </li>
              ))}
          </ul>
        </Container>
      </section>
      <Container className="pb-12"><PostLinks lang={lang} d={d} country={g.id} topics={["unis", "study", "cost", "scholarship"]} n={9} /></Container>
    </>
  );
}
