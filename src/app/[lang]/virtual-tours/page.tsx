import { buildingPhoto } from "@/data/building-photos";
import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { cOf } from "@/data/countries-gcc";
import { filterLabels } from "@/lib/filter-labels";
import { htmlLang } from "@/i18n/config";
import { media } from "@/data/media";
import { kindOf } from "@/lib/kind";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, badgeText } from "@/components/ui";
import { ToursGrid, type TourCard } from "@/components/ToursGrid";
import { siteUrl } from "@/lib/site";

const ORDER = { campus_tour: 0, student_testimonial: 1, alumni_story: 2, overview: 3 } as const;

function tourCards(): TourCard[] {
  return universities
    .map((u) => {
      const m = media[u.slug];
      return {
        slug: u.slug,
        name: u.name,
        initials: badgeText(u),
        website: u.website,
        logo: m?.logo,
        photo: buildingPhoto(u.slug),
        country: cOf(u),
        region: u.emirate,
        city: u.city,
        kind: kindOf(u),
        subjects: u.subjects,
        tour: m?.tour,
        videos: (m?.items ?? [])
          .filter((i) => i.platform === "youtube")
          .sort((a, b) => ORDER[a.kind] - ORDER[b.kind])
          .slice(0, 3)
          .map((i) => ({ url: i.url, title: i.title, kind: i.kind })),
      } satisfies TourCard;
    })
    .filter((c) => c.tour || c.videos.length)
    .sort((a, b) => Number(!!b.tour) - Number(!!a.tour) || b.videos.length - a.videos.length || a.name.localeCompare(b.name));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/virtual-tours">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const n = tourCards().length;
  return pageMeta({ lang, path: "/virtual-tours", title: `${d.v3.nav_tours} | ${d.meta.siteName}`, description: fmt(d.v3.tours_sub, { n }), siteName: d.meta.siteName });
}

export default async function ToursPage({ params }: PageProps<"/[lang]/virtual-tours">) {
  const { lang, d } = await ctx(params);
  const cards = tourCards();
  const v = d.v3;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: v.tours_title,
          itemListElement: cards.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/${lang}/universities/${c.slug}`, name: c.name })),
        }}
      />
      <PageHeader
        lang={lang}
        tone="electric"
        emoji="🥽"
        crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: v.nav_tours }]}
        title={v.tours_title}
        intro={fmt(v.tours_sub, { n: cards.length })}
      />
      <Container className="py-5 sm:py-12">
        <ToursGrid
          lang={lang}
          intl={htmlLang[lang]}
          cards={cards}
          fl={filterLabels(d, d.v5.t_search)}
          d={{ v5: d.v5, v3: v, v2: d.v2, emirates: d.emirates, subjects: d.subjects, more: d.v4.show_more, region: d.filters.emirate, subject: d.filters.subject, close: d.nav.close, credit: d.n1.lfPhoto }}
        />
        <p className="mt-8 text-sm text-muted">{v.tours_note}</p>
      </Container>
    </>
  );
}
