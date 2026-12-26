import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { Logo } from "./Logo";
import { LangSwitcher, MobileMenu } from "./HeaderClient";
import { hubCountries, countryName } from "@/data/countries";
import { gulf } from "@/data/countries-gcc";
import { whatsappLink, whatsappNumber } from "@/lib/site";
import { htmlLang } from "@/i18n/config";

export function Header({ lang, d }: { lang: Locale; d: Dict }) {
  const p = (s: string) => `/${lang}${s}`;
  const primary = [
    { href: p("/universities"), label: d.nav.universities, emoji: "🎓" },
    { href: p("/countries"), label: d.v4.nav_countries, emoji: "🌍" },
    { href: p("/rankings"), label: d.n1.navRank, emoji: "🏆" },
    { href: p("/subjects"), label: d.n1.navSubj, emoji: "📚" },
    { href: p("/life"), label: d.n1.navLife, emoji: "🏙️" },
    { href: p("/scholarships"), label: d.v3.nav_scholarships, emoji: "🏅" },
    { href: p("/careers"), label: d.v3.nav_careers, emoji: "🚀" },
    { href: p("/compare"), label: d.common.compare, emoji: "⚖️" },
  ];
  /** Second row on large screens: everything else people look for by name */
  const more = [
    { href: p("/parents"), label: d.nav.parents, emoji: "👨‍👩‍👧" },
    { href: p("/virtual-tours"), label: d.v3.nav_tours, emoji: "🥽" },
    { href: "/en/blog", label: d.n1.navBlog, emoji: "📖" },
    { href: p("/faq"), label: d.n1.navFaq, emoji: "❓" },
    { href: p("/alumni"), label: d.n1.navAlumni, emoji: "🎓" },
  ];
  const all = [
    { href: p("/apply"), label: d.ap.nav, emoji: "📝" },
    ...primary,
    ...more,
    { href: p("/checklist"), label: d.r2.navChecklist, emoji: "✅" },
    { href: p("/student-loans"), label: d.r2.navLoans, emoji: "🏦" },
    { href: p("/employer-sponsorship"), label: d.r2.navSponsor, emoji: "🤝" },
    { href: p("/deadlines"), label: d.nav.deadlines, emoji: "🗓️" },
    { href: p("/cost-calculator"), label: d.nav.cost, emoji: "🧮" },
    { href: p("/match"), label: d.nav.match, emoji: "✨" },
    { href: p("/for-universities"), label: d.n1.navForUni, emoji: "🏛️" },
    { href: p("/about"), label: d.nav.about, emoji: "ℹ️" },
    { href: p("/contact"), label: d.common.talkToHuman, emoji: "💬" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b-2 border-night bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        {d.nav.skip}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={p("")} aria-label="Dalil" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden items-center xl:flex" aria-label="Primary">
          {primary.map((i) => (
            <Link key={i.href} href={i.href} className="rounded-full px-2.5 py-2 text-[0.9rem] font-semibold text-night/85 hover:bg-gold hover:text-night">
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitcher lang={lang} label={d.nav.language} />
          <Link
            href={p("/apply")}
            className="btn-pop hidden h-10 items-center rounded-full bg-sun px-4 text-sm font-bold text-white hover:bg-sun-dark sm:inline-flex"
          >
            {d.ap.nav}
          </Link>
          <MobileMenu items={all} cta={{ href: p("/match"), label: d.common.startMatch }} labels={{ menu: d.nav.menu, close: d.nav.close }} />
        </div>
      </div>
      <nav className="hidden border-t border-night/10 bg-sand-50 xl:block" aria-label="More">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6">
          {[...more, { href: p("/for-universities"), label: d.n1.navForUni, emoji: "🏛️" }, { href: p("/about"), label: d.nav.about, emoji: "ℹ️" }].map((i) => <Link key={i.href} href={i.href} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-night/80 hover:bg-gold hover:text-night"><span aria-hidden>{i.emoji}</span>{i.label}</Link>)}
        </div>
      </nav>
    </header>
  );
}

export function Footer({ lang, d }: { lang: Locale; d: Dict }) {
  const p = (s: string) => `/${lang}${s}`;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 bg-night pb-20 text-sand-100 sm:mt-20 md:pb-0">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-5">
        <div className="col-span-2">
          <Logo light tagline={d.meta.tagline} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-sand-200/80">{d.footer.about}</p>
        </div>
        <FooterCol title={d.footer.tools}>
          <FLink href={p("/apply")}>{d.ap.nav}</FLink>
          <FLink href={p("/match")}>{d.nav.match}</FLink>
          <FLink href={p("/checklist")}>{d.r2.navChecklist}</FLink>
          <FLink href={p("/countries")}>{d.v4.nav_countries}</FLink>
          <FLink href={p("/virtual-tours")}>{d.v3.nav_tours}</FLink>
          <FLink href={p("/scholarships")}>{d.v3.nav_scholarships}</FLink>
          <FLink href={p("/careers")}>{d.v3.nav_careers}</FLink>
          <FLink href={p("/rankings")}>{d.n1.navRank}</FLink>
          <FLink href={p("/subjects")}>{d.n1.navSubj}</FLink>
          <FLink href={p("/life")}>{d.n1.navLife}</FLink>
          <FLink href={p("/faq")}>{d.n1.navFaq}</FLink>
          <FLink href="/en/blog">{d.n1.navBlog}</FLink>
          <FLink href={p("/alumni")}>{d.n1.navAlumni}</FLink>
          <FLink href={p("/cost-calculator")}>{d.nav.cost}</FLink>
          <FLink href={p("/compare")}>{d.common.compare}</FLink>
          <FLink href={p("/deadlines")}>{d.nav.deadlines}</FLink>
          <FLink href={p("/parents")}>{d.nav.parents}</FLink>
          <FLink href={p("/student-loans")}>{d.r2.navLoans}</FLink>
          <FLink href={p("/employer-sponsorship")}>{d.r2.navSponsor}</FLink>
        </FooterCol>
        <FooterCol title={d.v4.nav_countries}>
          {gulf.map((g) => (
            <FLink key={g.id} href={p(`/countries/${g.slug}`)}>
              {countryName(g.id, htmlLang[lang])}
            </FLink>
          ))}
        </FooterCol>
        <FooterCol title={d.footer.fromCountry}>
          {hubCountries.map((c) => (
            <FLink key={c.slug} href={p(`/study-from/${c.slug}`)}>
              {c.iso === "AE" ? d.countryHub.residentsTitle : countryName(c.iso, htmlLang[lang])}
            </FLink>
          ))}
        </FooterCol>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-sand-200/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{fmt(d.footer.rights, { year })}</p>
          <p className="flex flex-wrap gap-x-5 gap-y-2 [&_a]:inline-flex [&_a]:min-h-8 [&_a]:items-center">
            <Link href={p("/privacy")} className="hover:text-white">{d.r2.pvT}</Link>
            <Link href={p("/for-universities")} className="hover:text-white">{d.n1.navForUni}</Link>
            <Link href={p("/about")} className="hover:text-white">{d.nav.about}</Link>
            <Link href={p("/contact")} className="hover:text-white">{d.common.talkToHuman}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-4 text-sm font-semibold text-white">{title}</h2>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}
function FLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sand-200/80 hover:text-white">
        {children}
      </Link>
    </li>
  );
}

export function WhatsAppFab({ text, label }: { text: string; label: string }) {
  if (!whatsappNumber) return null;
  return (
    <a
      href={whatsappLink(text)}
      target="_blank"
      rel="noopener"
      aria-label={label}
      className="no-print fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] end-4 z-30 md:bottom-4 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[var(--shadow-lift)] hover:scale-105"
    >
      <MessageCircle className="size-7" aria-hidden />
    </a>
  );
}
