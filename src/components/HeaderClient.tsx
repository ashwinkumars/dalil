"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe, Check } from "lucide-react";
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
