import { universities } from "@/data/universities";
import { cOf, curOf } from "@/data/countries-gcc";
import { rankings } from "@/data/rankings";
import { DATA_CHECKED } from "@/data/updated";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      source: siteUrl,
      checked: DATA_CHECKED,
      note: "Collected from regulators and university websites. Missing values are not published. Please link to the university's page on Dalil when you use a figure.",
      universities: universities.map((u) => ({
        name: u.name, short: u.shortName, city: u.city, country: cOf(u), type: u.type, homeCountry: u.homeCountry, website: u.website, page: `${siteUrl}/en/universities/${u.slug}`,
        levels: u.levels, subjects: u.subjects, currency: curOf(u), tuitionPerYear: u.fees, ieltsMin: u.req?.ielts, startMonths: u.startMonths, gender: u.gender,
        qsWorld: rankings[u.slug]?.qsWorld?.rank, theWorld: rankings[u.slug]?.theWorld?.rank, qsArab: rankings[u.slug]?.qsArab?.rank, deadlines: u.admissions?.windows, sources: u.sources,
      })),
    },
    { headers: { "X-Robots-Tag": "noindex" } },
  );
}
