import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, htmlLang, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import type { SubjectId } from "@/data/types";
import { filterLabels } from "@/lib/filter-labels";
import { SUBJECTS, bestRank, studyList } from "@/lib/study";
import { payRows } from "@/lib/work";
import { roleEmoji } from "@/data/work-gulf";
import { payX } from "@/data/pay-extra";
import { subjectGuides } from "@/data/subject-guides";
import { rankings } from "@/data/rankings";
import { universities } from "@/data/universities";
import { cOf, curOf, gulf, toAED } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, SectionTitle, badgeText } from "@/components/ui";
import { SubjectUnis, type SubjRow } from "@/components/SubjectUnis";
import { PostLinks } from "@/components/PostLinks";

export const generateStaticParams = () => SUBJECTS.map((subject) => ({ subject }));
export const dynamicParams = false;
type P = PageProps<"/[lang]/subjects/[subject]">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, subject } = await params;
  if (!hasLocale(lang) || !SUBJECTS.includes(subject as SubjectId)) return {};
  const d = await getDictionary(lang);
  const s = d.subjects[subject as SubjectId];
  const n = universities.filter((u) => u.subjects.includes(subject as SubjectId)).length;
  return pageMeta({ lang, path: `/subjects/${subject}`, title: fmt(d.n1.sbT, { subject: s }), description: fmt(d.n1.sbD, { subject: s, n }), siteName: d.meta.siteName });
}

