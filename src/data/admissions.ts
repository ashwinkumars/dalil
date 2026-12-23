import type { Admissions, AdmissionWindow, EntryReq } from "./types";

/** Published admission windows for upcoming intakes. Every date is from the linked official page, read 23 Dec 2026. Nothing here is estimated. */
const w = (term: string, month: number, year: number, x: Partial<AdmissionWindow> = {}): AdmissionWindow => ({ term, month, year, ...x });
const UG = ["bachelor"] as AdmissionWindow["levels"];
const PG = ["master", "phd"] as AdmissionWindow["levels"];

export const admissions: Record<string, Admissions> = {
  "king-abdullah-university-of-science-and-technology": {
    url: "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines",
    windows: [w("Fall 2027", 8, 2027, { levels: PG, opens: "2026-09-28", closes: "2027-01-03", starts: "2027-08-29" })],
  },
  "king-fahd-university-of-petroleum-and-minerals": {
    url: "https://admissions.kfupm.edu.sa/en",
    windows: [
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Primary admission track", opens: "2027-01-10" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "SAT track", opens: "2027-02-01" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Olympiad track", opens: "2027-05-01" }),
    ],
  },
  "prince-mohammad-bin-fahd-university": {
    url: "https://pmu.edu.sa/apply",
    windows: [w("Spring 2027", 1, 2027, { levels: PG, closes: "2026-12-10", starts: "2027-01-17" })],
  },
  "university-of-doha-for-science-and-technology": {
    url: "https://www.udst.edu.qa/admissions/how-apply/application-deadlines",
    windows: [
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Applicants living outside Qatar", opens: "2026-10-15", closes: "2027-02-28" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Applicants living in Qatar", opens: "2026-10-15", closes: "2027-04-30" }),
    ],
  },
  "georgetown-university-in-qatar": {
    url: "https://guq.qatar.georgetown.edu/?p=117516",
    windows: [w("Fall 2027", 8, 2027, { levels: UG, opens: "2026-08-01", closes: "2027-01-15", starts: "2027-08-15" })],
  },
  "carnegie-mellon-university-in-qatar": {
    url: "https://www.qatar.cmu.edu/admission/",
    windows: [w("Fall 2027", 8, 2027, { levels: UG, opens: "2026-09-01", closes: "2027-01-15" })],
  },
  "northwestern-university-in-qatar": {
    url: "https://www.qatar.northwestern.edu/admissions/undergraduate/application.html",
    windows: [w("Fall 2027", 8, 2027, { levels: UG, closes: "2027-01-15" })],
  },
  "weill-cornell-medicine-qatar": {
    url: "https://qatar-weill.cornell.edu/admissions/medical-program/six-year-medical-program/procedure",
    windows: [
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Six-year medical programme", closes: "2027-01-15" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Four-year medical curriculum", closes: "2026-12-15" }),
    ],
  },
  "qatar-university": {
    url: "https://www.qu.edu.qa/sites/en_US/students/admission/undergraduate/application-timeline",
    windows: [w("Spring 2027", 1, 2027, { levels: UG, programs: "Transfer and second degree", opens: "2026-10-25", closes: "2026-11-04", starts: "2027-01-17" })],
  },
  "a-sharqiyah-university": {
    url: "https://eportal.asu.edu.om/Registration/Calendar/Print?year=2026-2027&track=college&lang=en",
    windows: [w("Spring 2027", 2, 2027, { starts: "2027-02-07" }), w("Fall 2027", 9, 2027, { starts: "2027-09-12" })],
  },
  "german-university-of-technology-in-oman": {
    url: "https://www.gutech.edu.om/wp-content/uploads/2026/09/University-Calendar-for-the-Academic-Year-2.pdf",
    windows: [w("Spring 2027", 2, 2027, { starts: "2027-02-14" }), w("Fall 2027", 9, 2027, { starts: "2027-09-12" })],
  },
  "middle-east-college": {
    url: "https://portal.mec.edu.om/files/itemFiles/ACAD_CAL_1126_260903072841353_PQP%20Calendar_AY%202026-27.pdf",
    windows: [w("Spring 2027", 2, 2027, { programs: "Postgraduate Qualifying Programme", opens: "2026-10-25", starts: "2027-02-16" })],
  },
  "alfaisal-university": {
    url: "https://admissions.alfaisal.edu/en/storage/app/media/pdf/Academic-Calendar-2026-2027.pdf",
    windows: [w("Spring 2027", 1, 2027, { closes: "2027-01-11" })],
  },
  "abu-dhabi-polytechnic": {
    url: "https://adpoly.ac.ae/wp-content/uploads/2026/06/Academic-Calendar-2026-2027.pdf",
    windows: [w("Spring 2027", 1, 2027, { opens: "2026-10-19", closes: "2026-12-11" })],
  },
  "american-university-in-the-emirates": {
    url: "https://aue.ae/wp-content/uploads/2026/07/AY-Weekday-1.pdf",
    windows: [
      w("Spring 2027", 1, 2027, { opens: "2026-10-26", closes: "2027-01-03" }),
      w("Summer 2027", 5, 2027, { opens: "2027-03-01", closes: "2027-05-23" }),
      w("Fall 2027", 8, 2027, { opens: "2027-03-01" }),
    ],
  },
  "american-university-of-sharjah": {
    url: "https://www.aus.edu/admissions/bachelors-degrees/your-application-timeline-for-fall",
    windows: [
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Period one", opens: "2026-10-26", closes: "2027-01-07" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Period two", opens: "2027-01-08", closes: "2027-03-18" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Period three", opens: "2027-03-19", closes: "2027-05-20" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Late applicants", opens: "2027-05-21", closes: "2027-06-24" }),
    ],
  },
  "dubai-medical-university": {
    url: "https://dmu.ae/home/college-of-medicine/md6-important-dates/",
    windows: [w("Fall 2027", 9, 2027, { levels: UG, programs: "Doctor of Medicine (MD 6)", opens: "2027-01-07", closes: "2027-08-06" })],
  },
  "hult-dubai": {
    url: "https://www.hult.edu/undergraduate/admissions/",
    windows: [w("September 2027", 9, 2027, { levels: UG, closes: "2027-03-01" })],
  },
  "insead-abu-dhabi": {
    url: "https://www.insead.edu/master-programmes/global-executive-mba/admissions",
    windows: [w("October 2027", 10, 2027, { levels: ["mba"], programs: "Global Executive MBA, Middle East section (final round)", closes: "2027-08-10", starts: "2027-10-05" })],
  },
  "khalifa-university": {
    url: "https://www.ku.ac.ae/undergraduate-admissions",
    windows: [w("Fall 2027", 8, 2027, { levels: UG, closes: "2027-02-01" })],
  },
  mbru: {
    url: "https://www.mbru.ac.ae/programs/postgraduate-diploma-in-health-professions-education-pgdiphpe/",
    windows: [w("Fall 2027", 9, 2027, { levels: ["diploma"], programs: "Postgraduate Diploma in Health Professions Education", opens: "2026-10-12", closes: "2027-04-27" })],
  },
  "middlesex-university-dubai": {
    url: "https://www.mdx.ac.ae/september",
    windows: [w("September 2027", 9, 2027, { starts: "2027-09-13" })],
  },
  "nyu-abu-dhabi": {
    url: "https://bulletins.nyu.edu/undergraduate/abu-dhabi/admissions/",
    windows: [
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Early Decision II", closes: "2027-01-01" }),
      w("Fall 2027", 8, 2027, { levels: UG, programs: "Regular Decision", closes: "2027-01-05" }),
    ],
  },
  rakmhsu: { url: "https://www.rakmhsu.ac.ae/apply", windows: [w("Spring 2027", 1, 2027, { starts: "2027-01-08" })] },
  "sorbonne-abu-dhabi": {
    url: "https://www.sorbonne.ae/education/apply-now/undergraduate",
    windows: [w("September 2027", 9, 2027, { levels: UG, closes: "2027-06-30" })],
  },
  "university-of-dubai": {
    url: "https://ud.ac.ae/files/ay-25-26/ac/new/Undergraduate-%26-Semester-Based-.pdf",
    windows: [w("Spring 2027", 1, 2027, { starts: "2027-01-11" })],
  },
  "university-of-the-arts-sharjah": {
    url: "https://www.uas.ac.ae/",
    windows: [w("Spring 2027", 1, 2027, { levels: UG, opens: "2026-11-01", closes: "2026-12-15" })],
  },
  "university-of-khorfakkan": {
    url: "https://www.ukf.ac.ae/en/admission/",
    windows: [w("Spring 2027", 1, 2027, { opens: "2026-11-16", closes: "2026-12-10" })],
  },
};

/** Minimum school average, only where a university publishes one that applies to every bachelor's degree. English minimums come from `englishReq`. */
export const entryReq: Record<string, EntryReq> = {
  "qatar-university": { grade: 75 },
  "afg-college-with-the-university-of-aberdeen": { grade: 70 },
  "university-of-new-haven-riyadh": { grade: 75 },
};

/** Lowest IELTS overall named in the published English requirement */
export function ieltsOf(s?: string): number | undefined {
  const n = [...(s ?? "").matchAll(/IELTS[^0-9;/]{0,30}([4-8](?:\.[05])?)\b/g)].map((m) => Number(m[1]));
  return n.length ? Math.min(...n) : undefined;
}
