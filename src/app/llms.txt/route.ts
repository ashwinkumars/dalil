import { universities } from "@/data/universities";
import { gulf, cOf, curOf } from "@/data/countries-gcc";
import { countryName, countries } from "@/data/countries";
import { loans } from "@/data/loans";
import { pairs } from "@/lib/versus";
import { feeStats, local, yearCost } from "@/lib/big4";
import { clusters, posts } from "@/content/blog";
import { cities } from "@/data/cities";
import { programmeStats, programmesOf } from "@/data/programmes";
import { DATA_CHECKED } from "@/data/updated";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** A plain-text map of the site for assistants. Google says it doesn't use this file; other tools may. */
export function GET() {
  const l = (p: string) => `${siteUrl}/en${p}`;
  const out = [
    "# Dalil",
    "",
    `> Free, neutral guide to ${universities.length} licensed universities in the UAE, Saudi Arabia, Qatar, Oman, Bahrain and Kuwait, in 7 languages. No ads and no paid rankings. Built by Ubrik, an education marketing agency whose clients have included some listed universities. Data checked ${DATA_CHECKED} against regulators and university websites.`,
    "",
    "## Tools",
    `- [Find my match](${l("/match")}): matches a student by grades, budget, subject and life`,
    `- [Programme finder](${l("/programmes")}): ${programmeStats.n.toLocaleString("en")} degree and professional programmes at ${programmeStats.u} universities, read from the universities' own pages`,
    `- [Apply](${l("/apply")}): one application form for many universities`,
    `- [Checklist](${l("/checklist")}): documents and steps by country, university, level and subject`,
    `- [Compare](${l("/compare")}): up to three universities side by side`,
    `- [Cost calculator](${l("/cost-calculator")})`,
    `- [Deadlines](${l("/deadlines")})`,
    `- [Scholarships](${l("/scholarships")})`,
    `- [Full data as JSON](${siteUrl}/data/universities.json)`,
    "",
    "## Countries",
    ...gulf.flatMap((g) => {
      const s = feeStats(g.id);
      const y = yearCost(g.id);
      const m = (a: number) => `${local(g.id, a).cur} ${local(g.id, a).n.toLocaleString("en")}`;
      const n = countryName(g.id, "en");
      return [
        `- [Study in ${n}](${l(`/countries/${g.slug}`)}): ${universities.filter((u) => cOf(u) === g.id).length} universities.${s ? ` Published bachelor's tuition from ${m(s.min)} to ${m(s.max)} a year (${s.n} universities publish it).` : ""} Living costs about ${m(y.living)} a year for one student in ${y.city}.`,
        `  - [Cost](${l(`/cost/${g.slug}`)}), [scholarships](${l(`/scholarships/${g.slug}`)}), [careers](${l(`/careers/${g.slug}`)}), [parents](${l(`/parents/${g.slug}`)})`,
      ];
    }),
    "",
    "## Rankings, subjects, cities and questions",
    `- [Rankings](${l("/rankings")}): QS, THE and ShanghaiRanking positions, by country`,
    `- [Subject guides](${l("/subjects")}): scope, entry, careers, pay and universities for 14 subjects`,
    `- [City life](${l("/life")}): ${cities.map((c) => c.name.en).join(", ")}`,
    `- [FAQs](${l("/faq")}): answers for students and parents by topic and country`,
    `- [Is it safe to study in the Gulf?](${l("/blog/is-it-safe-to-study-in-the-gulf")}): travel advice for all six countries, dated`,
    "",
    "## Guides",
    ...clusters.flatMap((c) => [`### ${c.name}`, ...posts.filter((p) => p.cluster === c.id).map((p) => `- [${p.title}](${l(`/blog/${p.slug}`)}): ${p.desc}`)]),
    "",
    "## Student loans by home country",
    ...loans.map((x) => `- [${countryName(x.iso, "en")}](${l(`/student-loans/${countries.find((c) => c.iso === x.iso)!.slug}`)}): ${x.summary}`),
    "",
    "## Comparisons",
    ...pairs().map((p) => `- [${[p.a, p.b].map((s) => (s.kind === "uni" ? s.u.name : countryName(s.id, "en"))).join(" vs ")}](${l(`/compare/${p.slug}`)})`),
    "",
    "## Universities",
    ...universities.map((u) => {
      const f = u.fees?.bachelor;
      return `- [${u.name}](${l(`/universities/${u.slug}`)}): ${u.city}, ${countryName(cOf(u), "en")}${f ? `; bachelor's from ${curOf(u)} ${f[0].toLocaleString("en")} a year` : ""}`;
    }),
  ];
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
