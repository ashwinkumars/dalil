export type VideoKind = "campus_tour" | "student_testimonial" | "alumni_story" | "overview";
export type Platform = "youtube" | "instagram" | "linkedin";

export interface MediaItem {
  platform: Platform;
  url: string;
  title?: string;
  kind: VideoKind;
}

/** Official media for a university, collected only from its own website and official social channels */
export interface UniMedia {
  logo?: string;
  hero?: string;
  tour?: string;
  youtube?: string;
  instagram?: string;
  linkedin?: string;
  tiktok?: string;
  items?: MediaItem[];
}

export interface RankEntry {
  /** Rank or band as published, e.g. "202" or "601-650" */
  rank: string;
  /** Position among UAE institutions in the same table */
  uae?: number;
}

export interface UniRankings {
  qsWorld?: RankEntry;
  qsArab?: RankEntry;
  theWorld?: RankEntry;
  theArab?: RankEntry;
  arwu?: RankEntry;
}

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : null;
}
export function instagramPath(url: string): string | null {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  return m ? `${m[1]}/${m[2]}` : null;
}
export function linkedinUrn(url: string): string | null {
  const m = url.match(/(urn:li:(?:activity|ugcPost|share):\d+)/) || url.match(/activity[-:](\d{10,})/);
  if (!m) return null;
  return m[1].startsWith("urn:") ? m[1] : `urn:li:activity:${m[1]}`;
}

export interface Scholarship {
  name: string;
  value?: string;
  eligibility?: string;
  level?: string;
  url?: string;
}

/** Crawled from each university's official website (Dec 2026). English-language source text. */
export interface UniDetails {
  usp: string[];
  scholarships: Scholarship[];
  scholarshipsUrl?: string;
  faqs: { q: string; a: string }[];
  brochure?: string;
  openDays: { title: string; date?: string; format?: string; url?: string }[];
  openDayUrl?: string;
  life?: { summary?: string; highlights: string[]; housing?: string };
  sources: string[];
}

export interface Video {
  url: string;
  title?: string;
  channel?: string;
}

export interface EmirateCareers {
  tagline: string;
  usp: string[];
  economy: string;
  sectors: string[];
  zones: string[];
  strategy?: string;
  lifestyle?: string;
  video?: Video;
  sources: string[];
}

export interface CareersData {
  national: {
    gdpGrowth?: string;
    nonOilShare?: string;
    population?: string;
    workforce: string[];
    goals: { name: string; description: string; year?: string }[];
    sectors: { name: string; why: string }[];
    jobs: { role: string; sector?: string; salary?: string; source?: string }[];
    visas: { name: string; conditions: string }[];
    videos: Video[];
    sources: string[];
  };
  emirates: Partial<Record<string, EmirateCareers>>;
}

export interface CountryGuide {
  tagline: string;
  why: string[];
  visa?: string;
  scholarships: { name: string; conditions?: string; url?: string }[];
  postStudy: { name: string; conditions: string }[];
  cost: { city?: string; shared?: string; studio?: string; transport?: string; visaFees?: string; insurance?: string };
  safety?: string;
  economy: { gdp?: string; population?: string; nonOil?: string };
  vision: { name?: string; year?: string; goal?: string };
  sectors: string[];
  jobs: { role: string; salary?: string; source?: string }[];
  life?: string;
  videos: Video[];
  sources: string[];
}
