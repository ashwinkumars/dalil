import { searchProgrammes } from "@/data/programmes";

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const g = (k: string, n = 60) => (q.get(k) ?? "").slice(0, n) || undefined;
  const from = Math.min(Math.max(Number(q.get("from")) || 0, 0), 5000);
  return Response.json(searchProgrammes({ q: g("q", 80), c: g("c", 2), g: g("g", 3), s: g("s", 20), from }), { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
