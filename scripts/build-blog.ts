/** Turns content/blog/*.txt into typed modules. Run: npx tsx scripts/build-blog.ts */
import fs from "node:fs";
import path from "node:path";

type Block = { k: "h" | "p" | "ul" | "ol" | "data"; v: string | string[] };
interface Post { slug: string; kw: string; vol: number; emoji: string; title: string; desc: string; short: string; cluster: string; pillar: boolean; country?: string; city?: string; subject?: string; uni?: string; topic: string; aud?: string; words: number; date: string; body: Block[]; faqs: [string, string][]; sources: [string, string][]; related: string[] }
const dir = path.join(process.cwd(), "content/blog");
const posts: Post[] = [];
const clusters: { id: string; name: string; emoji: string; pillar: string; intro: string }[] = [];
const err: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".txt")).sort()) {
  const [head, ...raw] = fs.readFileSync(path.join(dir, f), "utf8").split(/^=== /m);
  const h = head.match(/^# (.+?) \| (.+?) \| (.+?) \| (.+)$/m);
  if (h && !clusters.some((c) => c.id === h[1])) clusters.push({ id: h[1], name: h[2], emoji: h[3], intro: h[4], pillar: "" });
  const cid = h?.[1] ?? path.basename(f, ".txt").replace(/-\d+$/, "");
  const defaults = Object.fromEntries((head.match(/^M: (.+)$/m)?.[1] ?? "").split(/\s+/).filter(Boolean).map((x) => x.split("=")));
  raw.forEach((r) => {
    const lines = r.split("\n");
    const [slug, kw, vol, emoji] = lines[0].split("|").map((x) => x.trim());
    const p: Post = { slug, kw, vol: Number(vol), emoji: emoji || "📘", title: "", desc: "", short: "", cluster: cid, pillar: false, topic: defaults.topic ?? "study", country: defaults.c, words: 0, date: "2026-12-26", body: [], faqs: [], sources: [], related: [] };
    let q = "";
    for (const l0 of lines.slice(1)) {
      const l = l0.trim();
      if (!l) continue;
      const last = p.body[p.body.length - 1];
      if (l.startsWith("T: ")) p.title = l.slice(3);
      else if (l.startsWith("D: ")) p.desc = l.slice(3);
      else if (l.startsWith("A: ")) p.short = l.slice(3);
      else if (l.startsWith("M: ")) for (const kv of l.slice(3).split(/\s+/)) { const [k, v] = kv.split("="); if (k === "c") p.country = v || undefined; else if (k === "city") p.city = v; else if (k === "sub") p.subject = v; else if (k === "uni") p.uni = v; else if (k === "topic") p.topic = v; else if (k === "aud") p.aud = v; else if (k === "pillar") p.pillar = true; }
      else if (l.startsWith("S: ")) { const i = l.lastIndexOf("|"); p.sources.push([l.slice(3, i).trim(), l.slice(i + 1).trim()]); }
      else if (l.startsWith("R: ")) p.related = l.slice(3).split(",").map((x) => x.trim());
      else if (l.startsWith("?? ")) q = l.slice(3);
      else if (q) { p.faqs.push([q, l]); q = ""; }
      else if (l.startsWith("## ")) p.body.push({ k: "h", v: l.slice(3) });
      else if (/^\[\[.+\]\]$/.test(l)) p.body.push({ k: "data", v: l.slice(2, -2) });
      else if (l.startsWith("- ")) last?.k === "ul" ? (last.v as string[]).push(l.slice(2)) : p.body.push({ k: "ul", v: [l.slice(2)] });
      else if (/^\d+\. /.test(l)) last?.k === "ol" ? (last.v as string[]).push(l.replace(/^\d+\. /, "")) : p.body.push({ k: "ol", v: [l.replace(/^\d+\. /, "")] });
      else p.body.push({ k: "p", v: l });
    }
    if (p.pillar) clusters.find((c) => c.id === cid)!.pillar = slug;
    const text = [p.short, ...p.body.filter((b) => b.k !== "data").flatMap((b) => b.v), ...p.faqs.flat()].join(" ");
    p.words = text.split(/\s+/).length;
    if (!p.title || !p.desc || !p.short) err.push(`${slug}: missing T/D/A`);
    if (p.title.length > 68) err.push(`${slug}: title ${p.title.length}`);
    if (p.desc.length > 165) err.push(`${slug}: desc ${p.desc.length}`);
    posts.push(p);
  });
}
const by = new Map(posts.map((p) => [p.slug, p]));
if (by.size !== posts.length) err.push("duplicate slugs: " + posts.map((p) => p.slug).filter((s, i, a) => a.indexOf(s) !== i).join(", "));
for (const p of posts) {
  const all = JSON.stringify(p);
  for (const m of all.matchAll(/\]\(@([^)#]+)\)/g)) if (!by.has(m[1])) err.push(`${p.slug}: dead link @${m[1]}`);
  for (const r of p.related) if (!by.has(r)) err.push(`${p.slug}: dead related ${r}`);
}
const out = path.join(process.cwd(), "src/content");
const index = posts.map(({ body, faqs, sources, related, short, ...m }) => (void body, void faqs, void sources, void related, void short, m));
fs.writeFileSync(path.join(out, "posts-index.gen.json"), JSON.stringify({ clusters, posts: index }));
fs.writeFileSync(path.join(out, "posts-body.gen.json"), JSON.stringify(Object.fromEntries(posts.map((p) => [p.slug, { short: p.short, body: p.body, faqs: p.faqs, sources: p.sources, related: p.related }]))));
const w = posts.map((p) => p.words).sort((a, b) => a - b);
console.log(`${posts.length} posts, ${clusters.length} clusters, words min ${w[0]} median ${w[w.length >> 1]} total ${w.reduce((a, b) => a + b, 0)}; below 100/month: ${posts.filter((p) => !(p.vol >= 100)).map((p) => p.slug)}`);
if (err.length) { console.log(err.join("\n")); process.exitCode = 1; }
