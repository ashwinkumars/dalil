/** content/faq.txt -> src/content/faq.gen.json. Run: npx tsx scripts/build-faq.ts */
import fs from "node:fs";
const posts = JSON.parse(fs.readFileSync("src/content/posts-index.gen.json", "utf8")).posts.map((p: { slug: string }) => p.slug);
const rows = fs.readFileSync("content/faq.txt", "utf8").split("\n").filter((l) => l && !l.startsWith("#")).map((l) => {
  const [cat, c, who, q, a, link] = l.split("|").map((x) => x.trim());
  if (link.startsWith("@") && !posts.includes(link.slice(1))) throw new Error("dead link " + link);
  return { cat, c: c === "*" ? [] : c.split(","), who, q, a, link };
});
if (new Set(rows.map((r) => r.q)).size !== rows.length) throw new Error("duplicate question");
fs.writeFileSync("src/content/faq.gen.json", JSON.stringify(rows));
console.log(rows.length);
