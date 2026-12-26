import type { Metadata } from "next";
import { htmlLang, locales, ogLocale, type Locale } from "@/i18n/config";
import { siteUrl } from "./site";

/** Build canonical + hreflang alternates for a path ("" for home, "/match" etc). */
export function alternates(lang: Locale, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[htmlLang[l]] = `${siteUrl}/${l}${path}`;
  languages["x-default"] = `${siteUrl}/en${path}`;
  return { canonical: `${siteUrl}/${lang}${path}`, languages };
}

export function pageMeta(opts: {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  siteName: string;
  noindex?: boolean;
  /** The route has its own opengraph-image file */
  ownImage?: boolean;
  /** Published in English only: no other language versions to point to */
  enOnly?: boolean;
  /** Articles: date in ISO form */
  published?: string;
}): Metadata {
  const url = `${siteUrl}/${opts.lang}${opts.path}`;
  // One brand mention, and only when the whole title still fits in a search result.
  const base = opts.title.replace(new RegExp(`\\s*[|·]\\s*${opts.siteName}$`), "");
  const title = base.includes(opts.siteName) || base.length > 56 ? base : `${base} | ${opts.siteName}`;
  const image = opts.ownImage ? {} : { images: [{ url: `${siteUrl}/${opts.lang}/opengraph-image`, width: 1200, height: 630 }] };
  return {
    title: { absolute: title },
    description: opts.description,
    alternates: opts.enOnly ? { canonical: url, languages: { en: url, "x-default": url } } : alternates(opts.lang, opts.path),
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      ...(opts.published ? { type: "article" as const, publishedTime: opts.published, modifiedTime: opts.published } : { type: "website" as const }),
      url,
      title: base,
      description: opts.description,
      ...image,
      siteName: opts.siteName,
      locale: ogLocale[opts.lang],
      alternateLocale: opts.enOnly ? undefined : locales.filter((l) => l !== opts.lang).map((l) => ogLocale[l]),
    },
    twitter: { card: "summary_large_image", title: base, description: opts.description, ...image },
  };
}
