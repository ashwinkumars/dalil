import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { htmlLang, intlLocale, locales, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt, money } from "@/i18n/format";
import type { Level, University } from "@/data/types";
import { countryName, flag } from "@/data/countries";
import { cOf, countryById, curOf, toAED } from "@/data/countries-gcc";
import { rankings, rankNum } from "@/data/rankings";
import { details } from "@/data/details";
import { uniLife } from "@/data/uni-life";
import { big4, gulfStay } from "@/data/big4";
import { kindOf } from "@/lib/kind";
import { big4Col, big4Labels, gulfCol } from "@/lib/big4";
import { countryPairsFor, pairBySlug, pairs, pairsFor, type Side } from "@/lib/versus";
import { Big4Table } from "@/components/Big4Table";
import { Faq } from "@/components/Faq";
import { PageHeader } from "@/components/PageHeader";
import { AccreditationBadges, Container, GenderBadge, GhostLink, JsonLd, PrimaryLink, badgeText } from "@/components/ui";
import { UniLogo } from "@/components/UniLogo";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => pairs().map((p) => ({ lang, pair: p.slug })));

const LV: Level[] = ["foundation", "diploma", "bachelor", "master", "mba", "phd"];
const nameOf = (s: Side, lang: Locale) => (s.kind === "uni" ? s.u.name : countryName(s.id, htmlLang[lang]));
const shortOf = (s: Side, lang: Locale) => (s.kind === "uni" ? (s.u.shortName ?? s.u.name) : countryName(s.id, htmlLang[lang]));

export async function generateMetadata({ params }: PageProps<"/[lang]/compare/[pair]">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const p = pairBySlug((await params).pair);
  if (!p) return {};
  const v = { a: shortOf(p.a, lang), b: shortOf(p.b, lang) };
  const uni = p.a.kind === "uni";
  return pageMeta({
    lang,
    path: `/compare/${p.slug}`,
    // Two long names leave no room for the question in a search result
    title: v.a.length + v.b.length > 40 ? `${v.a} vs ${v.b}` : fmt(uni ? d.r2.vsT : d.r2.vsCT, v),
    description: fmt(uni ? d.r2.vsMeta : d.r2.vsCMeta, { a: nameOf(p.a, lang), b: nameOf(p.b, lang) }),
    siteName: d.meta.siteName,
  });
}

/** Plain sentences built only from facts on the page. */
function verdict(a: University, b: University, d: Dict, lang: Locale): string[] {
  const t = d.r2;
  const n = (u: University) => u.shortName ?? u.name;
  const m = (u: University) => money(u.fees!.bachelor![0], curOf(u), intlLocale[lang]);
  const out: string[] = [];
  const [fa, fb] = [a, b].map((u) => (u.fees?.bachelor ? toAED(u, u.fees.bachelor[0]) : null));
  if (fa && fb && fa !== fb) {
    const [lo, hi] = fa < fb ? [a, b] : [b, a];
    out.push(fmt(t.vsFeeA, { a: n(lo), b: n(hi), x: m(lo), y: m(hi) }));
  } else if (fa || fb) out.push(fmt(t.vsFeeN, { a: n(fa ? a : b), x: m(fa ? a : b) }));
  for (const [k, r] of [["qsWorld", `QS ${d.v2.rankWorld}`], ["theWorld", `THE ${d.v2.rankWorld}`], ["qsArab", `QS ${d.v2.rankArab}`]] as const) {
    const ra = rankings[a.slug]?.[k]?.rank;
    const rb = rankings[b.slug]?.[k]?.rank;
    if (ra && rb && rankNum(ra) !== rankNum(rb)) {
      const aFirst = rankNum(ra) < rankNum(rb);
      out.push(fmt(t.vsRankA, { a: n(aFirst ? a : b), b: n(aFirst ? b : a), r, x: aFirst ? ra : rb, y: aFirst ? rb : ra }));
      break;
    }
    if (ra && !rb) { out.push(fmt(t.vsRankN, { a: n(a), b: n(b), r, x: ra })); break; }
    if (rb && !ra) { out.push(fmt(t.vsRankN, { a: n(b), b: n(a), r, x: rb })); break; }
  }
  const h = (u: University) => !!u.housing?.onCampus;
  if (h(a) !== h(b)) out.push(fmt(t.vsHouse, { a: n(h(a) ? a : b), b: n(h(a) ? b : a) }));
  const [sa, sb] = [a, b].map((u) => details[u.slug]?.scholarships.length ?? 0);
  if (sa || sb) out.push(fmt(t.vsSchol, { a: n(a), b: n(b), x: sa, y: sb }));
  return out.length ? out : [t.vsNone];
}

