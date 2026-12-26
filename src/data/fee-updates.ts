import type { University } from "./types";

/**
 * Official 2026-27 (or newer) fee pages read on 26 December 2026.
 * Where a university charges by credit hour, a year is counted as 30 credit hours.
 */
type F = NonNullable<University["fees"]>;
export const feeUpdates: Record<string, { fees: F; source: string }> = {
  "bits-pilani-dubai": { fees: { bachelor: [37500, 52840] }, source: "https://web.khda.gov.ae/en/Education-Directory/Higher-Education/Higher-Education-Details?CenterID=777" },
  "middlesex-university-dubai": { fees: { foundation: [51559, 51559], bachelor: [64557, 68430], master: [80316, 107998], mba: [89964, 119899] }, source: "https://www.mdx.ac.ae/studentfinance/tuition-fees" },
  "manipal-dubai": { fees: { foundation: [34125, 34125], bachelor: [45675, 64050], mba: [47775, 60900] }, source: "https://www.manipaldubai.com/fees" },
  "gulf-medical-university": { fees: { foundation: [63000, 63000], bachelor: [44400, 155000], master: [52500, 105000] }, source: "https://gmu.ac.ae/fee-structure/" },
  "ajman-university": { fees: { bachelor: [39600, 127050], mba: [72600, 72600] }, source: "https://www.ajman.ac.ae/upload/files/financial_documents/2026-27/Booklet_2026-2027_V02.pdf" },
  "al-ain-university": { fees: { bachelor: [36000, 81000], master: [66000, 90000] }, source: "https://aau.ac.ae/en/admission/financial-info/financial-information" },
  "uae-university": { fees: { bachelor: [79830, 79830], master: [38400, 87840] }, source: "https://www.uaeu.ac.ae/en/dvcsae/student_account_office/program-and-housing-rates-international-students-undergraduate-students.shtml" },
  "zayed-university": { fees: { bachelor: [75000, 75000] }, source: "https://www.zu.ac.ae/main/en/undergraduate-programs/_images/tuition-scholarship" },
  "sorbonne-abu-dhabi": { fees: { foundation: [48700, 71700], bachelor: [71700, 71700], master: [71700, 83200] }, source: "https://www.sorbonne.ae/education/fees-scholarships/payment-schedules" },
  "qatar-university": { fees: { bachelor: [33000, 42000] }, source: "https://www.qu.edu.qa/en-us/students/admission/undergraduate" },
};
export const reqUpdates: Record<string, { grade?: number; ielts?: number }> = {
  "american-university-of-sharjah": { grade: 85, ielts: 6.5 },
  "khalifa-university": { grade: 80, ielts: 6 },
};
