import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { ctx } from "@/lib/page";
import { pageMeta } from "@/lib/seo";
import { whatsappLink, whatsappNumber } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { LeadForm } from "@/components/LeadForm";
import { Container } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang, d } = await ctx(params);
  return pageMeta({ lang, path: "/contact", title: d.contactPage.metaTitle, description: d.contactPage.metaDescription, siteName: d.meta.siteName });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang, d } = await ctx(params);
  const roles = [
    { value: "student", label: d.match.q_who_student },
    { value: "parent", label: d.match.q_who_parent },
    { value: "professional", label: d.match.q_who_pro },
  ];
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ name: d.common.breadcrumbHome, href: `/${lang}` }, { name: d.contactPage.title }]} title={d.contactPage.title} intro={d.lead.sub} />
      <Container className="grid max-w-5xl grid-cols-1 gap-6 py-10 lg:grid-cols-[1fr_300px]">
        <div className="card p-6">
          <LeadForm lang={lang} labels={{ ...d.lead, roles }} />
        </div>
        {whatsappNumber ? (
          <a href={whatsappLink(`${d.meta.siteName}: `)} target="_blank" rel="noopener" className="card flex h-fit items-center gap-3 p-6 font-semibold text-[#128C7E] hover:shadow-[var(--shadow-lift)]">
            <MessageCircle className="size-8" aria-hidden /> {d.common.whatsappUs}
          </a>
        ) : null}
      </Container>
    </>
  );
}
