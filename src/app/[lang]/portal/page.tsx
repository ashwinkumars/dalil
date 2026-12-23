import type { Metadata } from "next";
import { PortalApp } from "@/components/apply/PortalApp";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";
import { universities } from "@/data/universities";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/portal">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/portal", title: "University portal", description: "Admissions teams at Gulf universities can receive, review and answer Dalil applications here.", siteName: d.meta.siteName, noindex: true });
}

export default async function PortalPage({ params }: PageProps<"/[lang]/portal">) {
  const { lang, d } = await ctx(params);
  const ready = !!(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET && process.env.APP_DATA_KEY && process.env.DATABASE_URL);
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.meta.siteName, href: `/${lang}` }, { name: "University portal" }]} title="University portal" intro="See who applied, read their documents and answer them in one place. Free for universities, and it never changes how a university is shown on Dalil." />
      <Container className="py-6 sm:py-10">
        <PortalApp t={d.ap} levels={d.levels} lang={lang} ready={ready} unis={universities.map((u) => ({ slug: u.slug, name: u.name }))} />
      </Container>
    </>
  );
}
