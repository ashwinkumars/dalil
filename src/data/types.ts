export type EmirateId =
  | "abu-dhabi"
  | "dubai"
  | "sharjah"
  | "ajman"
  | "umm-al-quwain"
  | "ras-al-khaimah"
  | "fujairah";

export type Level = "foundation" | "diploma" | "bachelor" | "master" | "mba" | "phd";

export type SubjectId =
  | "business"
  | "engineering"
  | "computing"
  | "health"
  | "medicine"
  | "law"
  | "design"
  | "media"
  | "hospitality"
  | "education"
  | "science"
  | "humanities"
  | "architecture"
  | "aviation";

export type Mode = "full-time" | "evening" | "weekend" | "online-hybrid";

export type InstitutionType = "federal" | "private" | "branch";

export interface Regulators {
  /** Licensed by UAE Ministry of Higher Education & Scientific Research (CAA) */
  mohesr: boolean;
  /** Licensed/permitted by KHDA (Dubai free zones) */
  khda: boolean;
  /** Other emirate-level authority (e.g. RAK, ADEK) */
  local?: string;
}

export interface Program {
  name: string;
  level: Level;
  subject: SubjectId;
  modes?: Mode[];
  durationYears?: number;
  /** Annual tuition in AED, if published */
  feeAED?: number;
}

export interface University {
  slug: string;
  name: string;
  shortName?: string;
  nameAr?: string;
  emirate: EmirateId;
  city: string;
  area?: string;
  type: InstitutionType;
  /** Country of the parent university for branch campuses, else "AE" */
  homeCountry: string;
  parent?: string;
  founded?: number;
  website: string;
  regulators: Regulators;
  levels: Level[];
  subjects: SubjectId[];
  modes: Mode[];
  /** Indicative annual tuition ranges, AED */
  fees?: {
    bachelor?: [number, number];
    master?: [number, number];
    mba?: [number, number];
    foundation?: [number, number];
    diploma?: [number, number];
    phd?: [number, number];
  };
  intakes?: string[]; // e.g. ["Sep", "Jan"]
  housing?: { onCampus: boolean; femaleOnly?: boolean; fromAEDMonth?: number; note?: string };
  scholarships?: string;
  englishReq?: string;
  rankings?: { qsWorld?: string; qsArab?: string; the?: string };
  studentCount?: number;
  highlights?: string[];
  programs?: Program[];
  /** Whether this is government-funded with restricted intl admission */
  emiratiPriority?: boolean;
  sources: string[];
  lastChecked: string; // ISO date
  /** "verified" = cross-checked with official + uni site; "partial" = some fields missing */
  dataQuality: "verified" | "partial";
}
