import type { MetadataRoute } from "next";
import { locales, htmlLang } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { universities } from "@/data/universities";
import { emirates } from "@/data/emirates";
import { gulf } from "@/data/countries-gcc";
import { studyCombos } from "@/lib/study";
import { pairs } from "@/lib/versus";
import { loans } from "@/data/loans";
import { countries } from "@/data/countries";
import { cities } from "@/data/cities";
import { posts } from "@/content/blog";
import { programmesOf } from "@/data/programmes";
import { DATA_CHECKED } from "@/data/updated";

const SUBJECTS = ["business", "engineering", "computing", "health", "medicine", "law", "design", "media", "hospitality", "education", "science", "humanities", "architecture", "aviation"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date(DATA_CHECKED);
  const paths: { path: string; priority: number; freq: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/match", priority: 0.9, freq: "monthly" },
    { path: "/universities", priority: 0.9, freq: "weekly" },
    { path: "/programmes", priority: 0.9, freq: "weekly" },
    ...universities.filter((u) => programmesOf(u.slug).length > 3).map((u) => ({ path: `/universities/${u.slug}/programmes`, priority: 0.8, freq: "monthly" as const })),
    { path: "/cost-calculator", priority: 0.8, freq: "monthly" },
    { path: "/parents", priority: 0.8, freq: "monthly" },
    { path: "/deadlines", priority: 0.7, freq: "weekly" },
    { path: "/virtual-tours", priority: 0.8, freq: "weekly" },
    { path: "/scholarships", priority: 0.8, freq: "weekly" },
    { path: "/careers", priority: 0.8, freq: "monthly" },
    { path: "/countries", priority: 0.9, freq: "monthly" },
    ...gulf.map((g) => ({ path: `/countries/${g.slug}`, priority: 0.9, freq: "monthly" as const })),
    { path: "/compare", priority: 0.7, freq: "monthly" },
    ...gulf.map((g) => ({ path: `/careers/${g.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...gulf.map((g) => ({ path: `/parents/${g.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...studyCombos().map((c) => ({ path: `/study/${c.country.slug}/${c.subject}`, priority: 0.8, freq: "monthly" as const })),
    { path: "/apply", priority: 0.9, freq: "monthly" },
    { path: "/checklist", priority: 0.8, freq: "monthly" },
    { path: "/student-loans", priority: 0.8, freq: "monthly" },
    { path: "/edu-tourism", priority: 0.9, freq: "monthly" },
    { path: "/privacy", priority: 0.2, freq: "monthly" },
    ...loans.map((l) => ({ path: `/student-loans/${countries.find((c) => c.iso === l.iso)!.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...gulf.flatMap((g) => [`/scholarships/${g.slug}`, `/cost/${g.slug}`].map((path) => ({ path, priority: 0.8, freq: "monthly" as const }))),
    ...pairs().map((x) => ({ path: `/compare/${x.slug}`, priority: 0.7, freq: "monthly" as const })),
    { path: "/rankings", priority: 0.9, freq: "monthly" },
    ...gulf.map((g) => ({ path: `/rankings/${g.slug}`, priority: 0.8, freq: "monthly" as const })),
    { path: "/subjects", priority: 0.9, freq: "monthly" },
    { path: "/life", priority: 0.9, freq: "monthly" },
    ...gulf.map((g) => ({ path: `/life/${g.slug}`, priority: 0.7, freq: "monthly" as const })),
    ...cities.map((c) => ({ path: `/life/${c.id}`, priority: 0.7, freq: "monthly" as const })),
    { path: "/faq", priority: 0.9, freq: "weekly" },
    { path: "/alumni", priority: 0.6, freq: "weekly" },
    { path: "/for-universities", priority: 0.4, freq: "monthly" },
    { path: "/about", priority: 0.4, freq: "monthly" },
    { path: "/contact", priority: 0.4, freq: "monthly" },
    ...universities.map((u) => ({ path: `/universities/${u.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...emirates.map((e) => ({ path: `/emirates/${e.id}`, priority: 0.7, freq: "monthly" as const })),
    ...SUBJECTS.map((s) => ({ path: `/subjects/${s}`, priority: 0.7, freq: "monthly" as const })),
  ];
  // Guides exist in English only
  const guides = [{ url: `${siteUrl}/en/blog`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.9 }, ...posts.map((p) => ({ url: `${siteUrl}/en/blog/${p.slug}`, lastModified: new Date(p.date), changeFrequency: "monthly" as const, priority: p.pillar ? 0.9 : 0.7 }))];
  return [...guides, ...paths.flatMap(({ path, priority, freq }) =>
    locales.map((l) => ({
      url: `${siteUrl}/${l}${path}`,
      lastModified: now,
      changeFrequency: freq,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((x) => [htmlLang[x], `${siteUrl}/${x}${path}`])) },
    })),
  )];
}
