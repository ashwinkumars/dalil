import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { fmt } from "@/i18n/format";
import { universities } from "@/data/universities";
import { PageHeader } from "@/components/PageHeader";
import { ReminderForm } from "@/components/ReminderForm";
import { Container } from "@/components/ui";

const ORDER = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function generateMetadata({ params }: PageProps<"/[lang]/deadlines">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/deadlines", title: d.deadlines.metaTitle, description: d.deadlines.metaDescription, siteName: d.meta.siteName });
}

export default async function DeadlinesPage({ params }: PageProps<"/[lang]/deadlines">) {
  const { lang, d } = await ctx(params);
  const months = ORDER.filter((m) => universities.some((u) => u.intakes?.includes(m)));
  const monthName = (m: string) => new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : lang, { month: "long" }).format(new Date(2027, ORDER.indexOf(m), 1));
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.deadlines.title }]} title={d.deadlines.title} intro={d.deadlines.intro} />
      <Container className="py-8">
        <div className="card p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">{d.deadlines.remindTitle}</h2>
          <p className="mt-1 text-sm text-muted">{d.deadlines.remindSub}</p>
          <div className="mt-4">
            <ReminderForm lang={lang} months={months.map(monthName)} labels={{ email: d.lead.email, intake: d.deadlines.intake, submit: d.lead.remindSubmit, success: d.lead.remindSuccess, error: d.lead.error, consent: d.lead.consent }} />
          </div>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {months.map((m) => {
            const list = universities.filter((u) => u.intakes?.includes(m));
            return (
              <section key={m} className="card p-5">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                  <CalendarDays className="size-5 text-sun" aria-hidden /> {fmt(d.deadlines.universitiesWith, { month: monthName(m) })}
                  <span className="ms-auto rounded-full bg-sand-100 px-2.5 py-0.5 text-sm font-medium">{list.length}</span>
                </h2>
                <ul className="mt-3 divide-y divide-night/5">
                  {list.map((u) => (
                    <li key={u.slug}>
                      <Link href={`/${lang}/universities/${u.slug}`} className="flex items-center justify-between gap-2 py-2.5 text-sm hover:text-sun-dark">
                        <span className="font-medium">{u.name}</span>
                        <span className="shrink-0 text-xs text-muted">{d.emirates[u.emirate]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <p className="mt-6 text-xs text-muted">{d.common.dataNote}</p>
      </Container>
    </>
  );
}
