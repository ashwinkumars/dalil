import type { University } from "@/data/types";

/**
 * Dalil's institution taxonomy — what a student actually needs to know about "who stands behind" a degree.
 *  federal  — UAE federal government university (UAEU, ZU, HCT…): MoHESR-licensed, mostly for Emiratis
 *  emirate  — founded or funded by an emirate government (Khalifa, MBZUAI, UoS…): MoHESR-licensed
 *  private  — UAE-founded private university, MoHESR-licensed
 *  branch   — international branch campus that is also recognised by MoHESR (degree from the home university)
 *  freezone — licensed only by a free-zone / emirate authority (KHDA, RAK…): fine for many careers abroad,
 *             but check recognition before UAE government jobs or further study in some countries
 */
export type Kind = "federal" | "emirate" | "public" | "private" | "branch" | "freezone";
export const kinds: Kind[] = ["federal", "emirate", "public", "private", "branch", "freezone"];

const EMIRATE_BACKED = new Set([
  "khalifa-university",
  "mbzuai",
  "mbz-university-for-humanities",
  "mbru",
  "university-of-sharjah",
  "american-university-of-sharjah",
  "university-of-khorfakkan",
  "university-of-kalba",
  "university-of-the-arts-sharjah",
  "al-qasimia-university",
  "hamdan-bin-mohammed-smart-university",
]);

export function kindOf(u: Pick<University, "slug" | "type" | "regulators" | "country">): Kind {
  if (u.country && u.country !== "AE") return u.type === "branch" ? "branch" : u.type === "public" || u.type === "federal" ? "public" : "private";
  if (u.type === "federal") return "federal";
  if (!u.regulators.mohesr) return "freezone";
  if (EMIRATE_BACKED.has(u.slug)) return "emirate";
  if (u.type === "branch") return "branch";
  return "private";
}

/** Sticker colours per kind (bg / text) */
export const kindStyle: Record<Kind, { bg: string; fg: string; emoji: string }> = {
  federal: { bg: "bg-palm", fg: "text-white", emoji: "🏛️" },
  emirate: { bg: "bg-electric", fg: "text-white", emoji: "🦅" },
  public: { bg: "bg-palm-soft", fg: "text-night", emoji: "🏛️" },
  private: { bg: "bg-gold", fg: "text-night", emoji: "🎓" },
  branch: { bg: "bg-sun", fg: "text-white", emoji: "✈️" },
  freezone: { bg: "bg-white", fg: "text-night", emoji: "🧭" },
};

/** Gulf-wide grouping: means the same thing in all six countries */
export type Group = "pub" | "priv" | "bran";
export const groups: Group[] = ["pub", "priv", "bran"];
export function groupOf(u: Pick<University, "slug" | "type" | "regulators" | "country">): Group {
  if (u.type === "branch") return "bran";
  const k = kindOf(u);
  return k === "federal" || k === "emirate" || k === "public" ? "pub" : "priv";
}
