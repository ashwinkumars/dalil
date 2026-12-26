import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { filterLabels } from "@/lib/filter-labels";
import { clusters, posts } from "@/content/blog";
import { PageHeader } from "@/components/PageHeader";
import { Container, JsonLd, SectionTitle } from "@/components/ui";
import { BlogIndex } from "@/components/blog/BlogIndex";

export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: "en" }];
export const metadata: Metadata = pageMeta({ lang: "en", path: "/blog", title: `Study in the Gulf: ${posts.length} guides for students and parents`, description: "Guides to universities, fees, visas, scholarships, jobs, salaries and living costs in the UAE, Saudi Arabia, Qatar, Oman, Bahrain and Kuwait.", siteName: "Dalil", enOnly: true });

export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  if ((await params).lang !== "en") notFound();
  const d = await getDictionary("en");
  const rows = [...posts].sort((a, b) => Number(b.pillar) - Number(a.pillar) || b.vol - a.vol).map(({ slug, title, desc, emoji, cluster, country }) => ({ slug, title, desc, emoji, cluster, country }));
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Blog", "@id": `${siteUrl}/en/blog`, name: "Dalil guides", inLanguage: "en", blogPost: rows.slice(0, 30).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${siteUrl}/en/blog/${p.slug}` })) }} />
      <PageHeader lang="en" tone="gold" emoji="📖" crumbs={[{ name: d.common.breadcrumbHome, href: "/en" }, { name: d.n1.navBlog }]} title="Guides to studying in the Gulf" intro={`${posts.length} guides built on official pages and Dalil's own data. Start with a big topic, then go as deep as you need.`} />
      <Container className="py-6 sm:py-10">
        <ul className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clusters.map((c, i) => <li key={c.id}><Link href={`/en/blog/${c.pillar}`} className={`card flex h-full gap-3 p-4 ${["bg-white", "bg-mango-soft", "bg-palm-soft"][i % 3]}`}><span aria-hidden className="text-3xl">{c.emoji}</span><span><b className="font-display text-lg">{c.name}</b><span className="block text-sm">{c.intro}</span></span></Link></li>)}
        </ul>
        <SectionTitle title="All guides" />
        <BlogIndex rows={rows} clusters={clusters} fl={filterLabels(d)} />
        <section className="mt-14">
          <h2 className="font-display text-2xl font-extrabold">Every guide by topic</h2>
          {clusters.map((c) => (
            <details key={c.id} className="mt-3 rounded-2xl bg-sand-100 p-4">
              <summary className="cursor-pointer font-bold">{c.emoji} {c.name}</summary>
              <ul className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">{posts.filter((p) => p.cluster === c.id).map((p) => <li key={p.slug}><Link href={`/en/blog/${p.slug}`} className="inline-flex min-h-10 items-center underline decoration-night/30">{p.title}</Link></li>)}</ul>
            </details>
          ))}
        </section>
      </Container>
    </>
  );
}
