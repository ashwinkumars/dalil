import type { Metadata } from "next";
import { ApplyApp } from "@/components/apply/ApplyApp";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";
import { universities } from "@/data/universities";
import { cOf } from "@/data/countries-gcc";
import { flag } from "@/data/countries";
import { intlLocale } from "@/i18n/config";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/apply">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/apply", title: d.ap.title, description: d.ap.metaDesc, siteName: d.meta.siteName });
}

export default async function ApplyPage({ params }: PageProps<"/[lang]/apply">) {
  const { lang, d } = await ctx(params);
  const t = d.ap;
  const ready = !!(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET && process.env.APP_DATA_KEY && process.env.DATABASE_URL);
  return (
    <>
      <PageHeader lang={lang} tone="gold" crumbs={[{ name: d.meta.siteName, href: `/${lang}` }, { name: t.nav }]} title={t.title} intro={t.intro} />
      <Container className="grid gap-8 py-6 sm:py-10 lg:grid-cols-[1fr_20rem]">
        <div className="mx-auto w-full min-w-0 max-w-2xl">
          <ApplyApp t={t} levels={d.levels} lang={lang} locale={intlLocale[lang]} ready={ready} unis={universities.map((u) => ({ slug: u.slug, name: u.name, flag: flag(cOf(u)), url: u.admissions?.url ?? u.website }))} />
        </div>
        <aside className="no-print grid content-start gap-5">
          <ol className="grid gap-4">
            {([["📋", t.how1, t.how1t], ["📎", t.how2, t.how2t], ["🏛️", t.how3, t.how3t]] as const).map(([e, h, x]) => (
              <li key={h} className="flex gap-3">
                <span className="text-3xl" aria-hidden>{e}</span>
                <div>
                  <h2 className="font-display text-lg font-bold">{h}</h2>
                  <p className="text-sm text-muted">{x}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="rounded-2xl bg-ok-soft p-4 text-sm font-semibold text-ok">{t.truth}</p>
          <p className="text-sm text-muted">{t.free}</p>
          <p className="flex flex-wrap gap-x-5 text-sm font-bold text-palm">
            <a className="inline-flex min-h-11 items-center underline" href={`/${lang}/portal`}>{t.forUnis}</a>
            <a className="inline-flex min-h-11 items-center underline" href={`/${lang}/privacy`}>{t.privacy}</a>
          </p>
        </aside>
      </Container>
    </>
  );
}
