import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Search and answer engines are named so the intent is clear: they may read and cite everything public. */
const PRIVATE = ["/api/", "/*/portal", "/*/parents/report"];
const ENGINES = ["Googlebot", "Google-Extended", "Bingbot", "OAI-SearchBot", "GPTBot", "ChatGPT-User", "Claude-SearchBot", "ClaudeBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Applebot", "Applebot-Extended", "DuckAssistBot", "YandexBot", "Baiduspider", "Amazonbot", "meta-externalagent"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/api/programs/"], disallow: PRIVATE },
      { userAgent: ENGINES, allow: "/", disallow: PRIVATE },
    ],
    sitemap: [`${siteUrl}/sitemap.xml`, `${siteUrl}/sitemap-programmes.xml`],
    host: siteUrl,
  };
}
