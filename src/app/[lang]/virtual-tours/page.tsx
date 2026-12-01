import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { emirates } from "@/data/emirates";
import { media } from "@/data/media";
import { kindOf } from "@/lib/kind";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, badgeText } from "@/components/ui";
import { ToursGrid, type TourCard } from "@/components/ToursGrid";
import { siteUrl } from "@/lib/site";

function tourCards(d: Awaited<ReturnType<typeof ctx>>["d"]): TourCard[] {
  return universities
    .map((u) => {
      const m = media[u.slug];
      const yt = m?.items?.filter((i) => i.platform === "youtube") ?? [];
      const video = yt.find((i) => i.kind === "campus_tour") ?? yt.find((i) => i.kind === "student_testimonial") ?? yt[0];
      const k = kindOf(u);
      return {
        slug: u.slug,
        name: u.name,
        initials: badgeText(u),
        website: u.website,
        logo: m?.logo,
        hero: m?.hero,
        emirate: u.emirate,
        emirateLabel: d.emirates[u.emirate],
        kind: k,
        kindLabel: d.v2[`kind_${k}`],
        tour: m?.tour,
        video: video ? { url: video.url, title: video.title } : undefined,
      } satisfies TourCard;
    })
    .filter((c) => c.tour || c.video)
    .sort((a, b) => Number(!!b.tour) - Number(!!a.tour) || Number(!!b.video) - Number(!!a.video));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/virtual-tours">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  const n = tourCards(d).length;
  return pageMeta({ lang, path: "/virtual-tours", title: `${d.v3.nav_tours} | ${d.meta.siteName}`, description: fmt(d.v3.tours_sub, { n }), siteName: d.meta.siteName });
}

export default async function ToursPage({ params }: PageProps<"/[lang]/virtual-tours">) {
  const { lang, d } = await ctx(params);
  const cards = tourCards(d);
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
      <Container className="py-8 sm:py-12">
        <ToursGrid
          lang={lang}
          cards={cards}
          emirates={emirates.map((e) => [e.id, d.emirates[e.id]] as [string, string]).filter(([id]) => cards.some((c) => c.emirate === id))}
          labels={{ all: v.tours_all, t360: v.tours_360, tVideo: v.tours_video, type: v.tours_type, start: v.tours_start, watch: v.tours_watch, empty: v.tours_empty, close: d.nav.close, emirate: d.filters.emirate }}
        />
        <p className="mt-8 text-sm text-muted">{v.tours_note}</p>
      </Container>
    </>
  );
}
