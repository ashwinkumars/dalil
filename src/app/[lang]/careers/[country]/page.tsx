import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { htmlLang, locales } from "@/i18n/config";
import { fmt, money } from "@/i18n/format";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { regionName } from "@/lib/geo";
import { topOpen, topPay } from "@/lib/work";
import { countryBySlug, cOf, gulf } from "@/data/countries-gcc";
import { guides } from "@/data/country-guides";
import { careers } from "@/data/careers";
import { companies, FORBES_COMPANIES, regionWork, roleEmoji, roleSubject } from "@/data/work-gulf";
import { people } from "@/data/people-gulf";
import { universities } from "@/data/universities";
import { PageHeader } from "@/components/PageHeader";
import { PostLinks } from "@/components/PostLinks";
import { Container, PrimaryLink, SectionTitle } from "@/components/ui";
import { MediaWall } from "@/components/MediaWall";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((lang) => gulf.map((g) => ({ lang, country: g.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/careers/[country]">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) return {};
  const name = regionName(g.id, htmlLang[lang]);
  return pageMeta({ lang, path: `/careers/${g.slug}`, title: fmt(d.v5.j_cMetaTitle, { country: name }), description: fmt(d.v5.j_cMetaDesc, { country: name }), siteName: d.meta.siteName });
}

export default async function CareersCountryPage({ params }: PageProps<"/[lang]/careers/[country]">) {
  const { lang, d } = await ctx(params);
  const g = countryBySlug((await params).country);
  if (!g) notFound();
  const v = d.v5;
  const intl = htmlLang[lang];
  const name = regionName(g.id, intl);
  const p = (s: string) => `/${lang}${s}`;
  const gd = guides[g.id];
  const nat = g.id === "AE" ? careers.national : null;
  const jobs = topPay(g.id);
  const hot = topOpen(g.id).slice(0, 8);
  const max = Math.max(...jobs.map((j) => j.max), 1);
  const hotMax = Math.max(...hot.map((j) => j.open!), 1);
  const here = universities.filter((u) => cOf(u) === g.id);
  const regions = g.regions
    .map((r) => {
      const e = careers.emirates[r];
      const w = regionWork[r];
      return { r, n: here.filter((u) => u.emirate === r).length, text: e?.tagline ?? w?.text, sectors: e?.sectors ?? w?.sectors ?? [], source: e?.sources[0] ?? w?.source, link: e ? p(`/emirates/${r}#careers`) : null };
    })
    .filter((x) => x.text);
  const visas = nat ? nat.visas : (gd?.postStudy ?? []);
  const videos = nat ? nat.videos : (gd?.videos ?? []);
  const src = "text-xs font-bold text-electric underline";

  return (
    <>
      <PageHeader
        lang={lang}
        tone="sun"
        emoji="🚀"
        crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: d.v3.nav_careers, href: p("/careers") }, { name }]}
        title={fmt(v.j_cTitle, { country: name })}
        intro={v.j_cSub}
      >
        <nav className="relative -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" aria-label={v.j_pick}>
          {gulf.map((x) => (
            <Link key={x.id} href={p(`/careers/${x.slug}`)} aria-current={x.id === g.id ? "page" : undefined} className={`flex h-11 shrink-0 items-center rounded-full border-2 border-night px-4 text-sm font-bold ${x.id === g.id ? "bg-night text-white" : "bg-white text-night"}`}>
              {x.emoji}&nbsp;{regionName(x.id, intl)}
            </Link>
          ))}
        </nav>
      </PageHeader>

      {gd ? (
        <section className="border-b-2 border-night bg-gold py-6 sm:py-10">
          <Container>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {([["📈", d.v4.gdp, nat?.gdpGrowth ?? gd.economy.gdp], ["🛢️", d.v4.nonoil, nat?.nonOilShare ?? gd.economy.nonOil], ["👥", d.v4.population, nat?.population ?? gd.economy.population], ["🎯", gd.vision.name ?? d.v4.vision, gd.vision.goal]] as const)
                .filter((x) => x[2])
                .map(([e, a, b]) => (
                  <li key={a} className="card p-4">
                    <p className="text-xs font-bold text-night/70">{e} {a}</p>
                    <p className="mt-1 text-sm font-bold leading-snug sm:text-base" lang="en">{b}</p>
                  </li>
                ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {hot.length ? (
        <section className="py-8 sm:py-14">
          <Container>
            <SectionTitle title={`🔥 ${v.j_hot}`} sub={v.j_hotSub} />
            <ol className="card grid gap-3 p-4 sm:grid-cols-2 sm:gap-x-10 sm:p-6">
              {hot.map((j) => (
                <li key={j.role}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-bold">{roleEmoji[j.role]} {v.roles[j.role]}</span>
                    <span className="font-display font-extrabold tabular-nums">{j.open!.toLocaleString(intl)}</span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-night bg-white"><div className="h-full bg-sun" style={{ width: `${(j.open! / hotMax) * 100}%` }} /></div>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      ) : null}

      {jobs.length ? (
        <section className="border-y-2 border-night bg-sand-100 py-8 sm:py-14">
          <Container>
            <SectionTitle title={`💰 ${v.j_paysTitle}`} sub={v.j_paySub} />
            <ul className="card divide-y-2 divide-night/10">
              {jobs.map((j) => (
                <li key={j.role} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">{roleEmoji[j.role]} {v.roles[j.role]}</p>
                      <Link href={p(`/universities?country=${g.id}&subject=${roleSubject[j.role]}`)} className="inline-flex min-h-8 items-center text-xs font-bold text-electric underline">{fmt(v.j_study, { subject: d.subjects[roleSubject[j.role]] })}</Link>
                    </div>
                    <p className="shrink-0 text-end">
                      <span className="block font-display text-lg font-extrabold tabular-nums">{money(j.avg, g.currency, intl)}</span>
                      {j.entry ? <span className="block text-xs font-medium text-muted">{fmt(v.j_entry, { x: money(j.entry, g.currency, intl) })}</span> : null}
                    </p>
                  </div>
                  <div className="relative mt-2 h-3 rounded-full bg-sand-200" aria-hidden>
                    <div className="absolute inset-y-0 rounded-full bg-electric/50" style={{ insetInlineStart: `${(j.min / max) * 100}%`, width: `${((j.max - j.min) / max) * 100}%` }} />
                    <div className="absolute -inset-y-0.5 w-1.5 rounded-full bg-sun" style={{ insetInlineStart: `${(j.avg / max) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {fmt(v.j_range, { a: money(j.min, g.currency, intl), b: money(j.max, g.currency, intl) })} · {fmt(v.j_n, { n: j.n })} ·{" "}
                    <a href={j.url} target="_blank" rel="noopener nofollow" className="underline">Naukrigulf</a>
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <Container className="grid grid-cols-1 gap-8 py-8 sm:py-14 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">🏗️ {d.v4.sectors}</h2>
          <ul className="mt-4 grid gap-2" lang="en">
            {(nat ? nat.sectors : (gd?.sectors ?? []).map((s) => ({ name: s, why: "" }))).map((s) => (
              <li key={s.name} className="card p-3 sm:p-4">
                <p className="font-bold">{s.name}</p>
                {s.why ? <p className="mt-1 text-sm text-night/80">{s.why}</p> : null}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">🏢 {v.j_companies}</h2>
          <ul className="card mt-4 divide-y-2 divide-night/10" lang="en">
            {companies[g.id].map((c) => (
              <li key={c.name} className="flex items-center justify-between gap-3 p-3 sm:p-4">
                <span><span className="block font-bold">{c.name}</span><span className="text-sm text-muted">{c.field}</span></span>
                {c.rank ? <span className="shrink-0 rounded-full bg-gold px-2.5 py-1 text-xs font-bold ring-1 ring-night">Forbes #{c.rank}</span> : <a href={c.url} target="_blank" rel="noopener nofollow" className={`${src} inline-flex min-h-11 items-center`} lang={intl}>{d.common.website}</a>}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{companies[g.id].some((c) => c.rank) ? <a href={FORBES_COMPANIES} target="_blank" rel="noopener nofollow" className="underline">{v.j_companiesSub}</a> : v.j_companiesOwn}</p>
        </section>
      </Container>

      <section className="border-y-2 border-night bg-night py-8 text-white sm:py-14">
        <Container>
          <h2 className="font-display text-2xl font-extrabold sm:text-4xl">🌟 {v.j_people}</h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {people[g.id].map((x) => (
              <li key={x.name} className="card p-4 text-night sm:p-5" lang="en">
                <p className="font-display text-lg font-extrabold leading-tight">{x.name}</p>
                <p className="mt-1 text-sm font-bold text-sun-dark">{x.now}</p>
                <p className="mt-2 text-sm leading-relaxed text-night/80">{x.path}</p>
                <span className="flex flex-wrap gap-x-4" lang={intl}>
                  {x.uni ? <Link href={p(`/universities/${x.uni}`)} className={`${src} inline-flex min-h-11 items-center`}>{v.j_seeUni}</Link> : null}
                  <a href={x.source} target="_blank" rel="noopener nofollow" className={`${src} inline-flex min-h-11 items-center`}>{v.source}</a>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {regions.length ? (
        <section className="py-8 sm:py-14">
          <Container>
            <SectionTitle title={`🗺️ ${v.j_regions}`} />
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {regions.map((r) => (
                <li key={r.r} className="card flex flex-col p-4 sm:p-5">
                  <h3 className="font-display text-xl font-extrabold">{d.emirates[r.r]}</h3>
                  <p className="mt-2 text-sm leading-relaxed" lang="en">{r.text}</p>
                  <p className="mt-2 flex flex-wrap gap-1.5" lang="en">{r.sectors.slice(0, 5).map((s) => <span key={s} className="rounded-full bg-gold px-2.5 py-1 text-xs font-bold ring-1 ring-night">{s}</span>)}</p>
                  <span className="mt-auto flex flex-wrap gap-x-4 pt-2">
                    {r.n ? <Link href={p(`/universities?country=${g.id}&region=${r.r}`)} className={`${src} inline-flex min-h-11 items-center`}>{fmt(v.j_unis, { n: r.n })}</Link> : null}
                    {r.link ? <Link href={r.link} className={`${src} inline-flex min-h-11 items-center`}>{d.v3.em_careers}</Link> : null}
                    {r.source ? <a href={r.source} target="_blank" rel="noopener nofollow" className={`${src} inline-flex min-h-11 items-center`}>{v.source}</a> : null}
                  </span>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {visas.length ? (
        <section className="border-y-2 border-night bg-palm-soft py-8 sm:py-14">
          <Container>
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">🛂 {d.v4.post_study}</h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3" lang="en">
              {visas.map((x) => (
                <li key={x.name} className="card p-4 sm:p-5"><p className="font-display text-lg font-extrabold">{x.name}</p><p className="mt-2 text-sm leading-relaxed text-night/80">{x.conditions}</p></li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {videos.length ? (
        <section className="py-8 sm:py-14">
          <Container>
            <SectionTitle title={`🎬 ${d.v4.videos}`} />
            <MediaWall items={videos.map((x) => ({ platform: "youtube" as const, url: x.url, title: x.title, kind: "overview" as const }))} uniName={name} labels={{ play: d.v2.play, kinds: { campus_tour: d.v2.vk_campus_tour, student_testimonial: d.v2.vk_student_testimonial, alumni_story: d.v2.vk_alumni_story, overview: name } }} />
          </Container>
        </section>
      ) : null}

      <Container className="py-8 text-center">
        <PrimaryLink href={p(`/match?e=${g.id}`)}>{d.v3.careers_cta} <ArrowRight className="flip-rtl size-4" aria-hidden /></PrimaryLink>
        <p className="mt-6 text-start text-xs text-muted">{fmt(v.j_note, { site: "Naukrigulf" })} {d.v3.contentEnglish}</p>
      </Container>
      <Container className="pb-12"><PostLinks lang={lang} d={d} country={g.id} topics={["work", "after"]} n={9} /></Container>
    </>
  );
}
