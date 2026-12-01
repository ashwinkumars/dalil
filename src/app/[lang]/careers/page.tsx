import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { careers } from "@/data/careers";
import { emirates } from "@/data/emirates";
import { PageHeader } from "@/components/PageHeader";
import { Container, PrimaryLink, SectionTitle } from "@/components/ui";
import { MediaWall } from "@/components/MediaWall";

const TONES = ["bg-gold", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft", "bg-mango-soft", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft"];
const EM_TONES = ["bg-sun text-white", "bg-electric text-white", "bg-palm text-white", "bg-gold", "bg-night-3 text-white", "bg-sun text-white", "bg-electric text-white"];

export async function generateMetadata({ params }: PageProps<"/[lang]/careers">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/careers", title: `${d.v3.careers_title} | ${d.meta.siteName}`, description: d.v3.careers_sub, siteName: d.meta.siteName });
}

export default async function CareersPage({ params }: PageProps<"/[lang]/careers">) {
  const { lang, d } = await ctx(params);
  const v = d.v3;
  const n = careers.national;
  const p = (s: string) => `/${lang}${s}`;
  const stats = [
    ["📈", n.gdpGrowth],
    ["🛢️", n.nonOilShare],
    ["👥", n.population],
  ].filter((x): x is [string, string] => !!x[1]);
  return (
    <>
      <PageHeader lang={lang} tone="sun" emoji="🚀" crumbs={[{ name: d.common.breadcrumbHome, href: p("") }, { name: v.careers_title }]} title={v.careers_title} intro={v.careers_sub}>
        <div className="relative mt-6">
          <PrimaryLink href={p("/match")} className="bg-night hover:bg-night-2">
            {v.careers_cta} <ArrowRight className="flip-rtl size-4" aria-hidden />
          </PrimaryLink>
        </div>
      </PageHeader>

      {stats.length ? (
        <section className="border-b-2 border-night bg-gold py-10">
          <Container>
            <h2 className="font-display text-2xl font-extrabold">{v.careers_economy}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3" lang="en">
              {stats.map(([e, t]) => (
                <li key={t} className="card p-5">
                  <span className="text-3xl" aria-hidden>{e}</span>
                  <p className="mt-2 font-display text-lg font-extrabold leading-snug">{t}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {n.videos.length ? (
        <section className="py-12 sm:py-16">
          <Container>
            <SectionTitle title={`🎬 ${v.careers_videos}`} />
            <MediaWall
              items={n.videos.map((x) => ({ platform: "youtube" as const, url: x.url, title: x.title, kind: "overview" as const }))}
              uniName={v.careers_title}
              labels={{ play: d.v2.play, kinds: { campus_tour: d.v2.vk_campus_tour, student_testimonial: d.v2.vk_student_testimonial, alumni_story: d.v2.vk_alumni_story, overview: "UAE" } }}
            />
          </Container>
        </section>
      ) : null}

      {n.goals.length ? (
        <section className="border-y-2 border-night bg-night py-12 text-white sm:py-16">
          <Container>
            <h2 className="font-display text-3xl font-extrabold sm:text-5xl">🎯 {v.careers_goals}</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" lang="en">
              {n.goals.map((g, i) => (
                <li key={g.name} className={`card p-5 text-night ${TONES[i % TONES.length]}`}>
                  {g.year ? <span className="sticker tilt-r bg-night text-white">{v.careers_target} {g.year}</span> : null}
                  <h3 className="mt-3 font-display text-xl font-extrabold leading-tight">{g.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-night/80">{g.description}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <Container className="grid grid-cols-1 gap-10 py-12 sm:py-16 lg:grid-cols-2">
        {n.sectors.length ? (
          <section>
            <h2 className="font-display text-3xl font-extrabold">🏗️ {v.careers_sectors}</h2>
            <ul className="mt-5 grid gap-3" lang="en">
              {n.sectors.map((s, i) => (
                <li key={s.name} className={`card p-4 ${TONES[i % TONES.length]}`}>
                  <p className="font-display text-lg font-extrabold">{s.name}</p>
                  <p className="mt-1 text-sm text-night/80">{s.why}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {n.jobs.length ? (
          <section>
            <h2 className="font-display text-3xl font-extrabold">💼 {v.careers_jobs}</h2>
            <div className="card mt-5 overflow-hidden">
              <table className="w-full text-sm" lang="en">
                <thead className="bg-gold">
                  <tr>
                    <th className="p-3 text-start font-bold">{v.careers_role}</th>
                    <th className="p-3 text-start font-bold">{v.careers_salary}</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-night/10">
                  {n.jobs.map((j) => (
                    <tr key={j.role}>
                      <td className="p-3">
                        <span className="font-bold">{j.role}</span>
                        {j.sector ? <span className="block text-xs text-muted">{j.sector}</span> : null}
                      </td>
                      <td className="p-3 font-semibold" dir="ltr">
                        {j.salary ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {n.workforce.length ? (
              <div className="card mt-6 p-5">
                <h3 className="font-display text-xl font-extrabold">👥 {v.careers_workforce}</h3>
                <ul className="mt-3 list-disc space-y-1.5 ps-5 text-sm" lang="en">
                  {n.workforce.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}
      </Container>

      {n.visas.length ? (
        <section className="border-y-2 border-night bg-palm-soft py-12 sm:py-16">
          <Container>
            <h2 className="font-display text-3xl font-extrabold">🛂 {v.careers_visas}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3" lang="en">
              {n.visas.map((x) => (
                <li key={x.name} className="card p-5">
                  <p className="font-display text-xl font-extrabold">{x.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-night/80">{x.conditions}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <section className="py-12 sm:py-16">
        <Container>
          <SectionTitle title={`🗺️ ${v.careers_emirates}`} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {emirates.map((e, i) => {
              const c = careers.emirates[e.id];
              return (
                <li key={e.id}>
                  <Link href={p(`/emirates/${e.id}#careers`)} className={`card flex h-full flex-col p-5 ${EM_TONES[i % EM_TONES.length]}`}>
                    <h3 className="font-display text-2xl font-extrabold">{d.emirates[e.id]}</h3>
                    {c?.tagline ? (
                      <p className="mt-2 text-sm font-semibold opacity-90" lang="en">
                        {c.tagline}
                      </p>
                    ) : null}
                    {c?.sectors.length ? (
                      <p className="mt-3 text-xs font-semibold opacity-80" lang="en">
                        {c.sectors.slice(0, 4).join(" · ")}
                      </p>
                    ) : null}
                    <span className="mt-auto pt-4 text-sm font-bold">{v.em_careers} →</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <Container>
        <p className="text-xs text-muted">{v.contentEnglish}</p>
        {n.sources.length ? (
          <p className="mt-2 text-xs text-muted">
            {d.common.sources}:{" "}
            {n.sources.slice(0, 12).map((s, i) => (
              <span key={s}>
                {i ? ", " : ""}
                <a href={s} target="_blank" rel="noopener nofollow" className="underline">
                  {new URL(s).hostname.replace(/^www\./, "")}
                </a>
              </span>
            ))}
          </p>
        ) : null}
      </Container>
    </>
  );
}
