import type { UniRankings } from "./media-types";
import { rankingsGcc } from "./rankings-gcc";

/** Official ranking tables, collected from the publishers' own sites (Dec 2026). */
export const rankingEditions = {
  qsWorld: { label: "QS World University Rankings", short: "QS World", edition: "2027", url: "https://www.topuniversities.com/world-university-rankings" },
  qsArab: { label: "QS Arab Region University Rankings", short: "QS Arab", edition: "2027", url: "https://www.topuniversities.com/arab-region-university-rankings" },
  theWorld: { label: "THE World University Rankings", short: "THE World", edition: "2027", url: "https://www.timeshighereducation.com/world-university-rankings/latest/world-ranking" },
  theArab: { label: "THE Arab University Rankings", short: "THE Arab", edition: "2027", url: "https://www.timeshighereducation.com/world-university-rankings/2027/arab-university-rankings" },
  arwu: { label: "ShanghaiRanking ARWU", short: "ARWU", edition: "2026", url: "https://www.shanghairanking.com/rankings/arwu/2026" },
} as const;
export type RankKey = keyof typeof rankingEditions;

export const rankings: Record<string, UniRankings> = {
  "khalifa-university": { qsWorld: { rank: "147", uae: 1 }, qsArab: { rank: "2", uae: 1 }, theWorld: { rank: "235", uae: 1 }, theArab: { rank: "6", uae: 1 }, arwu: { rank: "601–700", uae: 1 } },
  "uae-university": { qsWorld: { rank: "217", uae: 2 }, qsArab: { rank: "5", uae: 2 }, theWorld: { rank: "235", uae: 1 }, theArab: { rank: "7", uae: 2 }, arwu: { rank: "601–700", uae: 1 } },
  "american-university-of-sharjah": { qsWorld: { rank: "258", uae: 3 }, qsArab: { rank: "11", uae: 4 }, theWorld: { rank: "501–550", uae: 7 }, theArab: { rank: "25", uae: 8 } },
  "university-of-sharjah": { qsWorld: { rank: "283", uae: 4 }, qsArab: { rank: "15", uae: 6 }, theWorld: { rank: "301–325", uae: 3 }, theArab: { rank: "11", uae: 4 } },
  "abu-dhabi-university": { qsWorld: { rank: "348", uae: 5 }, qsArab: { rank: "9", uae: 3 }, theWorld: { rank: "301–325", uae: 3 }, theArab: { rank: "12", uae: 5 } },
  "ajman-university": { qsWorld: { rank: "397", uae: 6 }, qsArab: { rank: "12", uae: 5 }, theWorld: { rank: "376–400", uae: 5 }, theArab: { rank: "21", uae: 6 } },
  "al-ain-university": { qsWorld: { rank: "559", uae: 7 }, qsArab: { rank: "29", uae: 8 }, theWorld: { rank: "401–450", uae: 6 }, theArab: { rank: "22", uae: 7 } },
  "zayed-university": { qsWorld: { rank: "588", uae: 8 }, qsArab: { rank: "27", uae: 7 }, theWorld: { rank: "501–550", uae: 7 }, theArab: { rank: "26", uae: 9 } },
  aurak: { qsWorld: { rank: "608", uae: 9 }, qsArab: { rank: "48", uae: 11 }, theArab: { rank: "99", uae: 16 } },
  "canadian-university-dubai": { qsWorld: { rank: "616", uae: 10 }, qsArab: { rank: "32", uae: 9 } },
  "american-university-in-dubai": { qsWorld: { rank: "620", uae: 11 }, qsArab: { rank: "43", uae: 10 } },
  "university-of-dubai": { qsWorld: { rank: "781–790", uae: 12 }, qsArab: { rank: "84", uae: 13 }, theArab: { rank: "29", uae: 10 } },
  "british-university-in-dubai": { qsArab: { rank: "76", uae: 12 }, theArab: { rank: "10", uae: 3 } },
  "american-university-in-the-emirates": { qsArab: { rank: "123", uae: 14 }, theArab: { rank: "41", uae: 11 } },
  "gulf-medical-university": { qsArab: { rank: "125", uae: 15 }, theWorld: { rank: "1001–1200", uae: 9 }, theArab: { rank: "88", uae: 14 } },
  "amity-university-dubai": { qsArab: { rank: "151–160", uae: 16 } },
  "fujairah-university": { qsArab: { rank: "161–170", uae: 17 } },
  "liwa-university": { qsArab: { rank: "181–190", uae: 18 }, theArab: { rank: "70", uae: 13 } },
  "city-university-ajman": { qsArab: { rank: "201–250", uae: 19 } },
  rakmhsu: { theArab: { rank: "91", uae: 15 } },
  ...rankingsGcc,
};

/** Sort key from a published rank like "=258" or "301–325" */
export function rankNum(r?: string): number {
  if (!r) return 99999;
  const m = r.match(/\d+/);
  return m ? parseInt(m[0], 10) : 99999;
}
