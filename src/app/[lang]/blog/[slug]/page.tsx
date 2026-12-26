import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { clusterOf, clusters, postBySlug, posts, siblings } from "@/content/blog";
import raw from "@/content/posts-body.gen.json";
import { SecurityNote } from "@/components/SecurityNote";
import { Breadcrumbs, Container, JsonLd } from "@/components/ui";
import { DataBlock } from "@/components/blog/Blocks";
import { Rich } from "@/components/blog/Rich";

type Block = { k: "h" | "p" | "ul" | "ol" | "data"; v: string | string[] };
type Body = { short: string; body: Block[]; faqs: [string, string][]; sources: [string, string][]; related: string[] };
const bodies = raw as unknown as Record<string, Body>;
type P = PageProps<"/[lang]/blog/[slug]">;

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ lang: "en", slug: p.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = postBySlug(slug);
  if (!p) return {};
  return pageMeta({ lang: "en", path: `/blog/${slug}`, title: p.title, description: p.desc, siteName: "Dalil", enOnly: true, published: p.date, ownImage: true });
}

const idOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");

export default async function PostPage({ params }: P) {
  const { lang, slug } = await params;
  const p = postBySlug(slug);
  if (!p || lang !== "en") notFound();
  const d = await getDictionary("en");
  const b = bodies[slug];
  const c = clusterOf(p);
  const pillar = postBySlug(c.pillar);
  const heads = b.body.filter((x) => x.k === "h").map((x) => x.v as string);
  const rel = [...new Set([...b.related.map((r) => postBySlug(r)!), ...siblings(p, 8)])].filter((x) => x.slug !== c.pillar).slice(0, 8);
  const mates = p.pillar ? posts.filter((x) => x.cluster === p.cluster && !x.pillar) : [];
  const secure = p.pillar || p.country === "SA" || ["study", "visa", "life", "cost", "scholarship", "safety", "after"].includes(p.topic);
  const url = `${siteUrl}/en/blog/${slug}`;
  const date = new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "Article", "@id": `${url}#article`, headline: p.title, description: p.desc, inLanguage: "en", datePublished: p.date, dateModified: p.date, wordCount: p.words, mainEntityOfPage: url, image: `${url}/opengraph-image`, articleSection: c.name, about: p.kw, isPartOf: { "@type": "Blog", "@id": `${siteUrl}/en/blog`, name: "Dalil guides" }, author: { "@type": "Organization", name: "Dalil editorial team", url: `${siteUrl}/en/about` }, publisher: { "@type": "Organization", name: "Dalil", url: siteUrl, logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } }, citation: b.sources.map((s) => s[1]), speakable: { "@type": "SpeakableSpecification", cssSelector: ["#short-answer"] } },
        ...(b.faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "en", mainEntity: b.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(a) } })) }] : []),
      ]} />
      <article>
        <header className="border-b-2 border-night bg-gold">
          <Container className="max-w-4xl py-6 sm:py-10">
            <Breadcrumbs lang="en" items={[{ name: d.common.breadcrumbHome, href: "/en" }, { name: d.n1.navBlog, href: "/en/blog" }, ...(p.pillar ? [] : [{ name: c.name, href: `/en/blog/${c.pillar}` }]), { name: p.title }]} />
            <h1 className="mt-4 font-display text-[1.9rem] font-extrabold leading-[1.08] sm:text-5xl"><span aria-hidden>{p.emoji} </span>{p.title}</h1>
            <p className="mt-3 text-sm font-semibold">By the <Link href="/en/about" className="underline">Dalil editorial team</Link>. Checked <time dateTime={p.date}>{date}</time>. {Math.max(2, Math.round(p.words / 210))} min read.</p>
          </Container>
        </header>
        <Container className="max-w-4xl py-8 sm:py-10">
          <div id="short-answer" className="card bg-mango-soft p-5 text-lg font-medium leading-relaxed sm:p-6 sm:text-xl"><Rich t={b.short} /></div>
          {secure ? <SecurityNote lang="en" d={d} country={p.country} className="mt-6" /> : null}
          {heads.length > 2 ? (
            <nav aria-label="On this page" className="mt-6">
              <h2 className="font-bold">On this page</h2>
              <ul className="mt-1 grid gap-x-6 sm:grid-cols-2">{heads.map((h) => <li key={h}><a href={`#${idOf(h)}`} className="inline-flex min-h-10 items-center underline decoration-night/30 underline-offset-4">{h}</a></li>)}</ul>
            </nav>
          ) : null}
          <div className="mt-6 text-lg leading-[1.75]">
            {b.body.map((x, i) =>
              x.k === "h" ? <h2 key={i} id={idOf(x.v as string)} className="mb-3 mt-10 scroll-mt-24 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{x.v}</h2>
              : x.k === "p" ? <p key={i} className="my-4"><Rich t={x.v as string} /></p>
              : x.k === "ul" ? <ul key={i} className="my-4 grid list-disc gap-2 ps-6">{(x.v as string[]).map((v) => <li key={v}><Rich t={v} /></li>)}</ul>
              : x.k === "ol" ? <ol key={i} className="my-4 grid list-decimal gap-2 ps-6">{(x.v as string[]).map((v) => <li key={v}><Rich t={v} /></li>)}</ol>
              : <DataBlock key={i} spec={x.v as string} />)}
          </div>
          {mates.length ? (
            <section className="mt-12">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Everything in this guide</h2>
              <ul className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2">{mates.sort((a, z) => z.vol - a.vol).map((m) => <li key={m.slug} className="border-b border-night/10"><Link href={`/en/blog/${m.slug}`} className="flex min-h-12 items-center gap-2 py-2 font-semibold hover:underline"><span aria-hidden>{m.emoji}</span>{m.title}</Link></li>)}</ul>
            </section>
          ) : null}
          {b.faqs.length ? (
            <section className="mt-12">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Common questions</h2>
              <div className="mt-4 grid gap-5">{b.faqs.map(([q, a]) => <div key={q}><h3 className="text-lg font-bold">{q}</h3><p className="mt-1 text-lg leading-relaxed"><Rich t={a} /></p></div>)}</div>
            </section>
          ) : null}
          <aside className="card no-print mt-12 flex flex-col gap-4 bg-electric p-6 text-white sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-display text-2xl font-extrabold">Not sure where you fit?</p><p className="mt-1 font-medium">Answer a few questions and see matching universities in all six countries.</p></div>
            <Link href="/en/match" className="btn-pop inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-gold px-6 font-bold text-night">{d.common.startMatch}</Link>
          </aside>
          {b.sources.length ? (
            <section className="mt-10">
              <h2 className="font-bold">Sources</h2>
              <ul className="mt-2 grid gap-1 text-base">{b.sources.map(([l, u]) => <li key={u}><a href={u} target="_blank" rel="noopener nofollow" className="inline-flex min-h-10 items-center gap-1 underline">{l} <ExternalLink className="size-3.5 shrink-0" aria-hidden /></a></li>)}</ul>
              <p className="mt-2 text-sm text-muted">Rules and fees change. Check the official page before you pay or apply. <Link href="/en/contact" className="underline">Tell us if something is out of date</Link>.</p>
            </section>
          ) : null}
          <section className="mt-12">
            <h2 className="font-display text-2xl font-extrabold">Read next</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pillar && !p.pillar ? <li className="sm:col-span-2"><Link href={`/en/blog/${pillar.slug}`} className="card flex items-center gap-3 bg-gold p-4 text-lg font-extrabold"><span aria-hidden className="text-3xl">{pillar.emoji}</span>{pillar.title}</Link></li> : null}
              {rel.map((r) => <li key={r.slug}><Link href={`/en/blog/${r.slug}`} className="card flex h-full items-center gap-3 p-4 font-bold hover:bg-gold"><span aria-hidden className="text-2xl">{r.emoji}</span>{r.title}</Link></li>)}
            </ul>
            <ul className="mt-6 flex flex-wrap gap-2">{clusters.filter((x) => x.id !== c.id && x.pillar).map((x) => <li key={x.id}><Link href={`/en/blog/${x.pillar}`} className="inline-flex min-h-11 items-center rounded-full bg-sand-100 px-4 text-sm font-bold hover:bg-gold"><span aria-hidden>{x.emoji}</span>&nbsp;{x.name}</Link></li>)}</ul>
          </section>
        </Container>
      </article>
    </>
  );
}
