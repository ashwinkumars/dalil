import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { PageHeader } from "@/components/PageHeader";
import { Container, GhostLink } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/privacy", title: d.r2.pvT, description: d.r2.pvD, siteName: d.meta.siteName });
}

export default async function Page({ params }: PageProps<"/[lang]/privacy">) {
  const { lang, d } = await ctx(params);
  const t = d.r2;
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.pvT }]} title={t.pvT} intro={t.pvD} />
      <Container className="max-w-3xl py-8">
        <div className="grid gap-6">
          {([[t.pv1, t.pv1t], [t.pv2, t.pv2t], [t.pv3, t.pv3t], [t.pv4, t.pv4t], [t.pv5, t.pv5t], [t.pv6, t.pv6t], [t.pv7, t.pv7t]] as const).map(([h, x]) => (
            <section key={h}><h2 className="font-display text-xl font-bold">{h}</h2><p className="mt-1 leading-relaxed">{x}</p></section>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">{fmt(t.upd, { date: "2026-12-23" })}</p>
        <div className="mt-4"><GhostLink href={`/${lang}/contact`}>{d.common.talkToHuman}</GhostLink></div>
      </Container>
    </>
  );
}
