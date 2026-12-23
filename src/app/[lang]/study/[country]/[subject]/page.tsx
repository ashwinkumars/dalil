import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { htmlLang, intlLocale, locales } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt, money } from "@/i18n/format";
import type { SubjectId } from "@/data/types";
import { gulf, countryBySlug } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { rankings } from "@/data/rankings";
import { details } from "@/data/details";
import { SUBJECTS, studyList, studyCombos, cheapest, bestRank } from "@/lib/study";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, UniCard } from "@/components/ui";
import { siteUrl } from "@/lib/site";

export function generateStaticParams() {
  const combos = studyCombos();
  return locales.flatMap((lang) => combos.map((c) => ({ lang, country: c.country.slug, subject: c.subject })));
}
export const dynamicParams = false;

async function load(params: PageProps<"/[lang]/study/[country]/[subject]">["params"]) {
  const c = await ctx(params);
  const { country, subject } = await params;
  const g = countryBySlug(country);
  if (!g || !SUBJECTS.includes(subject as SubjectId)) return null;
  const sid = subject as SubjectId;
  const list = studyList(g.id, sid);
  if (list.length < 2) return null;
  return { ...c, g, sid, list, cName: countryName(g.id, htmlLang[c.lang]), sName: c.d.subjects[sid] };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/study/[country]/[subject]">): Promise<Metadata> {
  const x = await load(params);
  if (!x) return {};
  const v = x.d.v4;
  const vars = { subject: x.sName, country: x.cName, n: x.list.length };
  return pageMeta({ lang: x.lang, path: `/study/${x.g.slug}/${x.sid}`, title: fmt(v.study_meta_title, vars), description: fmt(v.study_meta_desc, vars), siteName: x.d.meta.siteName });
}

export default async function StudyPage({ params }: PageProps<"/[lang]/study/[country]/[subject]">) {
  const x = await load(params);
  if (!x) notFound();
  const { lang, d, g, sid, list, cName, sName } = x;
  const v = d.v4;
  const p = (s: string) => `/${lang}${s}`;
  const intl = intlLocale[lang];
  const cheap = cheapest(list);
  const withSch = list.filter((u) => details[u.slug]?.scholarships.length);
  const ranked = list.filter((u) => rankings[u.slug]);
  const top = ranked.length ? [...ranked].sort((a, b) => bestRank(a.slug) - bestRank(b.slug))[0] : null;
  const topRank = top ? rankings[top.slug]! : null;
  const vars = { subject: sName, country: cName };
  const faqs: [string, string][] = [
    [fmt(v.faq_count_q, vars), fmt(v.faq_count_a, { ...vars, n: list.length, list: list.slice(0, 4).map((u) => u.name).join(", ") })],
    ...(cheap ? [[fmt(v.faq_cheap_q, vars), fmt(v.faq_cheap_a, { ...vars, name: cheap.u.name, fee: money(cheap.fee, cheap.currency, intl) })] as [string, string]] : []),
    ...(top && topRank
      ? [[fmt(v.faq_top_q, vars), fmt(v.faq_top_a, { ...vars, name: top.name, rank: [topRank.qsWorld && `QS World #${topRank.qsWorld.rank}`, topRank.theWorld && `THE #${topRank.theWorld.rank}`, !topRank.qsWorld && topRank.qsArab && `QS Arab #${topRank.qsArab.rank}`].filter(Boolean).join(", ") })] as [string, string]]
      : []),
    ...(withSch.length ? [[fmt(v.faq_sch_q, vars), fmt(v.faq_sch_a, { ...vars, n: withSch.length, list: withSch.slice(0, 3).map((u) => u.name).join(", ") })] as [string, string]] : []),
  ];
  const otherCountries = gulf.filter((o) => o.id !== g.id && studyList(o.id, sid).length >= 2);
  const otherSubjects = SUBJECTS.filter((s) => s !== sid && studyList(g.id, s).length >= 2);
  const url = `${siteUrl}/${lang}/study/${g.slug}/${sid}`;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: htmlLang[lang], mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: fmt(v.study_h1, vars),
          url,
          numberOfItems: list.length,
          itemListElement: list.map((u, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/${lang}/universities/${u.slug}`, name: u.name })),
        }}
      />
      <PageHeader
        lang={lang}
        tone="gold"
        emoji={g.emoji}
        crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: cName, href: p(`/countries/${g.slug}`) }, { name: sName }]}
        title={fmt(v.study_h1, vars)}
        intro={fmt(v.study_meta_desc, { ...vars, n: list.length })}
      >
        <ul className="relative mt-6 flex flex-wrap gap-2">
          <li className="sticker bg-white">🎓 {list.length} {v.stat_unis}</li>
          {cheap ? <li className="sticker tilt-l bg-white">💰 {v.stat_from} {money(cheap.fee, cheap.currency, intl)}</li> : null}
          {withSch.length ? <li className="sticker bg-white">🏅 {withSch.length} {v.stat_sch}</li> : null}
          {ranked.length ? <li className="sticker tilt-r bg-white">🏆 {ranked.length} {v.stat_ranked}</li> : null}
        </ul>
      </PageHeader>

      <Container className="py-8 sm:py-12">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => (
            <li key={u.slug}>
              <UniCard u={u} lang={lang} d={d} />
            </li>
          ))}
        </ul>

        <section className="mt-12" aria-labelledby="faq">
          <h2 id="faq" className="font-display text-3xl font-extrabold">{d.uni.faq}</h2>
          <div className="card mt-4 divide-y-2 divide-night/10">
            {faqs.map(([q, a], i) => (
              <details key={q} className="group p-5" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}
                  <span className="text-xl text-sun transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-2 leading-relaxed text-night/80">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <nav className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2" aria-label={v.other_subjects}>
          {otherCountries.length ? (
            <div>
              <h2 className="font-display text-xl font-extrabold">{fmt(v.other_countries, vars)}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {otherCountries.map((o) => (
                  <li key={o.id}>
                    <Link href={p(`/study/${o.slug}/${sid}`)} className="btn-pop inline-flex h-10 items-center gap-1 rounded-full bg-white px-4 text-sm font-bold">
                      {o.emoji} {countryName(o.id, htmlLang[lang])}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {otherSubjects.length ? (
            <div>
              <h2 className="font-display text-xl font-extrabold">{fmt(v.other_subjects, vars)}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {otherSubjects.map((s) => (
                  <li key={s}>
                    <Link href={p(`/study/${g.slug}/${s}`)} className="inline-flex h-10 items-center rounded-full bg-sand-100 px-4 text-sm font-semibold ring-1 ring-night/15 hover:bg-gold">
                      {d.subjects[s]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </nav>
      </Container>
    </>
  );
}
