import { posts } from "@/content/blog";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function GET() {
  const items = posts.map((p) => `<item><title>${x(p.title)}</title><link>${siteUrl}/en/blog/${p.slug}</link><guid>${siteUrl}/en/blog/${p.slug}</guid><description>${x(p.desc)}</description><pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Dalil guides</title><link>${siteUrl}/en/blog</link><description>Studying in the Gulf: universities, fees, visas, jobs and life</description><language>en</language>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
