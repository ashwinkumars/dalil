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
