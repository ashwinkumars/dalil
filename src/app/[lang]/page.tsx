import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ShieldCheck, Wallet, HeartHandshake, MapPin, Compass } from "lucide-react";
import { hasLocale, htmlLang, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { universities } from "@/data/universities";
import { emirates } from "@/data/emirates";
import { hubCountries, countryName, flag } from "@/data/countries";
import { keyFacts } from "@/data/facts";
import { Container, JsonLd, SectionTitle, UniCard, PrimaryLink, KindSticker, badgeText } from "@/components/ui";
import { HomeDeck } from "@/components/HomeDeck";
import { deckLabels } from "@/lib/deck";
import { UniLogo } from "@/components/UniLogo";
import { MediaWall } from "@/components/MediaWall";
import { media } from "@/data/media";
import { details } from "@/data/details";
import { rankings, rankingEditions, rankNum } from "@/data/rankings";
import { flag as flagEmoji } from "@/data/countries";
import { kinds, kindOf, kindStyle } from "@/lib/kind";
import { gulf, cOf } from "@/data/countries-gcc";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = await getDictionary(lang);
  return {
    ...pageMeta({ lang, path: "", title: d.meta.homeTitle, description: d.meta.homeDescription, siteName: d.meta.siteName }),
    title: { absolute: d.meta.homeTitle },
  };
}

