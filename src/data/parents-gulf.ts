import type { CountryId } from "./types";

/**
 * What parents need per country. Every line has an official or named source (checked Dec 2026).
 * Text is English; labels are translated in the dictionaries.
 */
export interface ParentInfo {
  emergency: { k: "all" | "police" | "ambulance" | "fire" | "health"; n: string; note?: string }[];
  health: string;
  work: string;
  visit: string;
  authority: { name: string; url: string };
  /** Hours relative to UTC */
  utc: number;
  advice: string;
  sources: string[];
}

export const parentInfo: Record<CountryId, ParentInfo> = {
  AE: {
    emergency: [
      { k: "police", n: "999" },
      { k: "ambulance", n: "998" },
      { k: "fire", n: "997" },
    ],
    health: "Residents need health insurance, and most universities arrange a student plan or ask for proof of cover. Check what the plan includes before you pay for it twice.",
    work: "Students can work part-time with the right permit, usually through the university or a MoHRE student or part-time permit. Free-zone campuses may use their own permit system.",
    visit: "Many nationalities can enter visa-free or get a tourist visa online. Residents can also sponsor relatives for a visit.",
    authority: { name: "Ministry of Higher Education and Scientific Research (MoHESR / CAA)", url: "https://www.caa.ae" },
    utc: 4,
    advice: "https://www.gov.uk/foreign-travel-advice/united-arab-emirates",
    sources: ["https://u.ae/en/information-and-services/visa-and-emirates-id/Types-of-visas/residence-visa-for-studying-in-the-uae", "https://www.mohre.gov.ae/en/services/part-time-work-permit-2022"],
  },
  SA: {
    emergency: [
      { k: "all", n: "911", note: "Riyadh, Makkah, Madinah and the Eastern Province" },
      { k: "police", n: "999", note: "all other regions" },
      { k: "ambulance", n: "997" },
      { k: "fire", n: "998" },
      { k: "health", n: "937", note: "Ministry of Health advice line, 24/7" },
    ],
    health: "Public-university scholarship students are normally treated through the university or public health system. Self-funded students should ask the university which insurance they need and who pays for it.",
    work: "In 2024 the head of the education-visa programme said long-term student visa holders may work part-time. There is no general student work permit like in the UK or Australia, so get the university's written approval before accepting a job.",
    visit: "Parents from many countries can apply for a tourist e-visa online. Long-term education visa holders may also be able to bring close family; ask the university.",
    authority: { name: "Ministry of Education, with programme accreditation by ETEC-NCAAA", url: "https://etec.gov.sa/en" },
    utc: 3,
    advice: "https://www.gov.uk/foreign-travel-advice/saudi-arabia",
    sources: ["https://cst.gov.sa/en/RulesandSystems/RegulatoryDocuments/Numbering/Pages/Numbering_Plans_Ref12.aspx", "https://www.bolnews.com/international/2024/03/saudi-arabia-study-visa-program-unveils-opportunities-for-international-students/", "https://studyinsaudi.sa"],
  },
  QA: {
    emergency: [
      { k: "all", n: "999" },
      { k: "health", n: "16000", note: "national health line" },
    ],
    health: "Residents register for a Hamad health card, which gives subsidised care in public clinics and hospitals. It costs QAR 100 a year for non-GCC residents. Some campuses also include private cover.",
    work: "Usually on campus only. Qatar University says its students may not work outside the university but can take part-time jobs on campus. Off-campus roles need Ministry of Labour approval.",
    visit: "Many nationalities can enter visa-free or with a Hayya e-visa. Residents can also sponsor family visits.",
    authority: { name: "Ministry of Education and Higher Education", url: "https://www.edu.gov.qa" },
    utc: 3,
    advice: "https://www.gov.uk/foreign-travel-advice/qatar",
    sources: ["https://hukoomi.gov.qa/en/categories/health/issue-health-card", "https://hamad.qa/EN/Patient-Information/How-To-Get-A-Health-Card/Pages/default.aspx", "https://www.qu.edu.qa/en-us/Colleges/ArtsSciences/departments/anns/Pages/faq.aspx"],
  },
  OM: {
    emergency: [{ k: "all", n: "9999", note: "Royal Oman Police operations centre" }],
    health: "Oman is rolling out compulsory private health insurance through its national Dhamani platform. Ask the university whether cover is included and which hospitals accept it.",
    work: "The 2025 part-time work rules are for Omani nationals. International students should not count on paid work outside university-approved placements.",
    visit: "Citizens of many countries can enter visa-free for a short stay, and others can apply for a tourist e-visa through the Royal Oman Police.",
    authority: { name: "Ministry of Higher Education, Research and Innovation, with quality reviews by OAAAQA", url: "https://oaaaqa.gov.om" },
    utc: 4,
    advice: "https://www.gov.uk/foreign-travel-advice/oman",
    sources: ["https://www.gov.uk/foreign-travel-advice/oman/health", "https://www.omanobserver.om/article/1169327/business/economy/national-health-insurance-goes-digital-with-dhamani", "https://knowledge.dlapiper.com/dlapiperknowledge/globalemploymentlatestdevelopments/2025/new-regulations-governing-part-time-work"],
  },
  BH: {
    emergency: [{ k: "all", n: "999" }],
    health: "Public hospitals and health centres treat foreign residents for a fee, and emergency care is open to everyone, 24/7. Ask the university whether private cover is required.",
    work: "Not on a student visa. The Labour Market Regulatory Authority says foreign students must cancel the student visa and get a work permit before working.",
    visit: "Many nationalities can get a visa on arrival or an e-visa.",
    authority: { name: "Higher Education Council, with quality reviews by the Education and Training Quality Authority (BQA)", url: "https://www.bqa.gov.bh" },
    utc: 3,
    advice: "https://www.gov.uk/foreign-travel-advice/bahrain",
    sources: ["https://www.bahrain.bh", "https://lmra.gov.bh/en/page/show/517"],
  },
  KW: {
    emergency: [{ k: "all", n: "112" }],
    health: "The state health-insurance fee is KWD 100 a year for most foreign residents, students included. It doubled from KWD 50 on 23 December 2025.",
    work: "Mostly on campus. Kuwait University lets undergraduates work up to 3 hours a day and 10 hours a week inside the university. Part-time permits for outside jobs are for people who already hold a work visa.",
    visit: "Citizens of many countries can apply for a tourist e-visa, and residents can sponsor family visits.",
    authority: { name: "Private Universities Council, and the Ministry of Higher Education", url: "https://www.puc.edu.kw" },
    utc: 3,
    advice: "https://www.gov.uk/foreign-travel-advice/kuwait",
    sources: ["https://e.gov.kw/sites/kgoenglish/Pages/Visitors/TourismInKuwait/EssintialServicesEmergencies.aspx", "https://kuwaittimes.com/article/37466/kuwait/other-news/health-insurance-hiked-to-kd-100/", "https://www.ku.edu.kw/media-center/announcements/jamt-alkwyt-tln-n-bd-astqbal-tlbat-alalthaq-baltshghyl-altlaby-llam"],
  },
};
