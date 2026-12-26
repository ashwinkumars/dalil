import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { htmlLang } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { filterLabels } from "@/lib/filter-labels";
import { universities, uniBySlug } from "@/data/universities";
import { cOf } from "@/data/countries-gcc";
import { media } from "@/data/media";
import { knownAlumni, storyPages } from "@/data/alumni";
import { ISO } from "@/data/iso-list";
import { countryName, flag } from "@/data/countries";
import { PageHeader } from "@/components/PageHeader";
import { Container, SectionTitle } from "@/components/ui";
import { AlumniList, JoinForm, LinkedInPicker } from "@/components/AlumniHub";

export async function generateMetadata({ params }: PageProps<"/[lang]/alumni">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/alumni", title: d.n1.alMeta, description: d.n1.alMetaD, siteName: d.meta.siteName });
}

/** The university's own LinkedIn alumni page; a people search when it has no page we know of */
function linkedIn(slug: string, name: string) {
  const m = media[slug]?.linkedin?.match(/linkedin\.com\/((?:company|school)\/[^/?#]+)/)?.[1];
  return m ? `https://www.linkedin.com/${m}/people/` : `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(name)}`;
}

export default async function AlumniPage({ params }: PageProps<"/[lang]/alumni">) {
  const { lang, d } = await ctx(params);
  const t = d.n1;
  const sorted = [...universities].sort((a, b) => a.name.localeCompare(b.name));
  const names = Object.fromEntries(sorted.map((u) => [u.slug, { n: u.name, c: cOf(u) }]));
  const cn = Object.fromEntries(ISO.map((v) => [v, countryName(v, htmlLang[lang])] as const).sort((a, b) => a[1].localeCompare(b[1], htmlLang[lang])));
  const rows = knownAlumni.map((k) => ({ ...k, uniName: names[k.uni].n, country: names[k.uni].c }));
  return (
    <>
      <PageHeader lang={lang} tone="palm" emoji="🎓" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navAlumni }]} title={t.alH} intro={t.alIntro}>
        <a href="#join" className="btn-pop mt-5 inline-flex min-h-12 items-center rounded-2xl bg-gold px-5 font-bold text-night">{t.alJoinT}</a>
      </PageHeader>
      <Container className="grid grid-cols-1 gap-12 py-8 sm:py-12">
        <section className="card bg-mango-soft p-5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">{t.alFindT}</h2>
          <p className="mt-2 max-w-3xl">{t.alFindB}</p>
          <LinkedInPicker d={t} unis={sorted.map((u) => ({ slug: u.slug, name: u.name, url: linkedIn(u.slug, u.name) }))} />
          <p className="mt-3 text-sm text-night/75">{t.alTip}</p>
        </section>
        <section>
          <SectionTitle title={t.alFam} />
          <AlumniList lang={lang} cn={cn} rows={rows} names={names} d={t} fl={filterLabels(d)} more={d.v4.show_more} countryLabel={d.v5.country} />
        </section>
        <section>
          <SectionTitle title={t.alStory} />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(storyPages).map(([s, url]) => {
              const u = uniBySlug(s)!;
              return <li key={s}><a href={url} target="_blank" rel="noopener" className="card flex h-full min-h-14 items-center justify-between gap-3 p-4 font-bold hover:bg-gold"><span>{flag(cOf(u))} {u.name}</span><ExternalLink className="size-4 shrink-0" aria-hidden /></a></li>;
            })}
          </ul>
        </section>
        <section id="join" className="card scroll-mt-24 p-5 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t.alJoinT}</h2>
          <p className="mb-5 mt-2 max-w-2xl text-muted">{t.alJoinB}</p>
          <JoinForm d={t} cn={cn} unis={sorted.map((u) => ({ slug: u.slug, name: u.name }))} />
        </section>
        <section className="rounded-3xl bg-sand-100 p-6">
          <h2 className="font-display text-xl font-extrabold">{t.alWhyT}</h2>
          <p className="mt-2 max-w-3xl">{t.alWhyB}</p>
        </section>
      </Container>
    </>
  );
}
