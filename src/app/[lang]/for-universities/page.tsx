import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";
import { LeadForm } from "@/components/LeadForm";
import { Container, GhostLink } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/for-universities">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/for-universities", title: d.n1.fuMeta, description: d.n1.fuMetaD, siteName: d.meta.siteName });
}

export default async function ForUniversitiesPage({ params }: PageProps<"/[lang]/for-universities">) {
  const { lang, d } = await ctx(params);
  const t = d.n1;
  const cards = [["✏️", t.fu1T, t.fu1B, "bg-white"], ["📥", t.fu2T, t.fu2B, "bg-gold"], ["💬", t.fu3T, t.fu3B, "bg-white"]] as const;
  return (
    <>
      <PageHeader lang={lang} tone="electric" emoji="🏛️" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: t.navForUni }]} title={t.fuH} intro={t.fuIntro}>
        <a href="#write" className="btn-pop mt-5 inline-flex min-h-12 items-center rounded-2xl bg-gold px-5 font-bold text-night">{t.fuForm}</a>
      </PageHeader>
      <Container className="py-8 sm:py-12">
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map(([e, h, b, bg], i) => (
            <li key={h} className={`card p-5 ${bg}`}>
              <span aria-hidden className="text-4xl">{e}</span>
              <h2 className="mt-2 font-display text-xl font-extrabold">{h}</h2>
              <p className="mt-1.5 leading-relaxed">{b}</p>
              {i === 1 ? <div className="mt-4"><GhostLink href={`/${lang}/portal`}>{t.fuT2}</GhostLink></div> : null}
            </li>
          ))}
        </ul>
        <section id="write" className="card mt-10 max-w-3xl scroll-mt-24 p-5 sm:p-8">
          <h2 className="mb-5 font-display text-2xl font-extrabold sm:text-3xl">{t.fuForm}</h2>
          <LeadForm lang={lang} kind="university" labels={{ ...d.lead, name: t.fuName, email: t.fuEmail, phone: t.fuPhone, org: t.fuOrg, role: t.fuTopic, message: t.fuMsg, roles: [{ value: "correct a fact", label: t.fuT1 }, { value: "login", label: t.fuT2 }, { value: "feedback", label: t.fuT3 }, { value: "other", label: t.fuT4 }] }} />
        </section>
        <p className="mt-6 max-w-3xl font-semibold">{t.fuNote}</p>
      </Container>
    </>
  );
}
