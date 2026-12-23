"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe, Menu, X, Check } from "lucide-react";
import { locales, localeNames, type Locale } from "@/i18n/config";

function swapLocale(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  parts[1] = to;
  return parts.join("/") || `/${to}`;
}

export function LangSwitcher({ lang, label }: { lang: Locale; label: string }) {
  const pathname = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className="inline-flex h-11 items-center gap-1.5 rounded-full border border-night/10 bg-white px-3 text-sm font-medium text-night hover:border-night/25"
      >
        <Globe className="size-4" aria-hidden />
        <span>{localeNames[lang]}</span>
      </button>
      {open ? (
        <ul
          role="listbox"
          className="absolute end-0 z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-night/10 bg-white py-1 shadow-[var(--shadow-lift)]"
        >
          {locales.map((l) => (
            <li key={l}>
              <Link
                href={swapLocale(pathname, l)}
                hrefLang={l}
                lang={l}
                onClick={() => {
                  try {
                    document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
                  } catch {}
                  setOpen(false);
                }}
                className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-sand-100"
                role="option"
                aria-selected={l === lang}
              >
                {localeNames[l]}
                {l === lang ? <Check className="size-4 text-palm" aria-hidden /> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function MobileMenu({
  items,
  cta,
  labels,
}: {
  items: { href: string; label: string; emoji: string }[];
  cta: { href: string; label: string };
  labels: { menu: string; close: string };
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("dalil:menu", on);
    return () => window.removeEventListener("dalil:menu", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={labels.menu}
        aria-expanded={open}
        className="hidden size-11 items-center justify-center rounded-full border border-night/10 bg-white md:inline-flex"
      >
        <Menu className="size-5" aria-hidden />
      </button>
      {open ? (
        <div className="fixed inset-0 z-[60] flex flex-col bg-sand-50" role="dialog" aria-modal="true" aria-label={labels.menu}>
          <div className="flex items-center justify-end p-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={labels.close}
              className="inline-flex size-11 items-center justify-center rounded-full bg-white shadow-[var(--shadow-card)]"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 pb-6">
            <ul className="mx-auto grid max-w-2xl grid-cols-2 gap-3">
              {items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={pathname === i.href ? "page" : undefined}
                    className="flex min-h-20 flex-col justify-between gap-1 rounded-2xl border-2 border-night bg-white p-3 font-display text-base font-bold leading-tight aria-[current=page]:bg-gold"
                  >
                    <span className="text-2xl" aria-hidden>{i.emoji}</span>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-night/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Link
              href={cta.href}
              className="flex h-14 items-center justify-center rounded-2xl bg-sun text-lg font-semibold text-white"
            >
              {cta.label}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
