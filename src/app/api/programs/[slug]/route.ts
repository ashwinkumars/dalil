import { programmesOf } from "@/data/programmes";
import { uniBySlug, universities } from "@/data/universities";

export const dynamic = "force-static";
export const generateStaticParams = () => universities.map((u) => ({ slug: u.slug }));

/** Published programme names, for the application form's suggestions. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const full = programmesOf(slug).map((p) => p.n);
  return Response.json([...new Set(full.length ? full : (uniBySlug(slug)?.programs ?? []).map((p) => p.name))].slice(0, 500));
}
