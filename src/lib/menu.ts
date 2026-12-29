import type { Dict } from "@/i18n/dictionaries";

export interface MenuItem { href: string; label: string; emoji: string }
export interface MenuGroup { id: string; title: string; items: MenuItem[] }

/** One source for the header menu, the phone menu and the footer, so they never drift apart. */
export function menuGroups(lang: string, d: Dict): MenuGroup[] {
  const p = (s: string) => `/${lang}${s}`;
  const v = d.v6;
  return [
    {
      id: "find",
      title: v.g_find,
      items: [
        { href: p("/universities"), label: d.nav.universities, emoji: "🎓" },
        { href: p("/programmes"), label: v.navProg, emoji: "📘" },
        { href: p("/subjects"), label: d.n1.navSubj, emoji: "📚" },
        { href: p("/rankings"), label: d.n1.navRank, emoji: "🏆" },
        { href: p("/compare"), label: d.common.compare, emoji: "⚖️" },
        { href: p("/match"), label: d.nav.match, emoji: "✨" },
      ],
    },
    {
      id: "apply",
      title: v.g_apply,
      items: [
        { href: p("/apply"), label: d.ap.nav, emoji: "📝" },
        { href: p("/deadlines"), label: d.nav.deadlines, emoji: "🗓️" },
        { href: p("/checklist"), label: d.r2.navChecklist, emoji: "✅" },
        { href: p("/cost-calculator"), label: d.nav.cost, emoji: "🧮" },
        { href: p("/scholarships"), label: d.v3.nav_scholarships, emoji: "🏅" },
        { href: p("/student-loans"), label: d.r2.navLoans, emoji: "🏦" },
      ],
    },
    {
      id: "live",
      title: v.g_live,
      items: [
        { href: p("/countries"), label: d.v4.nav_countries, emoji: "🌍" },
        { href: p("/life"), label: d.n1.navLife, emoji: "🏙️" },
        { href: p("/edu-tourism"), label: v.navEdu, emoji: "🧳" },
        { href: p("/virtual-tours"), label: d.v3.nav_tours, emoji: "🥽" },
        { href: p("/careers"), label: d.v3.nav_careers, emoji: "🚀" },
        { href: p("/alumni"), label: d.n1.navAlumni, emoji: "🧑‍🎓" },
      ],
    },
    {
      id: "help",
      title: v.g_help,
      items: [
        { href: p("/parents"), label: d.nav.parents, emoji: "👨‍👩‍👧" },
        { href: "/en/blog", label: d.n1.navBlog, emoji: "📖" },
        { href: p("/faq"), label: d.n1.navFaq, emoji: "❓" },
        { href: p("/contact"), label: d.common.talkToHuman, emoji: "💬" },
        { href: p("/for-universities"), label: d.n1.navForUni, emoji: "🏛️" },
        { href: p("/about"), label: d.nav.about, emoji: "ℹ️" },
      ],
    },
  ];
}

/** The few links people use most, shown in the bar itself on wide screens. */
export function primaryLinks(lang: string, d: Dict) {
  const p = (s: string) => `/${lang}${s}`;
  return [
    { href: p("/universities"), label: d.nav.universities },
    { href: p("/programmes"), label: d.v6.navProg },
    { href: p("/countries"), label: d.v4.nav_countries },
    { href: p("/rankings"), label: d.n1.navRank },
    { href: p("/scholarships"), label: d.v3.nav_scholarships },
    { href: p("/careers"), label: d.v3.nav_careers },
  ];
}
