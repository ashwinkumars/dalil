import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { pageMeta } from "@/lib/seo";
import type { SubjectId } from "@/data/types";
import { universities } from "@/data/universities";
import { PageHeader } from "@/components/PageHeader";
import { Container, UniCard } from "@/components/ui";

const SUBJECTS: SubjectId[] = ["business", "engineering", "computing", "health", "medicine", "law", "design", "media", "hospitality", "education", "science", "humanities", "architecture", "aviation"];

export function generateStaticParams() {
  return SUBJECTS.map((subject) => ({ subject }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/subjects/[subject]">): Promise<Metadata> {
  const { lang, subject } = await params;
  if (!hasLocale(lang) || !SUBJECTS.includes(subject as SubjectId)) return {};
  const d = await getDictionary(lang);
  const s = d.subjects[subject as SubjectId];
  return pageMeta({ lang, path: `/subjects/${subject}`, title: fmt(d.subject.metaTitle, { subject: s }), description: fmt(d.subject.metaDescription, { subject: s }), siteName: d.meta.siteName });
}

export default async function SubjectPage({ params }: PageProps<"/[lang]/subjects/[subject]">) {
  const { lang, subject } = await params;
  if (!hasLocale(lang) || !SUBJECTS.includes(subject as SubjectId)) notFound();
  const d = await getDictionary(lang);
  const sid = subject as SubjectId;
  const list = universities.filter((u) => u.subjects.includes(sid)).sort((a, b) => Number(b.regulators.mohesr) - Number(a.regulators.mohesr) || Number(!!b.fees) - Number(!!a.fees));
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.nav.universities, href: `/${lang}/universities` }, { name: d.subjects[sid] }]} title={fmt(d.subject.h1, { subject: d.subjects[sid] })} intro={fmt(d.subjectIntro, { n: list.length, subject: d.subjects[sid] })}>
        <nav className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4">
          {SUBJECTS.map((s) => (
            <a key={s} href={`/${lang}/subjects/${s}`} aria-current={s === sid ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm ${s === sid ? "bg-night text-white" : "bg-sand-100"}`}>
              {d.subjects[s]}
            </a>
          ))}
        </nav>
      </PageHeader>
      <Container className="py-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((u) => <UniCard key={u.slug} u={u} lang={lang} d={d} />)}
        </div>
      </Container>
    </>
  );
}
