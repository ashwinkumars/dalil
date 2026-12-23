/** The four most popular English-speaking destinations. Every figure is from the linked official page, checked 23 December 2026. */
export type Big4Id = "GB" | "US" | "CA" | "AU";
export interface Big4 {
  id: Big4Id;
  cur: string;
  /** Local currency per 1 AED is taken from the live rates; amounts below are local */
  tuition: { lo: number; hi: number; note: string; src: string };
  living: { v: number; note: string; src: string };
  visa: { v: number; note: string; src: string };
  stay: { note: string; src: string };
  work: { note: string; src: string };
}
export const big4: Big4[] = [
  {
    id: "GB",
    cur: "GBP",
    tuition: { lo: 11400, hi: 38000, note: "International undergraduate, per year (British Council)", src: "https://study-uk.britishcouncil.org/moving-uk/cost-studying" },
    living: { v: 10827, note: "What you must show for 9 months outside London. London: £14,130", src: "https://www.gov.uk/student-visa/money" },
    visa: { v: 1334, note: "£558 visa plus £776 health surcharge for each year", src: "https://www.gov.uk/student-visa" },
    stay: { note: "Graduate visa: 18 months if you apply from 1 January 2027 (2 years before that). 3 years after a PhD.", src: "https://www.gov.uk/graduate-visa" },
    work: { note: "Usually up to 20 hours a week in term time", src: "https://www.gov.uk/student-visa" },
  },
  {
    id: "US",
    cur: "USD",
    tuition: { lo: 31880, hi: 45000, note: "Average sticker price 2025–26: public out-of-state to private (College Board)", src: "https://research.collegeboard.org/trends/college-pricing" },
    living: { v: 13900, note: "Average housing and food at a four-year public college, 2025–26", src: "https://research.collegeboard.org/trends/college-pricing" },
    visa: { v: 785, note: "$185 visa, $350 SEVIS and the new $250 visa integrity fee, which consulates began charging in 2026", src: "https://www.bu.edu/isso/2026/05/19/visa-integrity-fee/" },
    stay: { note: "OPT: 12 months of work, plus 24 more for eligible STEM degrees.", src: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt" },
    work: { note: "On campus, up to 20 hours a week in term time", src: "https://studyinthestates.dhs.gov/students/work/working-in-the-united-states" },
  },
  {
    id: "CA",
    cur: "CAD",
    tuition: { lo: 24693, hi: 42062, note: "Average international fees 2026/27: graduate to undergraduate (Statistics Canada)", src: "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3710004501" },
    living: { v: 23448, note: "Funds a single student must show for a year, without tuition (outside Quebec)", src: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html" },
    visa: { v: 150, note: "Study permit fee. Fingerprints and photo cost extra", src: "https://ircc.canada.ca/english/information/fees/fees.asp" },
    stay: { note: "Post-graduation work permit of 8 months to 3 years, depending on your programme. Some courses must be on an eligible list.", src: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/eligibility.html" },
    work: { note: "Off campus, up to 24 hours a week in term time", src: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/work-off-campus.html" },
  },
  {
    id: "AU",
    cur: "AUD",
    tuition: { lo: 30000, hi: 60000, note: "Typical international undergraduate range, per year (Hotcourses, 2026)", src: "https://www.hotcoursesabroad.com/study-in-australia/student-finances/tuition-fees-in-australia/" },
    living: { v: 29710, note: "Funds a single student must show for a year, without tuition", src: "https://immi.homeaffairs.gov.au/news-media/archive/article?itemId=1196" },
    visa: { v: 2500, note: "Student visa (subclass 500), from", src: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500" },
    stay: { note: "Temporary Graduate visa: 2 years after a bachelor's or taught master's, 3 after a research degree. The visa itself costs from AUD 5,750.", src: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-graduate-485/post-higher-education-work" },
    work: { note: "Up to 48 hours a fortnight in term time", src: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500" },
  },
];
/** What the Gulf side says about working and staying on, one line each */
export const gulfStay: Record<string, { stay: string; work: string }> = {
  AE: { stay: "180 days to look for work after your studies. Top graduates can qualify for a 10-year Golden Visa.", work: "Part-time with a permit" },
  SA: { stay: "No automatic post-study visa: an employer must sponsor you.", work: "Only with approval; check with the university" },
  QA: { stay: "No automatic post-study visa: an employer must sponsor you.", work: "Mostly on campus" },
  OM: { stay: "No automatic post-study visa: an employer must sponsor you.", work: "Not on a student visa, outside approved placements" },
  BH: { stay: "No automatic post-study visa: an employer must sponsor you.", work: "Not on a student visa" },
  KW: { stay: "No automatic post-study visa: an employer must sponsor you.", work: "Mostly on campus" },
};