export default async function SubjectPage({ params }: P) {
  const { lang, subject } = await params;
  if (!hasLocale(lang) || !SUBJECTS.includes(subject as SubjectId)) notFound();
  const d = await getDictionary(lang);
  const t = d.n1;
  const sid = subject as SubjectId;
  const g = subjectGuides[sid];
  const name = d.subjects[sid];
  const il = intlLocale[lang];
  const list = universities.filter((u) => u.subjects.includes(sid)).sort((a, b) => bestRank(a.slug) - bestRank(b.slug) || a.name.localeCompare(b.name));
  const rows: SubjRow[] = list.map((u) => {
    const r = rankings[u.slug];
    const own = (u.programs ?? []).filter((p) => p.subject === sid);
    const f = u.fees?.bachelor?.[0];
    return {
      slug: u.slug, name: u.name, logo: u.card?.logo, website: u.website, initials: badgeText(u), city: u.city, country: cOf(u), region: u.emirate, levels: u.levels,
      fee: f ? money(f, curOf(u), il) : undefined, feeN: f ? toAED(u, f) : undefined, rankN: bestRank(u.slug),
      rank: r?.qsWorld ? `QS World #${r.qsWorld.rank.replace("=", "")}` : r?.theWorld ? `THE World #${r.theWorld.rank.replace("=", "")}` : r?.qsArab ? `QS Arab #${r.qsArab.rank.replace("=", "")}` : undefined,
      progs: [...new Set(own.map((p) => p.name))].slice(0, 6),
    };
  });
  const pays = payRows().filter((p) => (g.roles as string[]).includes(p.role));
  const extra = g.extra.map((k) => payX(k)!).filter(Boolean);
  const L = ({ h, l, bg }: { h: string; l: string[]; bg: string }) => <div className={`card p-5 ${bg}`}><h3 className="font-display text-xl font-extrabold">{h}</h3><ul className="mt-3 grid gap-2 leading-relaxed" lang="en">{l.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-current" />{x}</li>)}</ul></div>;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: fmt(t.sbUnis, { subject: name }), numberOfItems: list.length, itemListElement: list.slice(0, 50).map((u, i) => ({ "@type": "ListItem", position: i + 1, name: u.name, url: `${siteUrl}/${lang}/universities/${u.slug}` })) }} />
      <PageHeader lang={lang} tone="palm" emoji={g.emoji} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navSubj, href: `/${lang}/subjects` }, { name }]} title={name}>
        <p className="mt-3 max-w-2xl text-lg font-medium leading-relaxed text-white/95" lang="en">{g.lead}</p>
        <a href="#unis" className="btn-pop mt-5 inline-flex min-h-12 items-center rounded-2xl bg-gold px-5 font-bold text-night">{fmt(t.sbHow, { n: list.length })}</a>
      </PageHeader>
      <Container className="grid grid-cols-1 gap-12 py-8 sm:py-12">
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <L h={t.sbWhat} l={g.what} bg="bg-white" />
          <div className="card bg-gold p-5"><h2 className="font-display text-xl font-extrabold">{t.sbScope}</h2><p className="mt-3 text-lg leading-relaxed" lang="en">{g.scope}</p></div>
        </section>
        <section>
          <SectionTitle title={t.sbFit} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2"><L h={`💚 ${t.sbYes}`} l={g.yes} bg="bg-ok-soft" /><L h={`🤔 ${t.sbNo}`} l={g.no} bg="bg-sun-soft" /></div>
        </section>
        <section>
          <SectionTitle title={t.sbPaths} />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" lang="en">{g.paths.map((p) => <li key={p.t} className="card p-4"><h3 className="font-bold">{p.t}</h3><p className="mt-1 text-sm leading-relaxed">{p.d}</p></li>)}</ul>
        </section>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="card p-5"><h2 className="font-display text-xl font-extrabold">{t.sbEntry}</h2><p className="mt-2 leading-relaxed" lang="en">{g.entry}</p></div>
          {g.licence ? <div className="card bg-warn-soft p-5"><h2 className="font-display text-xl font-extrabold">{t.sbLic}</h2><p className="mt-2 leading-relaxed" lang="en">{g.licence}</p></div> : null}
        </section>
        <section>
          <SectionTitle title={t.sbCareers} />
          <ul className="flex flex-wrap gap-2" lang="en">{g.careers.map((c) => <li key={c} className="sticker bg-white">{c}</li>)}</ul>
          {pays.length + extra.length ? (
            <div className="mt-6">
              <h3 className="mb-3 font-display text-xl font-extrabold">{t.sbPay}</h3>
              <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label={t.sbPay}>
                <table className="w-full min-w-[34rem] text-sm">
                  <tbody>
                    {pays.map((p) => (
                      <tr key={p.role} className="border-b border-night/10 align-top last:border-0">
                        <th scope="row" className="p-3 text-start font-bold"><span aria-hidden>{roleEmoji[p.role]}</span> {d.v5.roles[p.role]}</th>
                        {gulf.map((c) => { const x = p.by[c.id]; return <td key={c.id} className="p-3"><span className="block text-xs text-muted">{c.emoji} {countryName(c.id, htmlLang[lang])}</span>{x ? <a href={x.url} target="_blank" rel="noopener nofollow" className="font-bold underline decoration-dotted">{money(x.avg, c.currency, il)}</a> : "–"}</td>; })}
                      </tr>
                    ))}
                    {extra.map((p) => (
                      <tr key={p.key} className="border-b border-night/10 align-top last:border-0">
                        <th scope="row" className="p-3 text-start font-bold" lang="en">{p.label}</th>
                        <td className="p-3" colSpan={2}><span className="block text-xs text-muted">🇦🇪 {countryName("AE", htmlLang[lang])}</span><a href={p.url} target="_blank" rel="noopener nofollow" className="font-bold underline decoration-dotted">{money(p.avg, "AED", il)}</a></td>
                        <td className="p-3" colSpan={4}>{p.entry ? <><span className="block text-xs text-muted">{t.sbEntryPay}</span><b>{money(p.entry, "AED", il)}</b></> : null}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm text-muted">{t.sbPayN} <Link href={`/${lang}/careers`} className="font-bold underline">{d.v3.nav_careers}</Link></p>
            </div>
          ) : null}
        </section>
        <section id="unis" className="scroll-mt-24">
          <SectionTitle title={fmt(t.sbUnis, { subject: name })} />
          <SubjectUnis lang={lang} intl={htmlLang[lang]} rows={rows} d={t} regions={d.emirates} levels={d.levels} fl={filterLabels(d)} labels={{ country: d.v5.country, region: d.filters.emirate, more: d.v4.show_more, sortFee: d.v5.u_sortFee, sort: d.v5.u_sort }} />
          <ul className="mt-6 flex flex-wrap gap-2">
            {gulf.filter((c) => studyList(c.id, sid).length >= 2).map((c) => <li key={c.id}><Link href={`/${lang}/study/${c.slug}/${sid}`} className="btn-pop inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold">{c.emoji} {name}: {countryName(c.id, htmlLang[lang])}</Link></li>)}
          </ul>
        </section>
        <PostLinks lang={lang} d={d} subject={sid} title={fmt(t.sbReadT, { subject: name })} />
        <nav aria-label={t.navSubj}><ul className="flex flex-wrap gap-2">{SUBJECTS.filter((s) => s !== sid).map((s) => <li key={s}><Link href={`/${lang}/subjects/${s}`} className="inline-flex min-h-11 items-center rounded-full bg-sand-100 px-4 text-sm font-bold hover:bg-gold"><span aria-hidden>{subjectGuides[s].emoji}</span>&nbsp;{d.subjects[s]}</Link></li>)}</ul></nav>
      </Container>
    </>
  );
}
