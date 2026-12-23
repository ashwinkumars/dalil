import type { Level, University } from "./types";
import { gccEnrich } from "./unis/gcc-enrich";

/** Yearly tuition read from the linked official page (Dec 2026), in the local currency. */
const feesFound: Record<string, { fees: University["fees"]; src: string }> = {
  "al-rayyan-international-university-college": { fees: { bachelor: [40000, 80000], diploma: [36000, 36000] }, src: "https://ariu.edu.qa/tuition-fee/" },
  "bahrain-institute-of-banking-and-finance": { fees: { bachelor: [4000, 4000] }, src: "https://www.bibf.com/academics/wp-content/uploads/2024/07/UoL-Brochure.pdf" },
  "inaya-medical-college": { fees: { bachelor: [55000, 55000] }, src: "https://inaya.edu.sa/assets/docs/finance/financial-charter-bs-programs.pdf" },
  "vision-college-of-dentistry-and-nursing-jeddah": { fees: { bachelor: [70000, 70000] }, src: "https://vision.edu.sa/tuitionfeerules/jed_en.pdf" },
};

/** Merge fees/subjects etc. crawled from each institution's own website onto the ministry list. Levels are the union of both sources. */
export function applyGccDetails(list: University[]): University[] {
  return list.map((u) => {
    const f = feesFound[u.slug];
    const e = gccEnrich[u.slug] ?? (f ? {} : undefined);
    if (!e) return u;
    return {
      ...u,
      ...e,
      fees: e.fees ?? f?.fees,
      levels: [...new Set<Level>([...u.levels, ...(e.levels ?? [])])],
      sources: [...new Set([...u.sources, ...(e.sources ?? []), ...(f ? [f.src] : [])])],
    };
  });
}
