// One-off: apply path overrides + new sections to dictionaries and re-serialise them.
import { readFileSync, writeFileSync } from "node:fs";
const langs = ["en", "ar", "hi", "ur", "ru", "zh", "fr"];
const set = (o: any, path: string, v: any) => {
  const ks = path.split(".");
  let cur = o;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = /^\d+$/.test(ks[i]) ? Number(ks[i]) : ks[i];
    if (cur[k] === undefined) throw new Error("bad path " + path);
    cur = cur[k];
  }
  const last = /^\d+$/.test(ks.at(-1)!) ? Number(ks.at(-1)) : ks.at(-1)!;
  if (cur[last] === undefined) throw new Error("missing " + path);
  cur[last] = v;
};
(async () => {
  const src = process.argv[2];
  for (const l of langs) {
    const mod = await import(`../src/i18n/dictionaries/${l}.ts`);
    const d = structuredClone(mod.default);
    const patch = JSON.parse(readFileSync(`${src}/${l}.json`, "utf8"));
    for (const [p, v] of Object.entries(patch.OV ?? {})) set(d, p, v);
    for (const [p, v] of Object.entries(patch.ADD ?? {})) { const ks = p.split("."); let c: any = d; for (const k of ks.slice(0, -1)) c = c[k]; c[ks.at(-1)!] = v; }
    for (const [sec, val] of Object.entries(patch.sections ?? {})) (d as any)[sec] = val;
    if (patch.V4) (d as any).v4 = patch.V4;
    const body = JSON.stringify(d, null, 2);
    const out =
      l === "en"
        ? `const en = ${body};\n\nexport default en;\nexport type Dict = typeof en;\n`
        : `import type { Dict } from "./en";\n\nconst ${l}: Dict = ${body};\n\nexport default ${l};\n`;
    writeFileSync(`src/i18n/dictionaries/${l}.ts`, out);
  }
  console.log("ok");
})();
