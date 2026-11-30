import type { Metadata } from "next";
import { ArrowRight, Clock, ShieldCheck, Wallet, Layers, Lightbulb } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { universities } from "@/data/universities";
import { PageHeader } from "@/components/PageHeader";
import { Container, PrimaryLink, SectionTitle, UniCard, Pill } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/professionals">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/professionals", title: d.pros.metaTitle, description: d.pros.metaDescription, siteName: d.meta.siteName });
}

export default async function ProsPage({ params }: PageProps<"/[lang]/professionals">) {
  const { lang, d } = await ctx(params);
  const flex = universities
    .filter((u) => u.modes.some((m) => m !== "full-time") && u.levels.some((l) => ["master", "mba", "diploma", "phd"].includes(l)))
    .sort((a, b) => Number(b.regulators.mohesr) - Number(a.regulators.mohesr) || a.name.localeCompare(b.name));
  const why = [
    [Clock, d.pros.why1],
    [ShieldCheck, d.pros.why2],
    [Wallet, d.pros.why3],
    [Layers, d.pros.why4],
  ] as const;
  return (
    <>
      <PageHeader lang={lang} dark crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.pros.title }]} title={d.pros.h1} intro={d.pros.sub}>
        <div className="mt-6">
          <PrimaryLink href={`/${lang}/match?who=pro`}>{d.common.startMatch} <ArrowRight className="flip-rtl size-4" aria-hidden /></PrimaryLink>
        </div>
      </PageHeader>
      <Container className="py-10">
        <h2 className="font-display text-2xl font-bold">{d.pros.whyTitle}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {why.map(([Icon, t]) => (
            <li key={t} className="card flex items-start gap-3 p-4 text-sm font-medium">
              <Icon className="mt-0.5 size-5 shrink-0 text-palm" aria-hidden /> {t}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex gap-3 rounded-2xl bg-gold/15 p-5">
          <Lightbulb className="size-5 shrink-0 text-warn" aria-hidden />
          <p className="text-sm"><span className="font-semibold">{d.pros.tipTitle}: </span>{d.pros.tip}</p>
        </div>
        <div className="mt-12">
          <SectionTitle title={d.pros.listTitle} sub={`${flex.length}`} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {flex.map((u) => (
              <UniCard
                key={u.slug}
                u={u}
                lang={lang}
                d={d}
                extra={
                  <div className="mt-3 flex flex-wrap gap-1">
                    {u.modes.filter((m) => m !== "full-time").map((m) => (
                      <Pill key={m} tone="palm">{d.modes[m]}</Pill>
                    ))}
                  </div>
                }
              />
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
