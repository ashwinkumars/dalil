import sitemap from "@/app/sitemap";
import { INDEXNOW_KEY } from "@/lib/indexnow";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Weekly cron: tells Bing, Yandex and other IndexNow engines which pages exist. Bing's index also feeds several AI assistants. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("Not found", { status: 404 });
  const urls = sitemap().map((u) => u.url);
  const results: number[] = [];
  for (let i = 0; i < urls.length; i += 9000) {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(siteUrl).host, key: INDEXNOW_KEY, keyLocation: `${siteUrl}/${INDEXNOW_KEY}.txt`, urlList: urls.slice(i, i + 9000) }),
    });
    results.push(r.status);
  }
  return Response.json({ sent: urls.length, results });
}
