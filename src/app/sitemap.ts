import type { MetadataRoute } from "next";
import { locales, htmlLang } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { universities } from "@/data/universities";
import { emirates } from "@/data/emirates";
import { hubCountries } from "@/data/countries";
import { gulf } from "@/data/countries-gcc";
import { studyCombos } from "@/lib/study";

const SUBJECTS = ["business", "engineering", "computing", "health", "medicine", "law", "design", "media", "hospitality", "education", "science", "humanities", "architecture", "aviation"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths: { path: string; priority: number; freq: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/match", priority: 0.9, freq: "monthly" },
    { path: "/universities", priority: 0.9, freq: "weekly" },
    { path: "/recognition", priority: 0.9, freq: "monthly" },
    { path: "/cost-calculator", priority: 0.8, freq: "monthly" },
    { path: "/parents", priority: 0.8, freq: "monthly" },
    { path: "/professionals", priority: 0.8, freq: "monthly" },
    { path: "/deadlines", priority: 0.7, freq: "weekly" },
    { path: "/virtual-tours", priority: 0.8, freq: "weekly" },
    { path: "/scholarships", priority: 0.8, freq: "weekly" },
    { path: "/careers", priority: 0.8, freq: "monthly" },
    { path: "/countries", priority: 0.9, freq: "monthly" },
    ...gulf.map((g) => ({ path: `/countries/${g.slug}`, priority: 0.9, freq: "monthly" as const })),
    ...studyCombos().map((c) => ({ path: `/study/${c.country.slug}/${c.subject}`, priority: 0.8, freq: "monthly" as const })),
    { path: "/about", priority: 0.4, freq: "monthly" },
    { path: "/contact", priority: 0.4, freq: "monthly" },
    ...universities.map((u) => ({ path: `/universities/${u.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...emirates.map((e) => ({ path: `/emirates/${e.id}`, priority: 0.7, freq: "monthly" as const })),
    ...hubCountries.map((c) => ({ path: `/study-from/${c.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...SUBJECTS.map((s) => ({ path: `/subjects/${s}`, priority: 0.7, freq: "monthly" as const })),
  ];
  return paths.flatMap(({ path, priority, freq }) =>
    locales.map((l) => ({
      url: `${siteUrl}/${l}${path}`,
      lastModified: now,
      changeFrequency: freq,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((x) => [htmlLang[x], `${siteUrl}/${x}${path}`])) },
    })),
  );
}
