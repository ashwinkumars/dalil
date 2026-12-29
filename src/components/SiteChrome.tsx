import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { Logo } from "./Logo";
import { LangSwitcher } from "./HeaderClient";
import { SiteMenu } from "./SiteMenu";
import { menuGroups, primaryLinks } from "@/lib/menu";
import { countryName, flag } from "@/data/countries";
import { gulf } from "@/data/countries-gcc";
import { whatsappLink, whatsappNumber } from "@/lib/site";
import { htmlLang } from "@/i18n/config";

export function Header({ lang, d }: { lang: Locale; d: Dict }) {
  const p = (s: string) => `/${lang}${s}`;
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
          {primaryLinks(lang, d).map((i) => (
            <Link key={i.href} href={i.href} className="rounded-full px-3 py-2 text-[0.95rem] font-semibold text-night/85 hover:bg-gold hover:text-night">
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitcher lang={lang} label={d.nav.language} />
          <Link href={p("/apply")} className="btn-pop hidden h-10 items-center rounded-full bg-sun px-4 text-sm font-bold text-white hover:bg-sun-dark sm:inline-flex">
            {d.ap.nav}
          </Link>
          <SiteMenu
            groups={menuGroups(lang, d)}
            card={{ title: d.v6.menuT, text: d.v6.menuB, href: p("/match"), cta: d.common.startMatch }}
            labels={{ menu: d.nav.menu, close: d.nav.close }}
          />
        </div>
      </div>
    </header>
  );
}

export function Footer({ lang, d }: { lang: Locale; d: Dict }) {
  const p = (s: string) => `/${lang}${s}`;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 bg-night pb-20 text-sand-100 sm:mt-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 py-10 sm:py-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <Logo light tagline={d.meta.tagline} />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-sand-200/80">{d.footer.about}</p>
          </div>
          <div className="lg:justify-self-end">
            <h2 className="text-sm font-semibold text-white">{d.v6.footCountries}</h2>
            <ul className="mt-3 flex max-w-lg flex-wrap gap-2">
              {gulf.map((g) => (
                <li key={g.id}>
                  <Link href={p(`/countries/${g.slug}`)} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/25 px-3.5 text-sm font-semibold text-white hover:border-gold hover:text-gold">
                    <span aria-hidden>{flag(g.id)}</span>
                    {countryName(g.id, htmlLang[lang])}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-9 border-t border-white/15 py-10 sm:py-12 lg:grid-cols-4">
          {menuGroups(lang, d).map((g) => (
            <div key={g.id}>
              <h2 className="font-display text-lg font-bold text-gold">{g.title}</h2>
              <ul className="mt-3 text-sm">
                {g.items.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} className="inline-flex min-h-9 items-center text-sand-200/90 hover:text-white">{i.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-2 border-t border-white/15 py-6 text-xs text-sand-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p>{fmt(d.footer.rights, { year })}</p>
          <Link href={p("/privacy")} className="inline-flex min-h-8 items-center hover:text-white">{d.r2.pvT}</Link>
        </div>
      </div>
    </footer>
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
