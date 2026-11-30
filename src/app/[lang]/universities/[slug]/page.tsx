import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin, CalendarDays, Home, GraduationCap, Clock, Award, Languages, Wallet, ArrowRight, BadgeCheck } from "lucide-react";
import { hasLocale, htmlLang, locales, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { universities, uniBySlug, slim } from "@/data/universities";
import type { Level } from "@/data/types";
import { countryName } from "@/data/countries";
import { AccreditationBadges, Breadcrumbs, Container, JsonLd, Pill, SourceList, UniCard, feeLabel, badgeText } from "@/components/ui";
import { CompareButton } from "@/components/CompareTray";
import { RecognitionWidget } from "@/components/RecognitionWidget";
import { LeadForm } from "@/components/LeadForm";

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
    title: fmt(d.uni.metaTitle, { name: u.shortName ?? u.name }),
    description: fmt(d.uni.metaDescription, vars),
    siteName: d.meta.siteName,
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
  const authority = u.regulators.khda ? "KHDA (Dubai)" : u.regulators.local ?? "";

  const similar = universities
    .filter((x) => x.slug !== u.slug && (x.emirate === u.emirate || x.homeCountry === u.homeCountry) && x.subjects.some((s) => u.subjects.includes(s)))
    .sort((a, b) => b.subjects.filter((s) => u.subjects.includes(s)).length - a.subjects.filter((s) => u.subjects.includes(s)).length)
    .slice(0, 3);

  const faqs: [string, string][] = [
    [
      fmt(d.uni.faqAccredited, { name: u.name }),
      u.regulators.mohesr ? fmt(d.uni.faqAccreditedYes, { name: u.name }) : fmt(d.uni.faqAccreditedFz, { name: u.name, authority }),
    ],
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
      address: { "@type": "PostalAddress", addressLocality: u.city, addressRegion: d.emirates[u.emirate], addressCountry: "AE" },
      hasCredential: u.regulators.mohesr
        ? { "@type": "EducationalOccupationalCredential", credentialCategory: "accreditation", recognizedBy: { "@type": "GovernmentOrganization", name: "UAE Ministry of Higher Education and Scientific Research" } }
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
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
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
      <section className="border-b border-night/5 bg-white">
        <Container className="py-6 sm:py-10">
          <Breadcrumbs
            lang={lang}
            items={[
              { name: d.common.breadcrumbHome, href: p("") },
              { name: d.nav.universities, href: p("/universities") },
              { name: d.emirates[u.emirate], href: p(`/emirates/${u.emirate}`) },
              { name: u.shortName ?? u.name },
            ]}
          />
          <div className="mt-5 flex items-start gap-4">
            <div className="hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-night font-display text-lg font-bold text-white sm:flex">
              {badgeText(u)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2">
                <Pill tone={u.type === "branch" ? "sun" : u.type === "federal" ? "night" : "sand"}>{d.types[u.type]}</Pill>
                {u.type === "branch" && u.homeCountry !== "AE" ? <Pill>{countryName(u.homeCountry, htmlLang[lang])}</Pill> : null}
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{u.name}</h1>
              {u.nameAr && lang === "ar" ? null : u.nameAr ? (
                <p className="mt-1 text-lg text-muted" lang="ar" dir="rtl">
                  {u.nameAr}
                </p>
              ) : null}
              <p className="mt-2 flex items-center gap-1.5 text-muted">
                <MapPin className="size-4" aria-hidden />
                {[u.area, u.city !== EMIRATE_EN[u.emirate] ? u.city : null, d.emirates[u.emirate]].filter(Boolean).join(" · ")}
              </p>
              <div className="mt-4">
                <AccreditationBadges u={u} d={d} />
              </div>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Fact icon={<Wallet className="size-4" />} label={d.uni.fees} value={fee ?? d.common.notPublished} />
            <Fact icon={<GraduationCap className="size-4" />} label={d.uni.levelsOffered} value={u.levels.map((l) => d.levels[l]).join(" · ")} />
            <Fact icon={<CalendarDays className="size-4" />} label={d.uni.intakes} value={u.intakes?.join(", ") ?? d.common.notPublished} />
            <Fact icon={<Home className="size-4" />} label={d.uni.housing} value={u.housing?.onCampus ? d.common.yes : u.housing ? d.common.no : d.common.notPublished} />
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            <a href="#ask" className="inline-flex h-11 items-center rounded-xl bg-sun px-5 text-sm font-semibold text-white hover:bg-sun-dark">
              {d.uni.applyCta}
            </a>
            <Link href={p(`/cost-calculator?u=${u.slug}`)} className="inline-flex h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold ring-1 ring-night/15 hover:ring-night/30">
              {d.uni.estimateCta}
            </Link>
            <CompareButton slug={u.slug} label={d.common.compare} />
            <a href={u.website} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-palm hover:underline">
              {d.uni.visitWebsite} <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[1fr_380px] lg:py-12">
        <div className="min-w-0 space-y-8">
          {u.dataQuality === "partial" ? <p className="rounded-2xl bg-warn-soft p-4 text-sm text-warn">{d.uni.partialData}</p> : null}

          <section aria-labelledby="acc">
            <h2 id="acc" className="font-display text-2xl font-bold">{d.uni.accreditation}</h2>
            <div className="card mt-4 p-5">
              <AccreditationBadges u={u} d={d} />
              <h3 className="mt-4 font-semibold">{d.uni.whatThisMeans}</h3>
              <p className="mt-1 leading-relaxed text-muted">{u.regulators.mohesr ? d.uni.meaningFederal : d.uni.meaningFreeZone}</p>
              {u.parent ? (
                <p className="mt-3 text-sm">
                  <span className="font-semibold">{d.uni.parent}:</span> {u.parent}
                </p>
              ) : null}
            </div>
          </section>

          <section aria-labelledby="rec">
            <h2 id="rec" className="font-display text-2xl font-bold">{d.uni.recognitionFor}…</h2>
            <div className="mt-4">
              <RecognitionWidget lang={lang} intl={htmlLang[lang]} d={{ ...d.rec, chooseCountry: d.uni.chooseCountry, anyUni: d.cost.anyUni }} fixedUni={slim(u)} />
            </div>
          </section>

          <section aria-labelledby="study">
            <h2 id="study" className="font-display text-2xl font-bold">{d.uni.levelsOffered}</h2>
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
                            {money(b[0], "AED", intl)}
                            {b[1] !== b[0] ? ` – ${money(b[1], "AED", intl)}` : ""}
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

          <section aria-labelledby="details" className="grid gap-4 sm:grid-cols-2">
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
            {u.rankings?.qsWorld ? <Detail icon={<BadgeCheck className="size-5" />} title={d.uni.rankings} body={`QS World: ${u.rankings.qsWorld}`} en /> : null}
          </section>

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
            <h2 id="faq" className="font-display text-2xl font-bold">{d.uni.faq}</h2>
            <div className="mt-4 divide-y divide-night/10 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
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

          <SourceList sources={u.sources} label={d.common.sources} checked={u.lastChecked} checkedLabel={d.common.lastChecked} />
          <p className="text-xs text-muted">{d.common.dataNote}</p>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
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

      {similar.length ? (
        <Container className="pb-6">
          <h2 className="mb-4 font-display text-2xl font-bold">{d.uni.similar}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <UniCard key={s.slug} u={s} lang={lang} d={d} />
            ))}
          </div>
          <Link href={p("/match")} className="mt-6 inline-flex items-center gap-1 font-semibold text-sun-dark">
            {d.common.startMatch} <ArrowRight className="flip-rtl size-4" aria-hidden />
          </Link>
        </Container>
      ) : null}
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
