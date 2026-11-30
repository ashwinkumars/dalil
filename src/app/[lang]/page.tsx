import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, GraduationCap, Users, Briefcase, ShieldCheck, Wallet, HeartHandshake, Check, MapPin } from "lucide-react";
import { hasLocale, htmlLang, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { universities } from "@/data/universities";
import { emirates } from "@/data/emirates";
import { hubCountries, countryName, flag } from "@/data/countries";
import { keyFacts } from "@/data/facts";
import { Container, JsonLd, SectionTitle, UniCard, PrimaryLink } from "@/components/ui";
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

      {/* HERO */}
      <section className="dunes relative overflow-hidden text-white">
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full text-sand-50 sm:h-32" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden>
          <path d="M0 80 C 240 20 480 20 720 60 S 1200 110 1440 50 L1440 120 L0 120Z" fill="currentColor" />
        </svg>
        <Container className="relative pb-28 pt-10 sm:pb-36 sm:pt-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-sand-100 ring-1 ring-white/15">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden />
            {h.eyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-[2.15rem] font-bold leading-[1.1] sm:text-5xl lg:text-6xl">{h.h1}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-sand-100/85">{h.sub}</p>

          <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-gold">{h.whoAreYou}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:max-w-4xl">
            {(
              [
                ["student", h.audStudent, h.audStudentSub, GraduationCap],
                ["parent", h.audParent, h.audParentSub, Users],
                ["pro", h.audPro, h.audProSub, Briefcase],
              ] as const
            ).map(([who, t, s, Icon]) => (
              <Link
                key={who}
                href={p(`/match?who=${who}`)}
                className="group flex items-center gap-4 rounded-2xl bg-white p-4 text-night shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sun-soft text-sun-dark">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-lg font-semibold">{t}</span>
                  <span className="block text-sm text-muted">{s}</span>
                </span>
                <ArrowRight className="flip-rtl size-5 text-night/40 transition group-hover:text-sun" aria-hidden />
              </Link>
            ))}
          </div>
          <ul className="mt-7 flex flex-col gap-2 text-sm text-sand-100/90 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {[h.trust1, h.trust2, h.trust3].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="size-4 text-gold" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* PILLARS */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionTitle title={h.pillarsTitle} />
          <div className="grid gap-4 md:grid-cols-3">
            {(
              [
                [ShieldCheck, h.p1Title, h.p1Body, h.p1Cta, "/recognition", "bg-ok-soft text-ok"],
                [Wallet, h.p2Title, h.p2Body, h.p2Cta, "/cost-calculator", "bg-sun-soft text-sun-dark"],
                [HeartHandshake, h.p3Title, h.p3Body, h.p3Cta, "/match", "bg-palm-soft text-palm"],
              ] as const
            ).map(([Icon, t, b, cta, href, tone]) => (
              <article key={t} className="card flex flex-col p-6">
                <span className={`flex size-12 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold">{t}</h3>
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
      <section className="bg-night py-12 text-white">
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
            ).map(([v, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-4xl font-bold text-gold sm:text-5xl">{v}</dd>
                <dd className="mt-1 text-sm text-sand-200/80">{label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-sand-200/50">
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
                <span className="relative font-display text-xl font-bold">{d.emirates[e.id]}</span>
                <span className="relative mt-1 flex items-center gap-1 text-sm text-muted">
                  <MapPin className="size-3.5" aria-hidden />
                  {fmt(d.common.results, { n: countByEmirate(e.id) })}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* COUNTRIES */}
      <section className="bg-sand-100 py-14 sm:py-20">
        <Container>
          <SectionTitle title={h.countriesTitle} sub={h.countriesSub} />
          <ul className="flex flex-wrap gap-2">
            {hubCountries.map((c) => (
              <li key={c.slug}>
                <Link
                  href={p(`/study-from/${c.slug}`)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium shadow-sm ring-1 ring-night/5 hover:ring-sun"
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
          <div className="divide-y divide-night/10 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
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
          <div className="dunes overflow-hidden rounded-[2rem] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold sm:text-4xl">{h.finalTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sand-100/85">{h.finalSub}</p>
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
    ["#F2683C", "#E8B04A"],
    ["#0E7C72", "#E8B04A"],
    ["#24366E", "#F2683C"],
    ["#E8B04A", "#0E7C72"],
    ["#0E7C72", "#F2683C"],
    ["#F2683C", "#24366E"],
    ["#24366E", "#0E7C72"],
  ];
  const [a, b] = palettes[idx % palettes.length];
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="300" height="200" fill="#FDFAF4" />
      <circle cx={230 - idx * 12} cy={50 + (idx % 3) * 6} r="26" fill={b} opacity="0.85" />
      <path d={`M0 ${120 + (idx % 2) * 10} C 80 ${90 + idx * 3} 160 ${140 - idx * 2} 300 ${105 + (idx % 3) * 8} L300 200 L0 200Z`} fill={a} opacity="0.18" />
      <path d={`M0 ${150 - (idx % 3) * 5} C 100 ${125 + idx * 2} 200 ${170 - idx} 300 ${140 + (idx % 2) * 6} L300 200 L0 200Z`} fill={a} opacity="0.28" />
      <path d="M0 200 L300 200 L300 175 C 200 160 100 190 0 172Z" fill="#fff" opacity="0.9" />
    </svg>
  );
}
