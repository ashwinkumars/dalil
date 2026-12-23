import { uniBySlug, universities } from "@/data/universities";

export const dynamic = "force-static";
export const generateStaticParams = () => universities.map((u) => ({ slug: u.slug }));

/** Published programme names, for the application form's suggestions. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const u = uniBySlug((await params).slug);
  return Response.json([...new Set((u?.programs ?? []).map((p) => p.name))].slice(0, 400));
}
