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
}): Metadata {
  const url = `${siteUrl}/${opts.lang}${opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: alternates(opts.lang, opts.path),
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      url,
      title: opts.title,
      description: opts.description,
      siteName: opts.siteName,
      locale: ogLocale[opts.lang],
      alternateLocale: locales.filter((l) => l !== opts.lang).map((l) => ogLocale[l]),
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description },
  };
}
