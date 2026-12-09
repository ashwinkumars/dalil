import type { CountryGuide } from "./media-types";
import type { CountryId } from "./types";
import { careers } from "./careers";
import { keyFacts } from "./facts";
import { gccGuides } from "./country-guides-gcc";

/** UAE guide is assembled from Dalil's existing verified UAE data; the other five from the country research crawl. */
const uae: CountryGuide = {
  tagline: "The Gulf's most international study hub: 100+ licensed campuses, global branch universities and zero income tax.",
  why: [
    "Global universities in one place: the UK, Australia, the US, India, France and more have branch campuses here.",
    "Five UAE cities appear in Numbeo's top 10 safest cities in the world, as cited by the UAE Government.",
    "Graduates can stay up to 180 days after their studies to look for work.",
    "Top graduates can qualify for a 10-year Golden Visa.",
    "A fast-growing, diversified economy: around 80% of GDP is now non-oil.",
    "Short, direct flights to India, Pakistan, Europe, Africa and Asia.",
  ],
  visa: "Your university (or a parent living in the UAE) sponsors a student residence visa. You'll need a medical test and an Emirates ID; students can also get a permit for part-time work.",
  scholarships: [{ name: "University merit scholarships", conditions: "Most UAE universities offer merit discounts of 10%–100%. See the Scholarships tab for 300+ listed awards." }],
  postStudy: [
    { name: "180-day stay after graduation", conditions: "Stay in the UAE for up to 180 days after your studies end to look for a job." },
    ...careers.national.visas,
  ],
  cost: {
    city: "Dubai (other emirates are cheaper; see the cost calculator)",
    shared: "AED 2,200–3,800 per month",
    studio: "AED 4,500–7,500 per month",
    transport: "AED 175 per month (Nol student pass, all zones)",
    visaFees: "About AED 3,000 a year including Emirates ID and medical",
    insurance: "About AED 2,800 a year",
  },
  safety: "Abu Dhabi, Ajman, Ras Al Khaimah, Sharjah and Dubai are in Numbeo's top 10 safest cities (u.ae)",
  economy: { gdp: careers.national.gdpGrowth, population: careers.national.population, nonOil: careers.national.nonOilShare },
  vision: { name: "We the UAE 2031", year: "2031", goal: "Double GDP to AED 3 trillion and grow non-oil exports to AED 800 billion." },
  sectors: careers.national.sectors.map((s) => s.name),
  jobs: careers.national.jobs.filter((j) => j.salary).map((j) => ({ role: j.role, salary: j.salary, source: j.source })),
  life: "Cosmopolitan and safe, with residents from 200+ countries, beaches, deserts and mountains, and a huge events calendar. Public behaviour has clear rules that students learn quickly.",
  videos: careers.national.videos,
  sources: [keyFacts.safestCities.source, keyFacts.postStudyStayDays.source, keyFacts.goldenVisaTopGraduates.source, keyFacts.studentVisa.source, ...careers.national.sources.slice(0, 4)],
};

export const guides: Partial<Record<CountryId, CountryGuide>> = {
  AE: uae,
  ...gccGuides,
};
