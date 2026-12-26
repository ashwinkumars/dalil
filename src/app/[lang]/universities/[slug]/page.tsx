import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin, CalendarDays, Home, GraduationCap, Clock, Award, Languages, Wallet, ArrowRight, BadgeCheck } from "lucide-react";
import { PostLinks } from "@/components/PostLinks";
import { Feedback } from "@/components/Feedback";
import { hasLocale, htmlLang, locales, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { universities, uniBySlug, slim } from "@/data/universities";
import type { Level } from "@/data/types";
import { countryName } from "@/data/countries";
import { AccreditationBadges, Breadcrumbs, Container, JsonLd, Pill, SourceList, UniCard, feeLabel, badgeText, KindSticker } from "@/components/ui";
import { UniLogo } from "@/components/UniLogo";
import { SafeImg } from "@/components/SafeImg";
import { MediaWall } from "@/components/MediaWall";
import { media } from "@/data/media";
import { details } from "@/data/details";
import { rankings, rankingEditions, type RankKey } from "@/data/rankings";
import { kindOf } from "@/lib/kind";
import { cOf, curOf, nationallyLicensed, countryById } from "@/data/countries-gcc";
import { CompareButton } from "@/components/CompareTray";
import { LeadForm } from "@/components/LeadForm";
import { ApplyCard, BranchVsHome, Reviews, VisaHousing } from "@/components/UniExtras";
import { pairsFor } from "@/lib/versus";

export function generateStaticParams() {
  return universities.map((u) => ({ slug: u.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/universities/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const u = uniBySlug(slug);
  if (!hasLocale(lang) || !u) return {};
  const d = await getDictionary(lang);
  const vars = { name: u.shortName ? `${u.name} (${u.shortName})` : u.name, city: u.city, emirate: d.emirates[u.emirate] };
  return pageMeta({
    lang,
    path: `/universities/${slug}`,
    // Full name first: people search for it, and short names like "AU" belong to several universities.
    title: fmt(d.uni.metaTitle, { name: u.shortName && u.name.length + u.shortName.length < 42 && !u.name.includes(u.shortName) ? `${u.name} (${u.shortName})` : u.name }),
    description: fmt(d.uni.metaDescription, vars),
    siteName: d.meta.siteName,
    ownImage: true,
  });
}

const EMIRATE_EN: Record<string, string> = { dubai: "Dubai", "abu-dhabi": "Abu Dhabi", sharjah: "Sharjah", ajman: "Ajman", "umm-al-quwain": "Umm Al Quwain", "ras-al-khaimah": "Ras Al Khaimah", fujairah: "Fujairah" };
const LEVEL_ORDER: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];

export default async function UniversityPage({ params }: PageProps<"/[lang]/universities/[slug]">) {
  const { lang, slug } = await params;
  const u = uniBySlug(slug);
  if (!hasLocale(lang) || !u) notFound();
  const d = await getDictionary(lang);
  const intl = intlLocale[lang];
  const p = (s: string) => `/${lang}${s}`;
  const fee = feeLabel(u, lang, d);
  const m = media[u.slug];
  const det = details[u.slug];
  const r = rankings[u.slug];
  const kind = kindOf(u);
  const cName = countryName(cOf(u), htmlLang[lang]);
  const socials: [string, string][] = (
    [
      ["Instagram", m?.instagram],
      ["LinkedIn", m?.linkedin],
      ["YouTube", m?.youtube],
      ["TikTok", m?.tiktok],
    ] as [string, string | undefined][]
  ).filter((x): x is [string, string] => !!x[1]);
  const authority = u.regulators.khda ? "KHDA (Dubai)" : u.regulators.local ?? "";

  const similar = universities
    .filter((x) => x.slug !== u.slug && (x.emirate === u.emirate || x.homeCountry === u.homeCountry) && x.subjects.some((s) => u.subjects.includes(s)))
    .sort((a, b) => b.subjects.filter((s) => u.subjects.includes(s)).length - a.subjects.filter((s) => u.subjects.includes(s)).length)
    .slice(0, 3);

  const isAE = cOf(u) === "AE";
  const t = d.seo;
  const licence = u.regulators.mohesr ? "MoHESR (UAE)" : (u.authority ?? (u.regulators.khda ? "KHDA (Dubai)" : u.regulators.local));
  const bf = u.fees?.bachelor;
  const today = new Date().toISOString().slice(0, 10);
  const nextClose = u.admissions?.windows.filter((w) => w.closes && w.closes >= today).sort((a, b) => a.closes!.localeCompare(b.closes!))[0];
  const topRank = r?.qsWorld ? [r.qsWorld.rank, "QS World University Rankings"] : r?.theWorld ? [r.theWorld.rank, "THE World University Rankings"] : r?.qsArab ? [r.qsArab.rank, "QS Arab Region Rankings"] : null;
  // Latin names inside Arabic and Urdu sentences keep their own order
  const iso = (x: string) => (lang === "ar" || lang === "ur" ? `\u2068${x}\u2069` : x);
  const summary = [
    licence ? fmt(t.sum1, { name: iso(u.name), city: iso(u.city), country: cName, authority: iso(licence), levels: u.levels.map((l) => d.levels[l]).join(", ") }) : null,
    bf ? fmt(t.sum2, { fee: money(bf[0], curOf(u), intl) }) : null,
    topRank ? fmt(t.sum3, { rank: topRank[0], list: topRank[1] }) : null,
    u.req?.ielts ? fmt(t.sum4, { x: u.req.ielts.toFixed(1) }) : null,
    nextClose ? fmt(t.sum5, { date: new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "UTC" }).format(new Date(nextClose.closes!)) }) : null,
    det?.scholarships.length ? fmt(t.sum6, { n: det.scholarships.length }) : null,
  ].filter((x): x is string => !!x);
  const faqs: [string, string][] = [
    isAE
      ? [
          fmt(d.uni.faqAccredited, { name: u.name }),
          u.regulators.mohesr ? fmt(d.uni.faqAccreditedYes, { name: u.name }) : fmt(d.uni.faqAccreditedFz, { name: u.name, authority }),
        ]
      : [fmt(d.v4.faqLicensed, { name: u.name, country: cName }), fmt(d.v4.faqLicensedAns, { name: u.name, authority: u.authority ?? "" })],
    [fmt(d.uni.faqFees, { name: u.name }), fee ? fmt(d.uni.faqFeesAns, { fee: fee.replace(`${d.common.from} `, "") }) : fmt(d.uni.faqFeesNone, { name: u.name })],
    [
      fmt(d.uni.faqLevels, { name: u.name }),
      fmt(d.uni.faqLevelsAns, {
        name: u.name,
        levels: u.levels.map((l) => d.levels[l]).join(", "),
        subjects: u.subjects.map((s) => d.subjects[s]).join(", ") || "—",
      }),
    ],
    [fmt(d.uni.faqHousing, { name: u.name }), u.housing?.onCampus ? d.uni.housingYes : d.uni.housingNo],
  ];

  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "CollegeOrUniversity",
      name: u.name,
      alternateName: [u.shortName, u.nameAr].filter(Boolean),
      url: u.website,
      sameAs: [u.website],
      foundingDate: u.founded ? String(u.founded) : undefined,
      parentOrganization: u.parent ? { "@type": "CollegeOrUniversity", name: u.parent } : undefined,
      address: { "@type": "PostalAddress", addressLocality: u.city, addressRegion: d.emirates[u.emirate], addressCountry: cOf(u) },
      hasCredential: nationallyLicensed(u)
        ? { "@type": "EducationalOccupationalCredential", credentialCategory: "accreditation", recognizedBy: { "@type": "GovernmentOrganization", name: u.regulators.mohesr ? "UAE Ministry of Higher Education and Scientific Research" : u.authority } }
        : undefined,
      mainEntityOfPage: `${siteUrl}/${lang}/universities/${u.slug}`,
    },
    ...(u.programs ?? []).slice(0, 8).map((pr) => ({
      "@context": "https://schema.org",
      "@type": "Course",
      name: pr.name,
      educationalCredentialAwarded: d.levels[pr.level],
      provider: { "@type": "CollegeOrUniversity", name: u.name, sameAs: u.website },
      offers: pr.feeAED ? { "@type": "Offer", category: "Tuition", price: pr.feeAED, priceCurrency: "AED" } : undefined,
      hasCourseInstance: pr.modes?.length ? { "@type": "CourseInstance", courseMode: pr.modes.map((m) => d.modes[m]) } : undefined,
    })),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: htmlLang[lang],
      mainEntity: [...(lang === "en" && det ? det.faqs.map((f) => [f.q, f.a] as [string, string]) : []), ...faqs].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];

  const roles = [
    { value: "student", label: d.match.q_who_student },
    { value: "parent", label: d.match.q_who_parent },
    { value: "professional", label: d.match.q_who_pro },
  ];

  return (
    <>
      <JsonLd data={jsonld} />
      <section className="relative overflow-hidden border-b-2 border-night bg-white">
        {m?.hero ? (
          <div className="relative h-44 border-b-2 border-night bg-night sm:h-72">
            <SafeImg src={m.hero} alt="" className="size-full object-cover opacity-90" fetchPriority="high" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/60 to-transparent" />
          </div>
        ) : (
          <div className="dunes h-28 border-b-2 border-night sm:h-40" />
        )}
        <Container className="relative pb-6 sm:pb-10">
          <div className="-mt-12 flex items-end gap-4 sm:-mt-16">
            <UniLogo name={u.name} logo={m?.logo} website={u.website} initials={badgeText(u)} size="xl" alt={fmt(d.v2.logoAlt, { name: u.name })} />
            {m?.tour ? (
              <a href={m.tour} target="_blank" rel="noopener" className="btn-pop mb-1 ms-auto inline-flex h-12 items-center gap-2 rounded-2xl bg-electric px-4 font-bold text-white">
                🥽 <span className="hidden sm:inline">{d.v2.tour}</span><span className="sm:hidden">360°</span>
              </a>
            ) : null}
          </div>
          <div className="mt-4">
            <Breadcrumbs
              lang={lang}
              items={[
                { name: d.common.breadcrumbHome, href: p("") },
                { name: d.nav.universities, href: p("/universities") },
                isAE
                  ? { name: d.emirates[u.emirate], href: p(`/emirates/${u.emirate}`) }
                  : { name: cName, href: p(`/countries/${countryById(cOf(u)).slug}`) },
                { name: u.shortName ?? u.name },
              ]}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <KindSticker kind={kind} label={d.v2[`kind_${kind}`]} />
            {u.type === "branch" && u.homeCountry !== "AE" ? <span className="sticker bg-white">{countryName(u.homeCountry, htmlLang[lang])}</span> : null}
            {r?.qsWorld ? <span className="sticker tilt-l bg-gold">🏆 QS {d.v2.rankWorld} #{r.qsWorld.rank}</span> : null}
            {r?.qsWorld?.uae ? <span className="sticker bg-white">{fmt(d.v2.rankUae, { n: r.qsWorld.uae, country: cName })}</span> : null}
          </div>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">{u.name}</h1>
          {u.nameAr && lang === "ar" ? null : u.nameAr ? (
            <p className="mt-1 text-lg text-muted" lang="ar" dir="rtl">
              {u.nameAr}
            </p>
          ) : null}
          <p className="mt-2 flex items-center gap-1.5 font-medium text-muted">
            <MapPin className="size-4" aria-hidden />
            {(isAE ? [u.area, u.city !== EMIRATE_EN[u.emirate] ? u.city : null, d.emirates[u.emirate]] : [u.area, u.city, u.city.toLowerCase().includes(String(d.emirates[u.emirate]).toLowerCase()) || u.emirate === "qatar" || u.emirate === "bahrain" || u.emirate === "kuwait" ? null : d.emirates[u.emirate], cName]).filter(Boolean).join(", ")}
          </p>
          <div className="mt-4">
            <AccreditationBadges u={u} d={d} />
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Fact icon={<Wallet className="size-4" />} label={d.uni.fees} value={fee ?? d.common.notPublished} />
            <Fact icon={<GraduationCap className="size-4" />} label={d.uni.levelsOffered} value={u.levels.map((l) => d.levels[l]).join(" · ")} />
            <Fact icon={<CalendarDays className="size-4" />} label={d.uni.intakes} value={u.intakes?.join(", ") ?? d.common.notPublished} />
            <Fact icon={<Home className="size-4" />} label={d.uni.housing} value={u.housing?.onCampus ? d.common.yes : u.housing ? d.common.no : d.common.notPublished} />
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={p(`/apply?uni=${u.slug}`)} className="btn-pop inline-flex h-11 items-center rounded-xl bg-sun px-5 text-sm font-bold text-white hover:bg-sun-dark">
              {d.r2.applyB}
            </Link>
            <Link href={p(`/cost-calculator?u=${u.slug}`)} className="btn-pop inline-flex h-11 items-center rounded-xl bg-white px-4 text-sm font-bold">
              {d.uni.estimateCta}
            </Link>
            <CompareButton slug={u.slug} label={d.common.compare} />
            <a href={u.website} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-palm hover:underline">
              {d.uni.visitWebsite} <ExternalLink className="size-4" aria-hidden />
            </a>
            {det?.brochure ? (
              <a href={det.brochure} target="_blank" rel="noopener" className="btn-pop inline-flex h-11 items-center gap-1.5 rounded-xl bg-gold px-4 text-sm font-bold">
                📘 {d.v3.uni_brochure}
              </a>
            ) : null}
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[1fr_380px] lg:py-12">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="glance" className="card bg-white p-5 sm:p-6">
            <h2 id="glance" className="font-display text-2xl font-extrabold">{t.sumT}</h2>
            <p className="mt-2 text-lg leading-relaxed">{summary.join(" ")}</p>
            <p className="mt-2 text-xs text-muted">{t.updated}: <time dateTime={u.lastChecked}>{u.lastChecked}</time></p>
          </section>

          {u.dataQuality === "partial" ? <p className="rounded-2xl bg-warn-soft p-4 text-sm text-warn">{d.uni.partialData}</p> : null}

          {det?.usp.length ? (
            <section aria-labelledby="usp">
              <h2 id="usp" className="font-display text-3xl font-extrabold">{d.v3.uni_usp}</h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" lang="en">
                {det.usp.map((x, i) => (
                  <li key={i} className={`card flex gap-3 p-4 font-semibold ${["bg-gold", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft"][i % 5]}`}>
                    <span className="text-2xl" aria-hidden>{["⚡", "🎯", "🌍", "🏆", "💡"][i % 5]}</span>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {m?.items?.length || m?.tour || det?.life?.highlights.length ? (
            <section aria-labelledby="life">
              <h2 id="life" className="font-display text-3xl font-extrabold">{d.v3.uni_life}</h2>
              {det?.life?.summary ? (
                <p className="mt-3 max-w-3xl text-lg leading-relaxed" lang="en">
                  {det.life.summary}
                </p>
              ) : null}
              {det?.life?.highlights.length ? (
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2" lang="en">
                  {det.life.highlights.map((h, i) => (
                    <li key={i} className={`flex gap-2 rounded-xl border-2 border-night p-3 text-sm font-medium ${["bg-gold", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft", "bg-mango-soft"][i % 6]}`}>
                      <span aria-hidden>{["🎉", "⚽", "🎭", "🧪", "🌍", "🏆", "🎨", "🤝"][i % 8]}</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {det?.life?.housing ? (
                <p className="mt-4 text-sm" lang="en">
                  <span className="font-bold">🛏️ {d.v3.uni_housing}:</span> {det.life.housing}
                </p>
              ) : null}
              {m?.tour ? (
                <a href={m.tour} target="_blank" rel="noopener" className="card mt-5 flex items-center gap-4 bg-electric p-5 text-white">
                  <span className="text-4xl" aria-hidden>🥽</span>
                  <span className="flex-1">
                    <span className="block font-display text-xl font-extrabold">{d.v2.tour}</span>
                    <span className="block text-sm text-white/85">{d.v2.tourSub}</span>
                  </span>
                  <ExternalLink className="size-5" aria-hidden />
                </a>
              ) : null}
              {m?.items?.length ? (
                <div className="mt-5">
                  <MediaWall
                    items={m.items.slice(0, 7)}
                    uniName={u.name}
                    labels={{ play: d.v2.play, kinds: { campus_tour: d.v2.vk_campus_tour, student_testimonial: d.v2.vk_student_testimonial, alumni_story: d.v2.vk_alumni_story, overview: d.v2.vk_overview } }}
                  />
                </div>
              ) : null}
              {socials.length ? (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">{d.v3.uni_lifeFollow}:</span>
                  {socials.map(([label, href]) => (
                    <a key={label} href={href} target="_blank" rel="noopener" className="btn-pop inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-bold">
                      {label}
                    </a>
                  ))}
                </div>
              ) : null}
              <p className="mt-3 text-xs text-muted">{d.v2.officialNote}</p>
            </section>
          ) : null}

          <section aria-labelledby="rank">
            <h2 id="rank" className="font-display text-3xl font-extrabold">{d.uni.rankings}</h2>
            {r ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(Object.keys(rankingEditions) as RankKey[])
                  .filter((k) => r[k])
                  .map((k, n) => (
                    <a key={k} href={rankingEditions[k].url} target="_blank" rel="noopener nofollow" className={`card p-4 ${n === 0 ? "bg-gold" : "bg-white"}`}>
                      <span className="block text-xs font-bold text-night/70">
                        {rankingEditions[k].short} {rankingEditions[k].edition}
                      </span>
                      <span className="mt-1 block font-display text-3xl font-extrabold">#{r[k]!.rank}</span>
                      {r[k]!.uae ? <span className="mt-1 block text-sm font-semibold">{fmt(d.v2.rankUae, { n: r[k]!.uae!, country: cName })}</span> : null}
                    </a>
                  ))}
              </div>
            ) : (
              <p className="card mt-4 p-5 text-muted">{d.v2.rankNone}</p>
            )}
            {u.rankings?.qsWorld && !r?.qsWorld ? <p className="mt-3 text-sm text-muted">{u.parent ? `${u.parent}: ` : ""}{u.rankings.qsWorld}</p> : null}
          </section>

          <section aria-labelledby="scholarships" id="scholarships" className="scroll-mt-24">
            <h2 id="scholarships-h" className="font-display text-3xl font-extrabold">🏅 {d.v3.nav_scholarships}</h2>
            {det?.scholarships.length ? (
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" lang="en">
                {det.scholarships.map((sc, i) => (
                  <li key={i} className="card p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-bold">{sc.name}</p>
                      {sc.value && sc.value.length <= 40 ? <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold ring-2 ring-night">{sc.value}</span> : null}
                    </div>
                    {sc.value && sc.value.length > 40 ? <p className="mt-1 text-sm font-semibold">💰 {sc.value}</p> : null}
                    {sc.eligibility ? <p className="mt-1 text-sm text-night/80">{sc.eligibility}</p> : null}
                    <p className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-muted">
                      {sc.level ? <span>{sc.level}</span> : null}
                      {sc.url ?? det.scholarshipsUrl ? (
                        <a href={sc.url ?? det.scholarshipsUrl} target="_blank" rel="noopener nofollow" className="text-electric hover:underline">
                          {d.v3.sch_official} ↗
                        </a>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="card mt-4 p-5 text-muted">{d.v3.sch_none}</p>
            )}
            <p className="mt-3 text-xs text-muted">{d.v3.sch_tip}</p>
          </section>

          <section aria-labelledby="acc">
            <h2 id="acc" className="font-display text-3xl font-extrabold">{d.uni.accreditation}</h2>
            <div className="card mt-4 p-5">
              <KindSticker kind={kind} label={d.v2[`kind_${kind}`]} tilt={false} />
              <p className="mt-3 leading-relaxed">{d.v2[`kindD_${kind}`]}</p>
              <div className="mt-4">
                <AccreditationBadges u={u} d={d} />
              </div>
              <h3 className="mt-4 font-semibold">{d.uni.whatThisMeans}</h3>
              <p className="mt-1 leading-relaxed text-muted">{!isAE ? fmt(d.v4.meaningGulf, { authority: u.authority ?? "" }) : u.regulators.mohesr ? d.uni.meaningFederal : d.uni.meaningFreeZone}</p>
              {u.parent ? (
                <p className="mt-3 text-sm">
                  <span className="font-semibold">{d.uni.parent}:</span> {u.parent}
                </p>
              ) : null}
            </div>
          </section>


          <BranchVsHome u={u} lang={lang} d={d} />

          <section aria-labelledby="study">
            <h2 id="study" className="font-display text-3xl font-extrabold">{d.uni.levelsOffered}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {u.subjects.map((s) => (
                <Link key={s} href={p(`/subjects/${s}`)} className="rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-night/10 hover:ring-sun">
                  {d.subjects[s]}
                </Link>
              ))}
            </div>

            {u.fees ? (
              <div className="card mt-5 overflow-hidden">
                <table className="w-full text-sm">
                  <caption className="sr-only">{d.uni.fees}</caption>
                  <thead className="bg-sand-100 text-start">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-start font-semibold">{d.uni.level}</th>
                      <th scope="col" className="px-4 py-3 text-end font-semibold">{d.uni.tuitionYear}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-night/5">
                    {LEVEL_ORDER.filter((l) => u.fees?.[l as keyof typeof u.fees]).map((l) => {
                      const b = u.fees![l as keyof typeof u.fees]!;
                      return (
                        <tr key={l}>
                          <th scope="row" className="px-4 py-3 text-start font-medium">{d.levels[l]}</th>
                          <td className="px-4 py-3 text-end tabular-nums">
                            {money(b[0], curOf(u), intl)}
                            {b[1] !== b[0] ? ` – ${money(b[1], curOf(u), intl)}` : ""}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="border-t border-night/5 px-4 py-3 text-xs text-muted">{d.uni.feeNote}</p>
              </div>
            ) : null}

            {u.programs?.length ? (
              <div className="mt-5">
                <h3 className="font-semibold">{d.uni.programs}</h3>
                {!isAE ? <p className="text-sm text-muted">{d.r2.pgMay}</p> : null}
                <ul className="mt-3 divide-y divide-night/5 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
                  {u.programs.map((pr) => (
                    <li key={pr.name} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="font-medium" lang="en">{pr.name}</span>
                      <span className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-muted">
                        <Pill>{d.levels[pr.level]}</Pill>
                        {pr.durationYears ? <span>{pr.durationYears} y</span> : null}
                        {pr.feeAED ? <span className="font-semibold text-night">{money(pr.feeAED, "AED", intl)}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <section aria-labelledby="details" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <h2 id="details" className="sr-only">{d.uni.overview}</h2>
            <Detail icon={<Clock className="size-5" />} title={d.uni.studyModes} body={u.modes.map((m) => d.modes[m]).join(" · ")} />
            <Detail icon={<CalendarDays className="size-5" />} title={d.uni.intakes} body={u.intakes?.join(", ") ?? d.common.notPublished} />
            <Detail
              icon={<Home className="size-5" />}
              title={d.uni.housing}
              body={
                (u.housing?.onCampus ? d.uni.housingYes : d.uni.housingNo) +
                (u.housing?.fromAEDMonth ? ` · ${d.common.from} ${money(u.housing.fromAEDMonth, "AED", intl)} ${d.common.perMonth}` : "")
              }
              note={u.housing?.note}
            />
            <Detail icon={<Award className="size-5" />} title={d.uni.scholarships} body={u.scholarships ?? d.common.notPublished} en={!!u.scholarships} />
            {u.englishReq ? <Detail icon={<Languages className="size-5" />} title={d.uni.english} body={u.englishReq} en /> : null}
            
          </section>

          <VisaHousing u={u} lang={lang} d={d} />
          <Reviews u={u} lang={lang} d={d} />

          {u.highlights?.length ? (
            <ul className="space-y-2">
              {u.highlights.map((h) => (
                <li key={h} className="flex gap-2 rounded-2xl bg-palm-soft/60 p-4 text-sm" lang="en">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-palm" aria-hidden /> {h}
                </li>
              ))}
            </ul>
          ) : null}

          <section aria-labelledby="faq">
            <h2 id="faq" className="font-display text-3xl font-extrabold">{fmt(d.v3.uni_faqTitle, { name: u.shortName && u.shortName.length < 14 ? u.shortName : u.name })}</h2>
            <div className="card mt-4 divide-y-2 divide-night/10">
              {det?.faqs.map((f) => (
                <details key={f.q} className="group p-5" lang="en">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {f.q}
                    <span className="text-xl text-sun transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-night/80">{f.a}</p>
                </details>
              ))}
              {faqs.map(([q, a]) => (
                <details key={q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {q}
                    <span className="text-xl text-sun transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
          </section>

          {det?.faqs.length ? <p className="-mt-4 text-xs text-muted">{fmt(d.v3.uni_faqSource, { name: u.name })}</p> : null}
          <SourceList sources={[...u.sources, ...(det?.sources ?? [])].filter((x, i, a) => a.indexOf(x) === i).slice(0, 14)} label={d.common.sources} checked={u.lastChecked} checkedLabel={d.common.lastChecked} />
          <p className="text-xs text-muted">{d.common.dataNote}</p>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ApplyCard u={u} lang={lang} d={d} />
          {det?.brochure ? (
            <a href={det.brochure} target="_blank" rel="noopener" className="card flex items-center gap-3 bg-gold p-4 font-display text-lg font-extrabold">
              <span className="text-3xl" aria-hidden>📘</span> {d.v3.uni_brochure} <ExternalLink className="ms-auto size-5" aria-hidden />
            </a>
          ) : null}
          {det && (det.openDays.length || det.openDayUrl) ? (
            <section className="card p-5" aria-labelledby="open">
              <h2 id="open" className="font-display text-xl font-extrabold">🗓️ {d.v3.uni_openDays}</h2>
              {det.openDays.length ? (
                <ul className="mt-3 grid gap-2" lang="en">
                  {det.openDays.slice(0, 5).map((o, i) => (
                    <li key={i} className="rounded-xl border-2 border-night/15 bg-sand-50 p-3">
                      <p className="text-sm font-bold">{o.title}</p>
                      <p className="mt-0.5 text-xs font-semibold text-muted">
                        {[o.date, o.format].filter(Boolean).join(" · ")}
                      </p>
                      {o.url ? (
                        <a href={o.url} target="_blank" rel="noopener" className="mt-1 inline-block text-xs font-bold text-electric hover:underline">
                          {d.v3.sch_official} ↗
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">{d.v3.uni_openNone}</p>
              )}
              {det.openDayUrl ? (
                <a href={det.openDayUrl} target="_blank" rel="noopener" className="btn-pop mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-electric px-4 text-sm font-bold text-white">
                  {d.v3.uni_bookVisit} <ExternalLink className="size-4" aria-hidden />
                </a>
              ) : null}
            </section>
          ) : null}
          <section id="ask" className="card scroll-mt-24 p-5">
            <h2 className="font-display text-xl font-bold">{fmt(d.uni.askAdmission, { name: u.shortName ?? u.name })}</h2>
            <p className="mt-1 text-sm text-muted">{d.lead.sub}</p>
            <div className="mt-4">
              <LeadForm
                lang={lang}
                kind="university"
                meta={{ university: u.slug }}
                labels={{ ...d.lead, roles }}
              />
            </div>
          </section>
        </aside>
      </Container>

      {pairsFor(u.slug).length ? (
        <Container className="pb-8">
          <h2 className="mb-3 font-display text-2xl font-bold">{d.r2.vsMore}</h2>
          <ul className="flex flex-wrap gap-2">
            {pairsFor(u.slug).map((x) => (
              <li key={x.slug}>
                <Link href={p(`/compare/${x.slug}`)} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">
                  {u.shortName ?? u.name} vs {x.other.shortName ?? x.other.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      ) : null}

      {similar.length ? (
        <Container className="pb-6">
          <h2 className="mb-4 font-display text-2xl font-bold">{d.uni.similar}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <UniCard key={s.slug} u={s} lang={lang} d={d} />
            ))}
          </div>
          <Link href={p("/match")} className="mt-6 inline-flex items-center gap-1 font-semibold text-sun-dark">
            {d.common.startMatch} <ArrowRight className="flip-rtl size-4" aria-hidden />
          </Link>
        </Container>
      ) : null}
      <Container className="pb-8"><PostLinks lang={lang} d={d} uni={u.slug} /><Feedback lang={lang} d={d} /></Container>
      <span hidden>{locales.length}</span>
    </>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-sand-50 p-3 ring-1 ring-night/5">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold leading-snug">{value}</dd>
    </div>
  );
}

function Detail({ icon, title, body, note, en }: { icon: React.ReactNode; title: string; body: string; note?: string; en?: boolean }) {
  return (
    <div className="card p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-palm">
        {icon}
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed" lang={en ? "en" : undefined}>
        {body}
      </p>
      {note ? (
        <p className="mt-1 text-xs text-muted" lang="en">
          {note}
        </p>
      ) : null}
    </div>
  );
}