const FEATURED = [
  "university-of-birmingham-dubai",
  "khalifa-university",
  "american-university-of-sharjah",
  "bits-pilani-dubai",
  "heriot-watt-university-dubai",
  "zayed-university",
];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang: l } = await params;
  if (!hasLocale(l)) notFound();
  const lang = l as Locale;
  const d = await getDictionary(lang);
  const h = d.home;
  const p = (s: string) => `/${lang}${s}`;
  const intl = htmlLang[lang];
  const featured = FEATURED.map((s) => universities.find((u) => u.slug === s)).filter(Boolean) as typeof universities;
  const feat = featured.length >= 3 ? featured : universities.slice(0, 6);
  const countByEmirate = (id: string) => universities.filter((u) => u.emirate === id).length;
  const v = d.v2;
  const withLogo = universities.filter((u) => media[u.slug]?.logo);
  const league = universities
    .filter((u) => rankings[u.slug])
    .map((u) => ({ u, r: rankings[u.slug]! }))
    .sort((a, b) => rankNum(a.r.qsWorld?.rank) - rankNum(b.r.qsWorld?.rank) || rankNum(a.r.qsArab?.rank) - rankNum(b.r.qsArab?.rank))
    .slice(0, 12);
  const SHOW = ["sae-dubai", "manipal-dubai", "murdoch-university-dubai", "university-of-khorfakkan", "nyu-abu-dhabi", "esmod-dubai"];
  const showcase = SHOW.flatMap((s) => {
    const it = media[s]?.items?.find((x) => x.platform === "youtube");
    const u = universities.find((x) => x.slug === s);
    return it && u ? [{ ...it, title: `${u.shortName && u.shortName.length < 14 ? u.shortName : u.name}${it.title ? ": " + it.title : ""}` }] : [];
  }).slice(0, 4);
  const tours = universities.filter((u) => media[u.slug]?.tour);
  const tourCount = universities.filter((u) => media[u.slug]?.tour || media[u.slug]?.items?.some((x) => x.platform === "youtube")).length;
  const schUnis = universities.filter((u) => details[u.slug]?.scholarships.length).length;
  const schCount = universities.reduce((n, u) => n + (details[u.slug]?.scholarships.length ?? 0), 0);

  const faqs = [
    [d.parents.q2, d.parents.a2],
    [d.parents.q1, d.parents.a1],
    [d.parents.q3, d.parents.a3],
    [d.parents.q4, d.parents.a4],
    [d.parents.q5, d.parents.a5],
    [d.parents.q6, d.parents.a6],
  ];

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Dalil",
            alternateName: "دليل",
            url: siteUrl,
            logo: `${siteUrl}/icon.svg`,
            description: d.meta.homeDescription,
            areaServed: "AE",
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Dalil",
            url: `${siteUrl}/${lang}`,
            inLanguage: intl,
            potentialAction: {
              "@type": "SearchAction",
              target: `${siteUrl}/${lang}/universities?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: intl,
            mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />

      {/* HERO — the swipe deck is the hero */}
      <section className="relative overflow-hidden border-b-2 border-night bg-gold">
        <div aria-hidden className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full border-2 border-night bg-sun sm:size-96" />
        <div aria-hidden className="pointer-events-none absolute -bottom-16 -start-16 hidden size-56 rounded-full border-2 border-night bg-palm lg:block" />
        <Container className="relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <span className="sticker tilt-l bg-white">{fmt(v.kicker, { n: universities.length })}</span>
            <h1 className="mt-6 font-display text-[2.9rem] font-extrabold leading-[0.95] tracking-tight text-night sm:text-7xl lg:text-[5.5rem]">{v.h1}</h1>
            <p className="mt-6 max-w-xl text-lg font-medium leading-relaxed text-night/85">{v.sub}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PrimaryLink href={p("/match")} className="h-14 px-7 text-lg">
                {v.ctaSwipe} <ArrowRight className="flip-rtl size-5" aria-hidden />
              </PrimaryLink>
              <Link href={p("/universities")} className="btn-pop inline-flex h-14 items-center rounded-2xl bg-white px-6 font-bold text-night">
                {v.ctaBrowse}
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-2">
              {(
                [
                  ["student", "🎒", h.audStudent],
                  ["parent", "👨‍👩‍👧", h.audParent],
                  ["pro", "💼", h.audPro],
                ] as const
              ).map(([who, e, t], k) => (
                <Link key={who} href={p(`/match?who=${who}`)} className={`sticker bg-white hover:bg-sand-100 ${k === 1 ? "tilt-r" : ""}`}>
                  <span aria-hidden>{e}</span> {t}
                </Link>
              ))}
            </div>
          </div>
          <div className="relative">
            <HomeDeck lang={lang} labels={deckLabels(v, d.common.back)} />
          </div>
        </Container>
      </section>

      {/* LOGO MARQUEE */}
      <section aria-label={h.featuredTitle} className="overflow-hidden border-b-2 border-night bg-white py-5">
        <div className="marquee flex w-max gap-4" dir="ltr">
          {[...withLogo, ...withLogo].map((u, k) => (
            <Link key={k} href={p(`/universities/${u.slug}`)} tabIndex={k >= withLogo.length ? -1 : undefined} aria-hidden={k >= withLogo.length} className="shrink-0">
              <UniLogo name={u.name} logo={media[u.slug]?.logo} website={u.website} initials={badgeText(u)} size="lg" alt={fmt(v.logoAlt, { name: u.name })} />
            </Link>
          ))}
        </div>
      </section>

      {/* EXPLORE TABS */}
      <section className="pt-14 sm:pt-20">
        <Container>
          <ul className="grid gap-4 md:grid-cols-3">
            {(
              [
                ["/virtual-tours", "🥽", d.v3.nav_tours, fmt(d.v3.tours_sub, { n: tourCount }), "bg-electric text-white"],
                ["/scholarships", "🏅", d.v3.nav_scholarships, fmt(d.v3.sch_sub, { n: schCount, u: schUnis }), "bg-gold"],
                ["/careers", "🚀", d.v3.nav_careers, d.v3.careers_sub, "bg-sun text-white"],
              ] as const
            ).map(([href, e, t, sub, tone], i) => (
              <li key={href}>
                <Link href={p(href)} className={`card flex h-full flex-col p-6 ${tone} ${i === 1 ? "md:-rotate-1" : ""}`}>
                  <span className="text-5xl" aria-hidden>{e}</span>
                  <h2 className="mt-3 font-display text-3xl font-extrabold">{t}</h2>
                  <p className="mt-2 flex-1 font-medium opacity-90">{sub}</p>
                  <span className="mt-4 inline-flex items-center gap-1 font-bold">
                    {d.common.learnMore} <ArrowRight className="flip-rtl size-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* COUNTRIES */}
      <section className="pt-14 sm:pt-20">
        <Container>
          <SectionTitle title={d.v4.countries_title} sub={d.v4.countries_sub} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {gulf.map((g, i) => {
              const nm = countryName(g.id, htmlLang[lang]);
              return (
                <li key={g.id}>
                  <Link href={p(`/countries/${g.slug}`)} className={`card flex h-full flex-col items-start p-4 ${g.tone} ${i % 2 ? "tilt-r" : ""}`}>
                    <span className="text-4xl" aria-hidden>{g.emoji}</span>
                    <span className="mt-2 font-display text-lg font-extrabold leading-tight">{nm}</span>
                    <span className="mt-1 text-xs font-bold opacity-90">{fmt(d.v2.kindCount, { n: universities.filter((u) => cOf(u) === g.id).length })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* KINDS */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionTitle title={v.kindsTitle} sub={v.kindsSub} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kinds.map((k, n) => {
              const st = kindStyle[k];
              const count = universities.filter((u) => kindOf(u) === k).length;
              return (
                <Link
                  key={k}
                  href={p(`/universities?kind=${k}`)}
                  className={`card flex flex-col p-5 ${st.bg} ${st.fg} ${n % 3 === 1 ? "lg:mt-6" : ""}`}
                >
                  <span className="text-4xl" aria-hidden>{st.emoji}</span>
                  <h3 className="mt-3 font-display text-xl font-extrabold leading-tight">{v[`kind_${k}`]}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed opacity-90">{v[`kindD_${k}`]}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">
                    {fmt(v.kindCount, { n: count })} <ArrowRight className="flip-rtl size-4" aria-hidden />
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* LEAGUE TABLE */}
      <section className="border-y-2 border-night bg-night py-14 text-white sm:py-20">
        <Container>
          <div className="mb-8 flex flex-col gap-2">
            <span className="sticker tilt-l w-fit bg-gold text-night">🏆 QS · THE · ARWU</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">{v.rankTitle}</h2>
            <p className="max-w-2xl text-sand-200">{v.rankSub}</p>
          </div>
          <ol className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {league.map(({ u, r }, k) => (
              <li key={u.slug} className="min-w-0">
                <Link href={p(`/universities/${u.slug}`)} className="card flex items-center gap-3 p-3 text-night sm:gap-4 sm:p-4">
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-night font-display text-lg font-extrabold ${k < 3 ? "bg-gold" : "bg-sand-100"}`}>
                    {k + 1}
                  </span>
                  <UniLogo name={u.name} logo={media[u.slug]?.logo} website={u.website} initials={badgeText(u)} size="sm" alt={fmt(v.logoAlt, { name: u.name })} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display font-bold"><span aria-hidden>{flagEmoji(cOf(u))}</span> {u.shortName && u.shortName.length < 12 ? u.shortName : u.name}</span>
                    <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs font-semibold text-muted">
                      {r.qsWorld ? <span>QS {v.rankWorld} #{r.qsWorld.rank}</span> : null}
                      {r.theWorld ? <span>THE {v.rankWorld} #{r.theWorld.rank}</span> : null}
                      {r.qsArab ? <span>QS {v.rankArab} #{r.qsArab.rank}</span> : null}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-sand-200/70">
            {v.rankSource}:{" "}
            {Object.values(rankingEditions).map((e, k) => (
              <span key={e.short}>
                {k ? ", " : ""}
                <a href={e.url} target="_blank" rel="noopener nofollow" className="underline">
                  {e.label} {e.edition}
                </a>
              </span>
            ))}
          </p>
        </Container>
      </section>

      {/* VIDEOS + TOURS */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionTitle title={v.videosTitle} sub={v.videosSub} />
          <MediaWall items={showcase} labels={{ play: v.play, kinds: { campus_tour: v.vk_campus_tour, student_testimonial: v.vk_student_testimonial, alumni_story: v.vk_alumni_story, overview: v.vk_overview } }} uniName="" />
          <div className="mt-10">
            <h3 className="font-display text-2xl font-extrabold">🥽 {v.tour}</h3>
            <p className="mt-1 text-muted">{v.tourSub}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {tours.map((u, k) => (
                <li key={u.slug}>
                  <a href={media[u.slug]!.tour} target="_blank" rel="noopener" className={`sticker bg-white hover:bg-electric-soft ${k % 3 === 1 ? "tilt-r" : k % 3 === 2 ? "tilt-l" : ""}`}>
                    <Compass className="size-4 text-electric" aria-hidden /> {u.shortName && u.shortName.length < 12 ? u.shortName : u.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* PILLARS */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionTitle title={h.pillarsTitle} />
          <div className="grid gap-4 md:grid-cols-3">
            {(
              [
                [ShieldCheck, h.p1Title, h.p1Body, h.p1Cta, "/recognition", "bg-palm text-white"],
                [Wallet, h.p2Title, h.p2Body, h.p2Cta, "/cost-calculator", "bg-sun text-white"],
                [HeartHandshake, h.p3Title, h.p3Body, h.p3Cta, "/match", "bg-electric text-white"],
              ] as const
            ).map(([Icon, t, b, cta, href, tone]) => (
              <article key={t} className="card flex flex-col p-6">
                <span className={`flex size-12 items-center justify-center rounded-xl border-2 border-night ${tone}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-2xl font-extrabold leading-tight">{t}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted">{b}</p>
                <Link href={p(href)} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-sun-dark">
                  {cta} <ArrowRight className="flip-rtl size-4" aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* STATS */}
      <section className="border-y-2 border-night bg-sun py-12 text-white">
        <Container>
          <h2 className="sr-only">{h.statsTitle}</h2>
          <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {(
              [
                [String(universities.length), h.stat1],
                ["7", h.stat2],
                [h.stat3Value, h.stat3],
                [h.stat4Value, h.stat4],
              ] as const
            ).map(([val, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-5xl font-extrabold text-white sm:text-6xl">{val}</dd>
                <dd className="mt-1 text-sm font-medium text-white/90">{label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-white/75">
            KHDA Higher Education Landscape 2025–26 ·{" "}
            <a href={keyFacts.dubaiIntlTarget.source} className="underline" rel="noopener nofollow" target="_blank">
              KHDA Education 33
            </a>
          </p>
        </Container>
      </section>

      {/* EMIRATES */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionTitle title={h.emiratesTitle} sub={h.emiratesSub} />
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {emirates.map((e, i) => (
              <Link
                key={e.id}
                href={p(`/emirates/${e.id}`)}
                className={`card group relative flex min-w-[70%] snap-start flex-col justify-end overflow-hidden p-5 sm:min-w-0 ${i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}`}
                style={{ minHeight: i === 0 ? 220 : 150 }}
              >
                <EmirateArt idx={i} />
                <span className="relative font-display text-2xl font-extrabold">{d.emirates[e.id]}</span>
                <span className="relative mt-1 flex items-center gap-1 text-sm font-semibold text-night">
                  <MapPin className="size-3.5" aria-hidden />
                  {fmt(d.common.results, { n: countByEmirate(e.id) })}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* COUNTRIES */}
      <section className="border-y-2 border-night bg-palm-soft py-14 sm:py-20">
        <Container>
          <SectionTitle title={h.countriesTitle} sub={h.countriesSub} />
          <ul className="flex flex-wrap gap-2">
            {hubCountries.map((c) => (
              <li key={c.slug}>
                <Link
                  href={p(`/study-from/${c.slug}`)}
                  className="btn-pop inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold"
                >
                  <span aria-hidden>{flag(c.iso)}</span>
                  {countryName(c.iso, intl)}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* FEATURED */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionTitle
            title={h.featuredTitle}
            action={
              <Link href={p("/universities")} className="inline-flex items-center gap-1 font-semibold text-sun-dark">
                {d.common.seeAll} ({universities.length}) <ArrowRight className="flip-rtl size-4" aria-hidden />
              </Link>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {feat.map((u) => (
              <UniCard key={u.slug} u={u} lang={lang} d={d} />
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="py-6 sm:py-10">
        <Container className="max-w-3xl">
          <SectionTitle title={h.faqTitle} />
          <div className="card divide-y-2 divide-night/10">
            {faqs.map(([q, a]) => (
              <details key={q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold">
                  {q}
                  <span className="text-2xl text-sun transition group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* FINAL CTA */}
      <section className="pt-14">
        <Container>
          <div className="card overflow-hidden bg-electric px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold sm:text-5xl">{h.finalTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/90">{h.finalSub}</p>
            <PrimaryLink href={p("/match")} className="mt-8 h-14 px-8 text-lg">
              {d.common.startMatch} <ArrowRight className="flip-rtl size-5" aria-hidden />
            </PrimaryLink>
          </div>
        </Container>
      </section>
    </>
  );
}

/** Abstract dune/sky art per emirate — no photos needed, tiny, on-brand. */
function EmirateArt({ idx }: { idx: number }) {
  const palettes = [
    ["#FF4F7B", "#FFC21A"],
    ["#00977F", "#FFC21A"],
    ["#4B5BFF", "#FF4F7B"],
    ["#FFC21A", "#00977F"],
    ["#00977F", "#FF4F7B"],
    ["#FF4F7B", "#4B5BFF"],
    ["#4B5BFF", "#00977F"],
  ];
  const [a, b] = palettes[idx % palettes.length];
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="300" height="200" fill="#FFFFFF" />
      <circle cx={230 - idx * 12} cy={50 + (idx % 3) * 6} r="26" fill={b} opacity="0.85" />
      <path d={`M0 ${120 + (idx % 2) * 10} C 80 ${90 + idx * 3} 160 ${140 - idx * 2} 300 ${105 + (idx % 3) * 8} L300 200 L0 200Z`} fill={a} opacity="0.35" />
      <path d={`M0 ${150 - (idx % 3) * 5} C 100 ${125 + idx * 2} 200 ${170 - idx} 300 ${140 + (idx % 2) * 6} L300 200 L0 200Z`} fill={a} opacity="0.6" />
      <path d="M0 200 L300 200 L300 175 C 200 160 100 190 0 172Z" fill="#fff" opacity="0.9" />
    </svg>
  );
}
