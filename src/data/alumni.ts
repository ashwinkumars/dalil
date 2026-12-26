import type { CountryId } from "./types";
import { people } from "./people-gulf";

/**
 * Public figures who came from another country and studied in the Gulf.
 * Source: Wikipedia's alumni category of each university, read 26 December 2026. Only people in public life are listed.
 */
export interface KnownAlum { name: string; from: string; now: string; uni: string; source: string }
const w = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
const a = (uni: string, l: [string, string, string, string?][]): KnownAlum[] => l.map(([name, from, now, t]) => ({ name, from, now, uni, source: w(t ?? name) }));

export const knownAlumni: KnownAlum[] = [
  ...a("american-university-of-sharjah", [
    ["Mona Kattan", "IQ", "Entrepreneur in beauty and fragrance"],
    ["Wiam Dahmani", "MA", "Actress and singer"],
    ["Sara El-Khouly", "EG", "Model"],
    ["Dana Al Fardan", "QA", "Composer and musician"],
  ]),
  ...a("american-university-in-dubai", [
    ["Sassan Behnam-Bakhtiar", "IR", "Visual artist"],
    ["Hayla Ghazal", "SY", "Video creator"],
    ["Haifa Beseisso", "PS", "Travel video creator"],
  ]),
  ...a("nyu-abu-dhabi", [
    ["Aganza Kisaka", "UG", "Actor and poet"],
    ["Ahmad Bazzi", "LB", "Inventor and researcher"],
  ]),
  ...a("university-of-sharjah", [["Zainab Al-Eqabi", "IQ", "Para-athlete and television presenter"]]),
  ...a("uae-university", [["Amjad Abu Alala", "SD", "Film director"], ["Mohammad Elsannour", "EG", "Author"]]),
  ...a("king-fahd-university-of-petroleum-and-minerals", [
    ["Moeness Amin", "EG", "Engineering professor in the USA"],
    ["Azzam Sleit", "JO", "Computer scientist and former minister"],
    ["Ghazi Mashal Ajil al-Yawer", "IQ", "Former president of Iraq"],
  ]),
  ...a("king-saud-university", [
    ["Bilal Philips", "CA", "Islamic scholar and university founder"],
    ["Emrullah İşler", "TR", "Theologian and former deputy prime minister"],
    ["Saad Hayel Srour", "JO", "Former speaker of parliament"],
  ]),
  ...a("king-abdulaziz-university", [
    ["Saida Hagi-Dirie Herzi", "SO", "Writer"],
    ["Omar Ahmed Fadlallah", "SD", "Novelist"],
    ["Buthaina Khidir Mekki", "SD", "Novelist"],
    ["Heba Elsewedy", "EG", "Humanitarian and hospital founder"],
  ]),
  ...a("umm-al-qura-university", [["Said Aqil Siradj", "ID", "Islamic scholar"], ["Mohammad Yusuf Siddiq", "BD", "Historian of inscriptions"]]),
  ...a("islamic-university-of-madinah", [
    ["Ismail ibn Musa Menk", "ZW", "Islamic scholar and speaker"],
    ["Yasir Qadhi", "US", "Islamic scholar and teacher"],
    ["Abdullah Saeed", "AU", "Professor of Islamic studies", "Abdullah Saeed (professor)"],
    ["Tomasz Miśkiewicz", "PL", "Mufti of Poland"],
    ["Hamid Choi", "KR", "Translator into Korean"],
    ["Bashir Aliyu Umar", "NG", "Professor of Islamic finance"],
    ["Mohamed Shaheem", "MV", "Politician and academic"],
  ]),
  ...a("qatar-university", [["O. Abdurahman", "IN", "Journalist and author"], ["Anara Naeem", "MV", "Member of parliament"], ["Sidiga Washi", "SD", "Nutrition scientist"]]),
  ...a("kuwait-university", [
    ["Hisham Mehanna", "GB", "Surgeon and cancer researcher"],
    ["Reem Kelani", "GB", "Singer and musician"],
    ["Elham Manea", "CH", "Political scientist"],
    ["Amira Abdelrasoul", "CA", "Researcher and professor"],
  ]),
  ...(Object.keys(people) as CountryId[]).flatMap((c) => people[c].filter((p) => p.uni).map((p) => ({ name: p.name, from: c, now: p.now, uni: p.uni!, source: p.source }))),
];

