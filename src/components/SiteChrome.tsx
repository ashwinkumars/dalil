import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { Logo } from "./Logo";
import { LangSwitcher, MobileMenu } from "./HeaderClient";
import { hubCountries, countryName } from "@/data/countries";
import { emirates } from "@/data/emirates";
import { whatsappLink, whatsappNumber } from "@/lib/site";
import { htmlLang } from "@/i18n/config";

export function Header({ lang, d }: { lang: Locale; d: Dict }) {
  const p = (s: string) => `/${lang}${s}`;
  const primary = [
    { href: p("/universities"), label: d.nav.universities },
    { href: p("/countries"), label: d.v4.nav_countries },
    { href: p("/virtual-tours"), label: d.v3.nav_tours },
    { href: p("/scholarships"), label: d.v3.nav_scholarships },
    { href: p("/careers"), label: d.v3.nav_careers },
    { href: p("/parents"), label: d.nav.parents },
  ];
  const all = [
    { href: p("/match"), label: d.nav.match },
    ...primary,
    { href: p("/recognition"), label: d.nav.recognition },
    { href: p("/cost-calculator"), label: d.nav.cost },
    { href: p("/professionals"), label: d.nav.professionals },
    { href: p("/deadlines"), label: d.nav.deadlines },
    { href: p("/emirates/dubai"), label: d.nav.emirates },
    { href: p("/about"), label: d.nav.about },
    { href: p("/contact"), label: d.common.talkToHuman },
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
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {primary.map((i) => (
            <Link key={i.href} href={i.href} className="rounded-full px-3 py-2 text-[0.93rem] font-semibold text-night/85 hover:bg-gold hover:text-night">
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitcher lang={lang} label={d.nav.language} />
          <Link
            href={p("/match")}
            className="btn-pop hidden h-10 items-center rounded-full bg-sun px-4 text-sm font-bold text-white hover:bg-sun-dark sm:inline-flex"
          >
            {d.nav.match}
          </Link>
          <MobileMenu items={all} cta={{ href: p("/match"), label: d.common.startMatch }} labels={{ menu: d.nav.menu, close: d.nav.close }} />
        </div>
      </div>
    </header>
  );
}

export function Footer({ lang, d }: { lang: Locale; d: Dict }) {
  const p = (s: string) => `/${lang}${s}`;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-night text-sand-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light tagline={d.meta.tagline} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-sand-200/80">{d.footer.about}</p>
        </div>
        <FooterCol title={d.footer.tools}>
          <FLink href={p("/match")}>{d.nav.match}</FLink>
          <FLink href={p("/countries")}>{d.v4.nav_countries}</FLink>
          <FLink href={p("/virtual-tours")}>{d.v3.nav_tours}</FLink>
          <FLink href={p("/scholarships")}>{d.v3.nav_scholarships}</FLink>
          <FLink href={p("/careers")}>{d.v3.nav_careers}</FLink>
          <FLink href={p("/recognition")}>{d.nav.recognition}</FLink>
          <FLink href={p("/cost-calculator")}>{d.nav.cost}</FLink>
          <FLink href={p("/compare")}>{d.common.compare}</FLink>
          <FLink href={p("/deadlines")}>{d.nav.deadlines}</FLink>
          <FLink href={p("/parents")}>{d.nav.parents}</FLink>
          <FLink href={p("/professionals")}>{d.nav.professionals}</FLink>
        </FooterCol>
        <FooterCol title={d.nav.emirates}>
          {emirates.map((e) => (
            <FLink key={e.id} href={p(`/emirates/${e.id}`)}>
              {d.emirates[e.id]}
            </FLink>
          ))}
        </FooterCol>
        <FooterCol title={d.footer.fromCountry}>
          {hubCountries.map((c) => (
            <FLink key={c.slug} href={p(`/study-from/${c.slug}`)}>
              {countryName(c.iso, htmlLang[lang])}
            </FLink>
          ))}
        </FooterCol>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-sand-200/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{fmt(d.footer.rights, { year })}</p>
          <p className="flex gap-4">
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
      className="no-print fixed bottom-[max(1rem,env(safe-area-inset-bottom))] end-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[var(--shadow-lift)] hover:scale-105"
    >
      <MessageCircle className="size-7" aria-hidden />
    </a>
  );
}
