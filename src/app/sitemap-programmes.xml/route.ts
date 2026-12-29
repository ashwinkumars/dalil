import { htmlLang, locales } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { allProgrammes, isRich } from "@/data/programmes";

export const dynamic = "force-static";

/** One entry per programme page that carries facts of its own; thin pages stay out of search engines. */
export function GET() {
  const rows = allProgrammes.filter((r) => isRich(r.p)).flatMap(({ p, u }) => {
    const path = `/universities/${u.slug}/programmes/${encodeURIComponent(p.id)}`;
    const alt = locales.map((l) => `<xhtml:link rel="alternate" hreflang="${htmlLang[l]}" href="${siteUrl}/${l}${path}"/>`).join("");
    return locales.map((l) => `<url><loc>${siteUrl}/${l}${path}</loc>${p.d ? `<lastmod>${p.d}</lastmod>` : ""}${alt}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join("\n")}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