/** Pages where universities publish their own graduates' stories (checked 26 December 2026) */
export const storyPages: Record<string, string> = {
  "american-university-of-sharjah": "https://www.aus.edu/media/news/three-ideas-three-companies-three-aus-success-stories",
  "heriot-watt-university-dubai": "https://www.hw.ac.uk/alumni/stay-connected/alumni-profiles",
  "middlesex-university-dubai": "https://www.mdx.ac.ae/alumni/alumni-testimonials",
  "university-of-wollongong-in-dubai": "https://www.uowdubai.ac.ae/students/alumni/alumni-success-stories/madiha-khalid",
  "manipal-dubai": "https://www.manipaldubai.com/alumni",
  "murdoch-university-dubai": "https://www.murdochuniversitydubai.com/succeed/graduates/",
  "curtin-university-dubai": "https://curtindubai.ac.ae/alumni/",
  "american-university-in-dubai": "https://www.aud.edu/alumni/alumni-success-stories/maliha-nishat/",
  "nyu-abu-dhabi": "https://nyuad.nyu.edu/en/academics/undergraduate/career-development/graduate-outcomes.html",
  "canadian-university-dubai": "https://www.cud.ac.ae/alumni/featured-alumni-success-stories",
  "gulf-medical-university": "https://alumni.gmu.ac.ae/",
  "ajman-university": "https://www.ajman.ac.ae/en/notable-alumni",
  "amity-university-dubai": "https://amityuniversity.ae/students/student-success-center/students-success-stories",
  "rit-dubai": "https://www.rit.edu/dubai/alumni",
  "hult-dubai": "https://www.hult.edu/alumni/stories/",
  "king-abdullah-university-of-science-and-technology": "https://alumni.kaust.edu.sa/home/meet-alumni/videoarchive/2",
  "prince-sultan-university": "https://psu.edu.sa/CSH/alumni-interviews",
  "effat-university": "https://www.effatuniversity.edu.sa/English/Alumni/pages/default.aspx",
  "georgetown-university-in-qatar": "https://www.qatar.georgetown.edu/alumni/alumni-success-stories/",
  "northwestern-university-in-qatar": "https://www.qatar.northwestern.edu/academics/undergraduate/outcomes.html",
  "carnegie-mellon-university-in-qatar": "https://www.qatar.cmu.edu/news/carnegie-mellon-alumni-entrepreneurs-share-journey-success-story/",
  "hamad-bin-khalifa-university": "https://www.hbku.edu.qa/en/alumni/alumni-achievements",
  "weill-cornell-medicine-qatar": "https://qatar-weill.cornell.edu/alumni/our-community/alumni-inspiration",
  "vcuarts-qatar": "https://qatar.vcu.edu/category/alumni/",
  "qatar-university": "https://www.qu.edu.qa/en-us/alumni",
  "german-university-of-technology-in-oman": "https://www.gutech.edu.om/alumni/alumni-association/",
  "rcsi-medical-university-of-bahrain": "https://www.rcsi.com/bahrain/student-life/student-stories",
  "american-university-of-kuwait": "https://www.auk.edu.kw/media-hub/gallery/the-auk-storythrough-the-eyes-of-our-alumni",
  "gulf-university-for-science-and-technology": "https://www.gust.edu.kw/our-community/our-alumni/success-stories",
  "khalifa-university": "https://www.ku.ac.ae/career-alumni-alumni",
};