export default async function PairPage({ params }: PageProps<"/[lang]/compare/[pair]">) {
  const { lang, d } = await ctx(params);
  const p = pairBySlug((await params).pair);
  if (!p) notFound();
  const t = d.r2;
  const intl = intlLocale[lang];
  const l = (s: string) => `/${lang}${s}`;
  const A = nameOf(p.a, lang);
  const B = nameOf(p.b, lang);
  const title = fmt(p.a.kind === "uni" ? t.vsT : t.vsCT, { a: A, b: B });
  const crumbs = [{ name: d.common.breadcrumbHome, href: l("") }, { name: d.common.compare, href: l("/compare") }, { name: `${shortOf(p.a, lang)} / ${shortOf(p.b, lang)}` }];

  if (p.a.kind === "uni" && p.b.kind === "uni") {
    const us = [p.a.u, p.b.u];
    const points = verdict(us[0], us[1], d, lang);
    const month = (m: number) => new Intl.DateTimeFormat(intl, { month: "short" }).format(new Date(2027, m - 1, 1));
    const fee = (u: University, k: Level) => {
      const f = u.fees?.[k];
      return !u.levels.includes(k) ? "—" : f ? `${money(f[0], curOf(u), intl)}${f[1] !== f[0] ? ` – ${money(f[1], curOf(u), intl)}` : ""}` : t.pubNot;
    };
    const rows: [string, (u: University) => React.ReactNode][] = [
      [d.compare.location, (u) => `${flag(cOf(u))} ${u.city}, ${countryName(cOf(u), htmlLang[lang])}`],
      [d.v2.kindFilter, (u) => d.v2[`kind_${kindOf(u)}`]],
      [d.compare.accreditation, (u) => <AccreditationBadges u={u} d={d} />],
      ...LV.filter((k) => us.some((u) => u.fees?.[k])).map((k) => [`${d.uni.tuitionYear}: ${d.levels[k]}`, (u: University) => fee(u, k)] as [string, (u: University) => React.ReactNode]),
      [`QS ${d.v2.rankWorld}`, (u) => (rankings[u.slug]?.qsWorld ? `#${rankings[u.slug]!.qsWorld!.rank}` : "—")],
      [`THE ${d.v2.rankWorld}`, (u) => (rankings[u.slug]?.theWorld ? `#${rankings[u.slug]!.theWorld!.rank}` : "—")],
      [`QS ${d.v2.rankArab}`, (u) => (rankings[u.slug]?.qsArab ? `#${rankings[u.slug]!.qsArab!.rank}` : "—")],
      [d.v5.c_levels, (u) => u.levels.map((k) => d.levels[k]).join(", ")],
      [d.v5.c_subjects, (u) => u.subjects.map((k) => d.subjects[k]).join(", ")],
      ["IELTS", (u) => (u.req?.ielts ? u.req.ielts.toFixed(1) : t.pubNot)],
      [d.uni.intakes, (u) => (u.startMonths?.length ? u.startMonths.map(month).join(", ") : t.pubNot)],
      [d.v4.gender, (u) => (u.gender ? <GenderBadge g={u.gender} d={d} /> : t.pubNot)],
      [t.vhHouse, (u) => (uniLife[u.slug]?.h ? <span lang="en">{uniLife[u.slug].h![0]}</span> : u.housing?.onCampus ? d.common.yes : t.pubNot)],
      [t.vhVisa, (u) => (uniLife[u.slug]?.v ? <span lang="en">{uniLife[u.slug].v![0]}</span> : t.pubNot)],
      [d.uni.scholarships, (u) => (details[u.slug]?.scholarships.length ? fmt(d.v5.c_nschol, { n: details[u.slug]!.scholarships.length }) : t.pubNot)],
    ];
    const more = [...pairsFor(us[0].slug).map((x) => ({ slug: x.slug, n: [us[0], x.other] })), ...pairsFor(us[1].slug).map((x) => ({ slug: x.slug, n: [us[1], x.other] }))].filter((x) => x.slug !== p.slug).slice(0, 12);
    return (
      <>
        <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: title, itemListElement: us.map((u, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "CollegeOrUniversity", name: u.name, url: `${siteUrl}/${lang}/universities/${u.slug}`, sameAs: u.website } })) }} />
        <PageHeader lang={lang} tone="gold" crumbs={crumbs} title={title} />
        <Container className="max-w-5xl py-6 sm:py-10">
          <section className="card p-5 sm:p-6">
            <h2 className="font-display text-2xl font-extrabold">{t.vsShort}</h2>
            <ul className="mt-3 grid gap-2">{points.map((x) => <li key={x} className="flex gap-2"><span aria-hidden>👉</span> {x}</li>)}</ul>
            <p className="mt-3 text-muted">{t.vsYou}</p>
          </section>
          <div className="card mt-6 overflow-hidden">
            <table className="w-full table-fixed text-sm sm:text-base">
              <thead className="bg-gold">
                <tr>
                  {us.map((u) => (
                    <th key={u.slug} scope="col" className="w-1/2 p-3 text-start align-top">
                      <UniLogo name={u.name} logo={u.card?.logo} website={u.website} initials={badgeText(u)} size="sm" />
                      <Link href={l(`/universities/${u.slug}`)} className="mt-2 block font-display text-base font-extrabold leading-tight underline sm:text-xl">{u.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="align-top">
                {rows.flatMap(([label, fn]) => [
                  <tr key={`${label}h`}><th colSpan={2} scope="rowgroup" className="border-t-2 border-night/10 px-3 pt-3 text-start text-xs font-bold text-muted">{label}</th></tr>,
                  <tr key={label}>{us.map((u) => <td key={u.slug} className="break-words px-3 pb-3 pt-1 font-medium">{fn(u)}</td>)}</tr>,
                ])}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <PrimaryLink href={l(`/compare?u=${us.map((u) => u.slug).join(",")}`)}>{t.vsLive}</PrimaryLink>
            <GhostLink href={l("/match")}>{d.nav.match}</GhostLink>
          </div>
          <Faq title={d.uni.faq} inLanguage={htmlLang[lang]} items={[[title, `${points.join(" ")} ${t.vsYou}`], ...us.map((u) => [fmt(d.uni.faqLevels, { name: u.name }), fmt(d.uni.faqLevelsAns, { name: u.name, levels: u.levels.map((k) => d.levels[k]).join(", "), subjects: u.subjects.map((k) => d.subjects[k]).join(", ") })] as [string, string])]} />
          <More title={t.vsMore} items={more.map((x) => [l(`/compare/${x.slug}`), `${x.n[0].shortName ?? x.n[0].name} vs ${x.n[1].shortName ?? x.n[1].name}`])} />
        </Container>
      </>
    );
  }

  const gId = p.a.kind === "gulf" ? p.a.id : "AE";
  const colA = gulfCol(gId, lang, d);
  const colB = p.b.kind === "gulf" ? gulfCol(p.b.id, lang, d) : big4Col(big4.find((x) => x.id === (p.b as { id: string }).id)!, lang);
  const txt = (c: typeof colA) => (c.rows[0].v ? c.rows[0].v.filter((x): x is number => x !== undefined).map((x) => money(x, c.cur, intl)).join(" – ") : t.pubNot);
  const pts = [
    fmt(t.vsCost, { a: A, b: B, x: txt(colA), y: txt(colB) }),
    fmt(t.vsStay, { a: A, x: gulfStay[gId].stay }),
    fmt(t.vsStay, { a: B, x: colB.rows[4].text ?? t.pubNot }),
  ];
  return (
    <>
      <PageHeader lang={lang} tone="gold" crumbs={crumbs} title={title} intro={t.b4D} />
      <Container className="max-w-5xl py-6 sm:py-10">
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-2xl font-extrabold">{t.vsShort}</h2>
          <ul className="mt-3 grid gap-2">{pts.map((x) => <li key={x} className="flex gap-2"><span aria-hidden>👉</span> {x}</li>)}</ul>
        </section>
        <div className="mt-6"><Big4Table labels={big4Labels(d)} cols={[colA, colB]} intl={intl} approx="≈" source={t.srcOpen} /></div>
        <p className="mt-3 text-sm text-muted">{t.b4Note}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {[p.a, p.b].flatMap((s) => (s.kind === "gulf" ? [<PrimaryLink key={s.id} href={l(`/countries/${countryById(s.id).slug}`)}>{fmt(d.v4.why, { country: nameOf(s, lang) })}</PrimaryLink>] : []))}
        </div>
        <Faq title={d.uni.faq} inLanguage={htmlLang[lang]} items={[[title, pts.join(" ")]]} />
        <More title={t.vsMore} items={countryPairsFor(gId).filter((x) => x.slug !== p.slug).map((x) => [l(`/compare/${x.slug}`), `${nameOf(x.a, lang)} / ${nameOf(x.b, lang)}`])} />
      </Container>
    </>
  );
}

function More({ title, items }: { title: string; items: [string, string][] }) {
  return items.length ? (
    <nav className="mt-10" aria-label={title}>
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{items.map(([h, n]) => <li key={h}><Link href={h} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 py-1 text-sm font-bold">{n}</Link></li>)}</ul>
    </nav>
  ) : null;
}
