import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt, money } from "@/i18n/format";
import { htmlLang, intlLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { uniBySlug } from "@/data/universities";
import { cOf, countryById, curOf } from "@/data/countries-gcc";
import { countryName, flag } from "@/data/countries";
import { isRich, programmeOf, programmesOf, similar } from "@/data/programmes";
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
  if (!x) notFound();
  const { u, p } = x;
  const t = d.v6;
  const intl = intlLocale[lang];
  const c = cOf(u);
  const country = countryName(c, htmlLang[lang]);
  const gl = groupLabels(t);
  const len = lengthOf(p, t);
  const uf = p.l === "certificate" ? undefined : (u.fees?.[p.l] ?? (p.l === "mba" ? u.fees?.master : undefined));
  const range = uf ? (uf[0] === uf[1] ? money(uf[0], curOf(u), intl) : `${money(uf[0], curOf(u), intl)} – ${money(uf[1], curOf(u), intl)}`) : "";
  const list = new Intl.ListFormat(intl, { type: "conjunction" });
  const modeL: Record<string, string> = { "full-time": d.modes["full-time"], evening: d.modes.evening, weekend: d.modes.weekend, online: d.modes["online-hybrid"], blended: d.modes["online-hybrid"], "part-time": d.v7.partTime };
  const month = (m: number) => new Intl.DateTimeFormat(intl, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m - 1, 1)));
  const starts = p.st?.length ? list.format(p.st) : u.startMonths?.length ? list.format(u.startMonths.map(month)) : "";
  const facts: [string, React.ReactNode][] = (
    [
      [t.prLevel, p.l === "certificate" ? gl[p.g] : d.levels[p.l]],
      [t.prCollege, p.c ? <span key="c" lang="en" dir="auto">{p.c}</span> : ""],
      [t.prLen, len],
      [t.prCredits, p.cr ? String(p.cr) : ""],
      [t.prMode, p.m?.length ? list.format([...new Set(p.m.map((m) => modeL[m]))]) : ""],
      [t.prLang, p.la ?? ""],
      p.fee ? [t.prFee, p.fee.per === "year" ? fmt(t.prFeeA, { fee: money(p.fee.a, p.fee.cur, intl) }) : `${money(p.fee.a, p.fee.cur, intl)} (${p.fee.per === "credit" ? d.v7.perCredit : d.v7.whole})`] : [t.prFeeU, range ? fmt(t.prFeeA, { fee: range }) : ""],
      [t.prStart, starts],
      [t.prPlace, `${flag(c)} ${u.city}, ${country}`],
    ] as [string, React.ReactNode][]
  ).filter(([, v]) => v);
  const req = [u.req?.grade && p.g === "ug" ? fmt(t.prGrade, { n: u.req.grade }) : "", u.req?.ielts ? fmt(t.prIelts, { n: u.req.ielts.toFixed(1) }) : ""].filter(Boolean);
  const sim = similar({ p, u });
  const same = programmesOf(u.slug).filter((y) => y.id !== p.id && (p.c ? y.c === p.c : y.s === p.s)).slice(0, 10);
  const url = `${siteUrl}/${lang}/universities/${u.slug}/programmes/${p.id}`;
  const h2 = "font-display text-2xl font-extrabold sm:text-3xl";
  const ul = "mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2";
  const items = (l: string[]) => <ul className={ul} lang="en">{l.map((y) => <li key={y} className="flex gap-2.5"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sun" /><bdi>{y}</bdi></li>)}</ul>;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: p.n,
          description: fmt(t.prSum, { prog: p.n, name: u.name, city: u.city, country }),
          url,
          sameAs: p.u,
          inLanguage: p.la === "Arabic" ? "ar" : undefined,
          educationalLevel: p.l === "certificate" ? "Professional" : d.levels[p.l],
          educationalCredentialAwarded: p.n,
          numberOfCredits: p.cr,
          syllabusSections: p.co?.slice(0, 12).map((n) => ({ "@type": "Syllabus", name: n })),
          provider: { "@type": "CollegeOrUniversity", name: u.name, sameAs: u.website, department: p.c ? { "@type": "Organization", name: p.c } : undefined },
          offers: p.fee ? { "@type": "Offer", category: "Tuition", price: p.fee.a, priceCurrency: p.fee.cur } : { "@type": "Offer", category: "Paid" },
          hasCourseInstance: { "@type": "CourseInstance", courseMode: p.m?.includes("online") ? "Online" : "Onsite", location: { "@type": "Place", name: `${u.name}, ${u.city}`, address: { "@type": "PostalAddress", addressLocality: u.city, addressCountry: c } }, courseWorkload: p.y ? `P${p.y}Y` : p.mo ? `P${p.mo}M` : undefined },
        }}
      />
      <PageHeader lang={lang} tone="gold" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: u.name, href: `/${lang}/universities/${u.slug}` }, { name: t.navProg, href: `/${lang}/universities/${u.slug}/programmes` }, { name: p.n }]} title={p.n} intro={undefined}>
        <Link href={`/${lang}/universities/${u.slug}`} className="relative mt-4 inline-flex items-center gap-3 text-lg font-bold hover:underline">
          <UniLogo name={u.name} logo={u.card?.logo} website={u.website} initials={badgeText(u)} size="sm" />
          {u.name}
        </Link>
      </PageHeader>
      <Container className="grid gap-10 py-7 sm:py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 content-start gap-10">
          <section>
            <h2 className={h2}>{t.prFacts}</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              {facts.map(([k, v]) => <div key={k} className="border-b border-night/15 py-3"><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 font-bold leading-snug">{v}</dd></div>)}
            </dl>
            <p className="mt-4 leading-relaxed">{fmt(t.prSum, { prog: p.n, name: u.name, city: u.city, country })}{p.c ? ` ${fmt(t.prSumC, { college: p.c })}` : ""}</p>
            {isRich(p) ? null : <p className="mt-3 rounded-2xl bg-warn-soft p-4 text-warn">{t.prThin}</p>}
          </section>
          {p.mj?.length ? <section><h2 className={h2}>{t.prMajors}</h2>{items(p.mj)}</section> : null}
          {p.co?.length ? <section><h2 className={h2}>{t.prStudy}</h2>{items(p.co)}</section> : null}
          {p.en?.length ? <section><h2 className={h2}>{t.prEntry}</h2>{items(p.en)}</section> : req.length ? <section><h2 className={h2}>{fmt(t.prEntryU, { name: u.shortName ?? u.name })}</h2><ul className={ul}>{req.map((r) => <li key={r}>{r}</li>)}</ul></section> : null}
          <section>
            <h2 className={h2}>{t.prCareer}</h2>
            {p.ca?.length ? <><p className="mt-2 text-muted">{t.prCareerB}</p>{items(p.ca)}</> : null}
            <p className="mt-4 flex flex-wrap gap-x-6"><Link className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/careers/${countryById(c).slug}`}>{fmt(t.prPay, { country })}</Link><Link className="inline-flex min-h-11 items-center font-bold text-palm underline" href={`/${lang}/subjects/${p.s}`}>{d.subjects[p.s]}</Link></p>
          </section>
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
          <p className="text-sm text-muted">{p.d ? fmt(t.prSrc, { date: new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "UTC" }).format(new Date(p.d)) }) : null} {t.upCheck}</p>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card grid gap-3 bg-mango-soft p-5">
            <h2 className="font-display text-xl font-extrabold">{t.prApply}</h2>
            <p className="text-sm leading-relaxed">{t.prApplyB}</p>
            <PrimaryLink href={`/${lang}/apply?uni=${u.slug}&programme=${encodeURIComponent(p.n)}`}>{t.prStart2}</PrimaryLink>
            {p.u ? <a href={p.u} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 font-bold text-palm underline">{t.prOfficial}<ExternalLink className="size-4" aria-hidden /></a> : null}
          </div>
        </aside>
      </Container>
    </>
  );
}
