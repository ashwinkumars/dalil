import type { CountryId } from "./types";

/** Real people whose public biographies name where they studied or how they rose. Each has a source. */
export interface Person {
  name: string;
  now: string;
  path: string;
  /** University on Dalil they studied at */
  uni?: string;
  source: string;
}
export const people: Record<CountryId, Person[]> = {
  AE: [
    { name: "Sarah Al Amiri", now: "Led the science team of the Emirates Mars Mission", path: "Science lead of the Hope probe. She took both her bachelor's and master's in computing at the American University of Sharjah.", uni: "american-university-of-sharjah", source: "https://en.wikipedia.org/wiki/Sarah_Al_Amiri" },
    { name: "Mohamed Jameel Al Ramahi", now: "CEO, Masdar", path: "Joined the clean-energy company in 2008 as head of internal audit, became chief financial officer, and took the top job in 2016.", source: "https://www.weforum.org/people/mohamed-jameel-al-ramahi/" },
    { name: "Hana Al Rostamani", now: "Group CEO, First Abu Dhabi Bank", path: "Ranked 11th in Forbes Middle East's Top 100 CEOs 2026, the highest-placed woman on the list.", source: "https://www.forbesmiddleeast.com/lists/top-100-ceos-2026/" },
  ],
  SA: [
    { name: "Amin H. Nasser", now: "President & CEO, Aramco", path: "Studied petroleum engineering at KFUPM in Dhahran and worked his way up from engineer. First in Forbes Middle East's Top 100 CEOs 2026.", uni: "king-fahd-university-of-petroleum-and-minerals", source: "https://www.aramco.com/-/media/downloads/who-we-are/bios/bio_alnasser_aug2025_en.pdf" },
    { name: "Olayan Alwetaid", now: "Group CEO, stc", path: "An electrical engineer from KFUPM who ran stc Bahrain before leading the whole group from 2021.", uni: "king-fahd-university-of-petroleum-and-minerals", source: "https://www.gsma.com/aboutus/gsma_people/olayan-alwetaid/" },
    { name: "Sarah Al-Suhaimi", now: "First woman to chair the Saudi stock exchange", path: "Graduated in accounting from King Saud University with highest honours, then built her career in investment banking.", uni: "king-saud-university", source: "https://en.wikipedia.org/wiki/Sarah_Al-Suhaimi" },
  ],
  QA: [
    { name: "Mansoor Al-Khater", now: "CEO, Qatar Financial Centre", path: "A mechanical engineer from Qatar University. Spent 11 years at Qatar Petroleum, then led in telecoms at Ooredoo.", uni: "qatar-university", source: "https://www.qfc.qa/en/media-centre/news/list/qfc-new-ceo-prl" },
    { name: "Abdulla Mubarak Al-Khalifa", now: "Group CEO, QNB", path: "Joined the bank in 1996 and became group CEO in 2018. Eighth in Forbes Middle East's Top 100 CEOs 2026.", source: "https://www.forbesmiddleeast.com/lists/top-100-ceos-2026/abdulla-mubarak-al-khalifa/" },
  ],
  OM: [
    { name: "Said Abdullah Al Hatmi", now: "CEO, ahlibank", path: "Graduated in finance from Sultan Qaboos University in 2000, added an MBA from Strathclyde, and rose to lead the bank.", uni: "sultan-qaboos-university", source: "https://oq.com/en/about-oq/company/board-and-leadership-team" },
    { name: "Dr. Aflah Al Hadhrami", now: "Managing Director, Petroleum Development Oman", path: "In 2024 he became the first Omani to lead the country's biggest oil and gas producer, after about two decades in the industry.", source: "https://oerlive.com/oman/pdo-appoints-dr-aflah-al-hadhrami-as-its-new-managing-director/" },
  ],
  BH: [
    { name: "Ali Al Baqali", now: "CEO, Aluminium Bahrain (Alba)", path: "A University of Bahrain graduate who joined Alba in 1998 as a purchasing officer and became CEO of the same company.", uni: "university-of-bahrain", source: "https://uk.marketscreener.com/insider/ALI-AL-BAQALI-A14PHK/" },
  ],
  KW: [
    { name: "Shaikha Al-Bahar", now: "Deputy Group CEO, National Bank of Kuwait", path: "Studied marketing at Kuwait University, joined the bank in 1977 and has been deputy group CEO since 2014.", uni: "kuwait-university", source: "https://fortune.com/ranking/most-powerful-women/2025/shaikha-al-bahar" },
    { name: "Nawaf Saud Al-Sabah", now: "CEO, Kuwait Petroleum Corporation", path: "Leads the national oil company. Fourth in Forbes Middle East's Top 100 CEOs 2026.", source: "https://www.forbesmiddleeast.com/lists/top-100-ceos-2026/" },
  ],
};
