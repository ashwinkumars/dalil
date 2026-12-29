import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt, money } from "@/i18n/format";
import { htmlLang, intlLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { uniBySlug } from "@/data/universities";
import { cOf, countryById, curOf } from "@/data/countries-gcc";
import { countryName, flag } from "@/data/countries";
import { details } from "@/data/details";
import { detailOf, fieldNote, isRich, movedTo, programmeOf, programmesOf, similar } from "@/data/programmes";
import { Bullets, Entry, Fees, feeText, h2c as h2, heading, Out, Own, StudyPlan } from "@/components/ProgrammeSections";
import { Faq } from "@/components/Faq";
import { groupLabels, lengthOf } from "@/components/ProgrammeList";
import { PageHeader } from "@/components/PageHeader";
import { UniLogo } from "@/components/UniLogo";
import { badgeText, Container, JsonLd, PrimaryLink } from "@/components/ui";

/** Built on the first visit and then kept: there are thousands of these in seven languages. */
export const dynamicParams = true;
export const revalidate = 2592000;
export const generateStaticParams = () => [];

type P = PageProps<"/[lang]/universities/[slug]/programmes/[programme]">;
async function get(params: P["params"]) {
  const { slug, programme } = await params;
  const u = uniBySlug(slug);
  const p = programmeOf(slug, programme);
  return u && p ? { u, p } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const x = await get(params);
  if (!x) return {};
  const { u, p } = x;
  const full = fmt(d.v6.prMeta, { prog: p.n, name: u.name });
  const m = pageMeta({
    lang,
    path: `/universities/${u.slug}/programmes/${p.id}`,
    title: full.length > 62 && u.shortName ? fmt(d.v6.prMeta, { prog: p.n, name: u.shortName }) : full,
    description: fmt(d.v6.prMetaD, { prog: p.n, name: u.name, city: u.city }),
    siteName: d.meta.siteName,
  });
  // Pages the university gives us almost nothing for stay out of search engines, but their links still count.
  return isRich(p) ? m : { ...m, robots: { index: false, follow: true } };
}

export default async function ProgrammePage({ params }: P) {
  const { lang, d } = await ctx(params);
  const x = await get(params);
  if (!x) {
    // Programmes that were merged or renamed keep their old address working
    const { slug, programme } = await params;
    const to = uniBySlug(slug) ? movedTo(slug, programme) : undefined;
    if (to === undefined) notFound();
    permanentRedirect(`/${lang}/universities/${slug}/programmes${to ? `/${to}` : ""}`);
  }
  const { u, p } = x;
  const t = d.v6;
  const v = d.v8;
  const intl = intlLocale[lang];
  const c = cOf(u);
  const country = countryName(c, htmlLang[lang]);
  const gl = groupLabels(t);
  const [e, note] = await Promise.all([detailOf(u.slug, p.id), fieldNote(lang, p.f)]);
  const det = details[u.slug];
  const list = new Intl.ListFormat(intl, { type: "conjunction" });
  // Latin names inside Arabic and Urdu sentences keep their own order
  const iso = (z: string) => (lang === "ar" || lang === "ur" ? `\u2068${z}\u2069` : z);
  const month = (m: number) => new Intl.DateTimeFormat(intl, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m - 1, 1)));
  const day = (z: string) => new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "UTC" }).format(new Date(z));
  const len = e.yf ? (e.yf[0] === e.yf[1] ? fmt(t.prYears, { n: e.yf[0] }) : fmt(v.yf, { a: e.yf[0].toLocaleString(intl), b: e.yf[1].toLocaleString(intl) })) : lengthOf(p, t);
  const uf = p.l === "certificate" ? undefined : (u.fees?.[p.l] ?? (p.l === "mba" ? u.fees?.master : undefined));
  const range = uf ? (uf[0] === uf[1] ? money(uf[0], curOf(u), intl) : `${money(uf[0], curOf(u), intl)} – ${money(uf[1], curOf(u), intl)}`) : "";
  const modeL: Record<string, string> = { "full-time": d.modes["full-time"], evening: d.modes.evening, weekend: d.modes.weekend, online: d.modes["online-hybrid"], blended: d.modes["online-hybrid"], "part-time": d.v7.partTime };
  const modes = p.m?.length ? list.format([...new Set(p.m.map((m) => modeL[m]))]) : "";
  const names = new Intl.DisplayNames(intl, { type: "language" });
  const langs = p.la ? list.format([["English", "en"], ["Arabic", "ar"], ["French", "fr"], ["Chinese", "zh"]].filter(([n]) => p.la!.includes(n)).map(([, k]) => names.of(k)!)) || p.la : "";
  const intakes = e.in?.length ? list.format(e.in.map(month)) : p.st?.length ? list.format(p.st) : "";
  const starts = intakes || (u.startMonths?.length ? list.format(u.startMonths.map(month)) : "");
  const main = e.fe?.find((f) => !f[0]) ?? e.fe?.find((f) => !/^@(app|reg|dep|grad)$/.test(f[0]));
  const oldFee = p.fee ? `${money(p.fee.a, p.fee.cur, intl)} ${p.fee.per === "credit" ? d.v7.perCredit : p.fee.per === "year" ? v.perYear : d.v7.whole}` : "";
  const feeNow = main ? feeText(main, lang, d) : oldFee;
  const facts: [string, React.ReactNode][] = (
    [
      [t.prLevel, p.l === "certificate" ? gl[p.g] : d.levels[p.l]],
      [t.prLen, len],
      [t.prCredits, p.cr ? String(p.cr) : ""],
      feeNow ? [t.prFee, feeNow] : [t.prFeeU, range ? fmt(t.prFeeA, { fee: range }) : ""],
      [v.intakes, starts],
      [t.prMode, modes],
      [t.prLang, langs],
      [t.prCollege, p.c ? <Own key="c">{p.c}</Own> : ""],
      [v.award, e.aw ? <Own key="aw">{e.aw}</Own> : ""],
      [v.campus, e.cp ? <Own key="cp">{e.cp}</Own> : ""],
      [t.prPlace, <span key="pl">{flag(c)} <bdi>{u.city}</bdi>{lang === "ar" || lang === "ur" ? "، " : ", "}{country}</span>],
    ] as [string, React.ReactNode][]
  ).filter(([, z]) => z);
  const req = [u.req?.grade && p.g === "ug" ? fmt(t.prGrade, { n: u.req.grade }) : "", u.req?.ielts ? fmt(t.prIelts, { n: u.req.ielts.toFixed(1) }) : ""].filter(Boolean);
  const nC = e.sy?.reduce((a, g) => a + g[1].length, 0) ?? 0;
  const nCr = e.sy?.reduce((a, g) => a + g[1].reduce((z, y) => z + (Number(y[2]) || 0), 0), 0) ?? 0;
  const partial = !!p.cr && nCr > 0 && nCr < p.cr * 0.5; // some universities publish the first year only
  const about = [
    `${fmt(t.prSum, { prog: iso(p.n), name: iso(u.name), city: iso(u.city), country })}${p.c ? ` ${fmt(t.prSumC, { college: iso(p.c) })}` : ""}`,
    len ? fmt(v.sLen, { v: len }) : "",
    p.cr ? fmt(v.sCr, { n: p.cr }) : "",
    nC > 3 && !partial ? fmt(v.sPlan, { n: nC }) : "",
    langs ? fmt(v.sLang, { v: langs }) : "",
    e.ac?.length ? fmt(v.sAcc, { v: iso(list.format(e.ac)) }) : "",
  ].filter(Boolean).join(" ");
  // Courses from the middle of the plan say more about a programme than first-year English and maths
  const own = e.sy?.flatMap((g) => g[1].map((y) => y[0] as string)).filter((n) => !/english|arabic|islamic|calculus|elective|physical ed|internship|academic|communication skills|university/i.test(n)) ?? [];
  const pick = own.length > 5 ? [0, 0.25, 0.45, 0.65, 0.85].map((q) => own[Math.floor(q * own.length)]).filter((n, i, l) => l.indexOf(n) === i) : own.slice(0, 5);
  const first = e.er?.[0]?.[1].slice(0, 2) ?? [];
  const full = { prog: iso(p.n), name: iso(u.name) };
  const faqs = (
    [
      [fmt(v.q1, full), len ? fmt(v.sLen, { v: len }) : ""],
      [v.q2, p.cr ? fmt(v.a2, { n: p.cr }) : ""],
      [v.q3, feeNow ? fmt(v.a3, { v: iso(feeNow) }) : ""],
      [v.q4, first.length ? first.map(iso).join(". ") + "." : req.length ? req.join(". ") + "." : ""],
      [v.q5, pick.length > 2 ? fmt(v.a5, { v: list.format(pick.map(iso)) }) : ""],
      [v.q6, starts ? fmt(v.a6, { v: starts }) : ""],
      [v.q7, e.ca?.length ? list.format(e.ca.slice(0, 6).map(iso)) + "." : note ? `${note[1][0].toUpperCase()}${note[1].slice(1)}. ${v.jobsB}` : ""],
      [v.q8, v.a8],
    ] as [string, string][]
  ).filter(([, a]) => a);
  const sim = similar({ p, u });
  const same = programmesOf(u.slug).filter((y) => y.id !== p.id && (p.c ? y.c === p.c : y.s === p.s)).slice(0, 10);
  const url = `${siteUrl}/${lang}/universities/${u.slug}/programmes/${p.id}`;
  const jump = [[e.sy, "#plan", v.plan], [e.er, "#entry", t.prEntry], [e.fe, "#fees", t.prFee], [true, "#careers", t.prCareer], [true, "#faq", v.faq]].filter(([z]) => z) as [unknown, string, string][];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: p.n,
          description: about.replace(/[\u2068\u2069]/g, ""),
          url,
          sameAs: p.u,
          inLanguage: p.la === "Arabic" ? "ar" : p.la === "English" ? "en" : undefined,
          educationalLevel: p.l === "certificate" ? "Professional" : d.levels[p.l],
          educationalCredentialAwarded: p.n,
          numberOfCredits: p.cr,
          coursePrerequisites: e.er?.[0]?.[1].slice(0, 5),
          syllabusSections: e.sy?.slice(0, 12).map(([h, l]) => ({ "@type": "Syllabus", name: heading(h || "@plan", v, lang).text, description: l.slice(0, 12).map((y) => y[0]).join("; ") })),
          provider: { "@type": "CollegeOrUniversity", name: u.name, sameAs: u.website, department: p.c ? { "@type": "Organization", name: p.c } : undefined },
          offers: main ? { "@type": "Offer", category: "Tuition", price: main[1], priceCurrency: main[2] } : p.fee ? { "@type": "Offer", category: "Tuition", price: p.fee.a, priceCurrency: p.fee.cur } : { "@type": "Offer", category: "Paid" },
          hasCourseInstance: { "@type": "CourseInstance", courseMode: p.m?.includes("online") ? "Online" : "Onsite", location: { "@type": "Place", name: `${u.name}, ${u.city}`, address: { "@type": "PostalAddress", addressLocality: u.city, addressCountry: c } }, courseWorkload: p.y ? `P${p.y}Y` : p.mo ? `P${p.mo}M` : undefined },
        }}
      />
      <PageHeader lang={lang} tone="gold" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: u.name, href: `/${lang}/universities/${u.slug}` }, { name: t.navProg, href: `/${lang}/universities/${u.slug}/programmes` }, { name: p.n }]} title={p.n} intro={undefined}>
        <Link href={`/${lang}/universities/${u.slug}`} className="relative mt-4 inline-flex items-center gap-3 text-lg font-bold hover:underline">
          <UniLogo name={u.name} logo={u.card?.logo} website={u.website} initials={badgeText(u)} size="sm" />
          {u.name}
        </Link>
      </PageHeader>
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 py-7 sm:py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-10 sm:gap-12">
          <section>
            <h2 className={h2}>{t.prFacts}</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              {facts.map(([k, z]) => <div key={k} className="min-w-0 border-b border-night/15 py-3"><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 break-words font-bold leading-snug">{z}</dd></div>)}
            </dl>
            {jump.length > 2 ? <nav aria-label={t.prFacts} className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">{jump.map(([, h, l]) => <a key={h} href={h} className="inline-flex min-h-11 shrink-0 items-center rounded-full border-2 border-night bg-white px-4 text-sm font-bold hover:bg-mango-soft">{l}</a>)}</nav> : null}
          </section>
          <section>
            <h2 className={h2}>{v.about}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">{about}</p>
            {note ? <div className="mt-5 max-w-2xl rounded-2xl bg-mango-soft p-5"><h3 className="font-display text-lg font-extrabold">{v.field}</h3><p className="mt-1 leading-relaxed">{note[0]}</p><p className="mt-2 text-sm text-muted">{v.fieldB}</p></div> : null}
            {isRich(p) ? null : <p className="mt-4 max-w-2xl rounded-2xl bg-warn-soft p-4 text-warn">{t.prThin}</p>}
          </section>
          {e.mj?.length ? <section><h2 className={h2}>{t.prMajors}</h2><Bullets items={e.mj} /></section> : null}
          {e.sy ? <StudyPlan sy={e.sy} t={v} lang={lang} /> : null}
          {e.pl ? <section>{e.sy ? null : <h2 className={h2}>{v.plan}</h2>}<Out href={e.pl}>{v.planPdf} (PDF)</Out></section> : null}
          {e.er ? <Entry er={e.er} t={v} lang={lang} title={t.prEntry} /> : req.length ? <section id="entry"><h2 className={h2}>{fmt(t.prEntryU, { name: u.shortName ?? u.name })}</h2><ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">{req.map((r) => <li key={r}>{r}</li>)}</ul></section> : null}
          {e.dc ? <section><h2 className={h2}>{v.docs}</h2><Bullets items={e.dc} two={false} /></section> : null}
          {e.fe ? <Fees fe={e.fe} d={d} lang={lang} /> : null}
          {e.dl?.length ? <section><h2 className={h2}>{v.dates}</h2><dl className="mt-4 divide-y divide-night/10">{e.dl.map(([k, z]) => { const hd = heading(k, v, lang); return <div key={k + z} className="flex flex-wrap justify-between gap-x-6 py-2.5"><dt>{hd.own ? <Own>{hd.text}</Own> : hd.text}</dt><dd className="font-bold">{day(z)}</dd></div>; })}</dl></section> : null}
          {e.ac?.length ? <section><h2 className={h2}>{v.acc}</h2><Bullets items={e.ac} /></section> : null}
          <section id="careers" className="scroll-mt-24">
            <h2 className={h2}>{t.prCareer}</h2>
            {e.ca ? <><p className="mt-2 text-muted">{t.prCareerB}</p><Bullets items={e.ca} /></> : null}
            {e.wk ? <><h3 className="mt-5 font-bold">{v.work}</h3><Bullets items={e.wk} /></> : null}
            {!e.ca && note ? <><p className="mt-3 font-bold">{v.jobs}</p><p className="mt-1 max-w-2xl leading-relaxed first-letter:uppercase">{note[1]}</p><p className="mt-1 text-sm text-muted">{v.jobsB}</p></> : null}
            <p className="mt-4 flex flex-wrap gap-x-6"><Link className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/careers/${countryById(c).slug}`}>{fmt(t.prPay, { country })}</Link><Link className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/subjects/${p.s}`}>{d.subjects[p.s]}</Link></p>
          </section>
          {det?.scholarships.length || det?.life?.housing ? (
            <section>
              <h2 className={h2}>{fmt(v.uni, { name: u.shortName ?? u.name })}</h2>
              <ul className="mt-3 flex flex-wrap gap-x-6">
                {det.scholarships.length ? <li><Link className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/universities/${u.slug}#scholarships`}>{v.schol} ({det.scholarships.length})</Link></li> : null}
                {det.life?.housing ? <li><Link className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/universities/${u.slug}`}>{v.house}</Link></li> : null}
              </ul>
            </section>
          ) : null}
          <div className="[&>section]:mt-0"><Faq title={v.faq} items={faqs} inLanguage={htmlLang[lang]} /></div>
          {sim.length ? (
            <section>
              <h2 className={h2}>{t.prSim}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {sim.map((r) => <li key={r.u.slug}><Link href={`/${lang}/universities/${r.u.slug}/programmes/${r.p.id}`} className="block h-full rounded-2xl border-2 border-night/20 bg-white p-4 hover:border-night hover:bg-mango-soft"><span className="block font-bold leading-snug" lang="en"><bdi>{r.p.n}</bdi></span><span className="mt-1 block text-sm text-muted">{flag(r.country)} <bdi>{r.u.name}</bdi></span></Link></li>)}
              </ul>
            </section>
          ) : null}
          {same.length ? (
            <section>
              <h2 className={h2}>{t.prSame}</h2>
              <ul className="mt-3 divide-y divide-night/10">{same.map((y) => <li key={y.id}><Link href={`/${lang}/universities/${u.slug}/programmes/${y.id}`} className="flex min-h-11 items-center py-2 font-medium hover:underline" lang="en"><bdi>{y.n}</bdi></Link></li>)}</ul>
              <Link href={`/${lang}/universities/${u.slug}/programmes`} className="mt-2 inline-flex min-h-11 items-center font-bold text-palm underline">{fmt(t.upAll, { n: programmesOf(u.slug).length })}</Link>
            </section>
          ) : null}
          <div className="text-sm text-muted">
            <h2 className="font-display text-lg font-extrabold text-night">{v.srcs}</h2>
            {p.u ? <ul className="mt-1 break-all">{[p.u, ...(e.src ?? [])].map((z) => <li key={z}><a href={z} target="_blank" rel="noopener" className="inline-block py-1 text-palm underline">{decodeURI(z.replace(/%(?![0-9a-f]{2})/gi, "%25")).replace(/^https?:\/\/(www\.)?/, "")}</a></li>)}</ul> : null}
            <p className="mt-2">{p.d ? fmt(t.prSrc, { date: new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "UTC" }).format(new Date(p.d)) }) : null} {t.upCheck}</p>
          </div>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card grid gap-3 bg-mango-soft p-5">
            <h2 className="font-display text-xl font-extrabold">{t.prApply}</h2>
            <p className="text-sm leading-relaxed">{t.prApplyB}</p>
            <PrimaryLink href={`/${lang}/apply?uni=${u.slug}&programme=${encodeURIComponent(p.n)}`}>{t.prStart2}</PrimaryLink>
            {p.u ? <Out href={p.u}>{t.prOfficial}</Out> : null}
          </div>
        </aside>
      </Container>
    </>
  );
}
