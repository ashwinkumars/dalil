import Link from "next/link";
import type { Dict } from "@/i18n/dictionaries";
import type { CountryId, SubjectId } from "@/data/types";
import { pickPosts } from "@/content/blog";

/** Links from a page to the guides that go deeper on the same thing */
export function PostLinks({ d, title, n = 6, ...q }: { lang: string; d: Dict; title?: string; n?: number; country?: CountryId; city?: string; subject?: SubjectId; uni?: string; topics?: string[] }) {
  const list = pickPosts(q, n);
  if (!list.length) return null;
  return (
    <section>
      <h2 className="mb-4 font-display text-2xl font-extrabold">{title ?? d.n1.hmGuides}</h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => <li key={p.slug}><Link href={`/en/blog/${p.slug}`} hrefLang="en" lang="en" className="card flex h-full gap-3 p-4 font-bold leading-snug hover:bg-gold"><span aria-hidden className="text-2xl">{p.emoji}</span>{p.title}</Link></li>)}
      </ul>
    </section>
  );
}
