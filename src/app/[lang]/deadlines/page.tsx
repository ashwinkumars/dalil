import type { Metadata } from "next";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { htmlLang } from "@/i18n/config";
import { deadlineRows } from "@/lib/deadline-rows";
import { filterLabels } from "@/lib/filter-labels";
import { DeadlineFinder } from "@/components/DeadlineFinder";
import { PageHeader } from "@/components/PageHeader";
import { ReminderForm } from "@/components/ReminderForm";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/deadlines">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/deadlines", title: d.v5.d_metaTitle, description: d.v5.d_metaDesc, siteName: d.meta.siteName });
}

export default async function DeadlinesPage({ params }: PageProps<"/[lang]/deadlines">) {
  const { lang, d } = await ctx(params);
  const month = (m: number) => new Intl.DateTimeFormat(htmlLang[lang], { month: "long" }).format(new Date(2027, m - 1, 1));
  const rows = deadlineRows();
  const months = [...new Set(rows.flatMap((r) => r.months))].sort((a, b) => a - b);
  return (
    <>
      <PageHeader lang={lang} tone="palm" emoji="🗓️" crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.deadlines.title }]} title={d.deadlines.title} intro={d.v5.d_intro} />
      <Container className="py-5 sm:py-10">
        <DeadlineFinder
          lang={lang}
          intl={htmlLang[lang]}
          rows={rows}
          fl={filterLabels(d, d.v5.d_search)}
          d={{ v5: d.v5, emirates: d.emirates, levels: d.levels, subjects: d.subjects, more: d.v4.show_more, region: d.filters.emirate, level: d.filters.level, subject: d.filters.subject, intake: d.deadlines.intake, official: d.common.website, empty: d.common.noResults }}
        />
        <div className="card mt-10 p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">🔔 {d.deadlines.remindTitle}</h2>
          <p className="mt-1 text-sm text-muted">{d.deadlines.remindSub}</p>
          <div className="mt-4">
            <ReminderForm lang={lang} months={months.map(month)} labels={{ email: d.lead.email, intake: d.deadlines.intake, submit: d.lead.remindSubmit, success: d.lead.remindSuccess, error: d.lead.error, consent: d.lead.consent }} />
          </div>
        </div>
        <p className="mt-6 text-xs text-muted">{d.v5.d_note}</p>
      </Container>
    </>
  );
}
