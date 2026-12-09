import type { University } from "./types";
import { gccEnrich } from "./unis/gcc-enrich";

/** Merge fees/levels/subjects etc. crawled from each institution's own website onto the ministry list. */
export function applyGccDetails(list: University[]): University[] {
  return list.map((u) => {
    const e = gccEnrich[u.slug];
    return e ? { ...u, ...e, sources: [...u.sources, ...(e.sources ?? [])].filter((x, i, a) => a.indexOf(x) === i) } : u;
  });
}
