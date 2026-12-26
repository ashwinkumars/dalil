import type { CountryId, SubjectId } from "@/data/types";
import raw from "./posts-index.gen.json";

export interface PostMeta { slug: string; kw: string; vol: number; emoji: string; title: string; desc: string; cluster: string; pillar: boolean; country?: CountryId; city?: string; subject?: SubjectId; uni?: string; topic: string; aud?: string; words: number; date: string }
export interface Cluster { id: string; name: string; emoji: string; pillar: string; intro: string }
const data = raw as unknown as { clusters: Cluster[]; posts: PostMeta[] };
export const posts = data.posts;
export const clusters = data.clusters;
export const postBySlug = (s: string) => posts.find((p) => p.slug === s);
export const clusterOf = (p: PostMeta) => clusters.find((c) => c.id === p.cluster)!;

/** Guides that match a page best: same university, then city, subject, country and topic */
export function pickPosts(q: { country?: CountryId; city?: string; subject?: SubjectId; uni?: string; topics?: string[] }, n = 6): PostMeta[] {
  const score = (p: PostMeta) =>
    (q.uni && p.uni === q.uni ? 60 : 0) + (q.city && p.city === q.city ? 20 : 0) + (q.subject && p.subject === q.subject ? 25 : 0) +
    (q.country && p.country === q.country ? 6 : 0) + (q.topics?.includes(p.topic) ? 8 : 0);
  const min = q.uni ? 60 : q.subject ? 25 : q.city ? 8 : q.country ? 6 : 1;
  return posts.map((p) => ({ p, s: score(p) })).filter((x) => x.s >= min && (!q.country || !x.p.country || x.p.country === q.country)).sort((a, b) => b.s - a.s || b.p.vol - a.p.vol).slice(0, n).map((x) => x.p);
}
/** The other guides of the cluster nearest to this one */
export function siblings(p: PostMeta, n = 8): PostMeta[] {
  const s = (x: PostMeta) => (x.uni && x.uni === p.uni ? 9 : 0) + (x.subject && x.subject === p.subject ? 6 : 0) + (x.topic === p.topic ? 4 : 0) + (x.city && x.city === p.city ? 3 : 0) + (x.country === p.country ? 3 : 0) + (x.cluster === p.cluster ? 5 : 0);
  return posts.filter((x) => x.slug !== p.slug).map((x) => ({ x, v: s(x) })).sort((a, b) => b.v - a.v || b.x.vol - a.x.vol).slice(0, n).map((y) => y.x);
}
