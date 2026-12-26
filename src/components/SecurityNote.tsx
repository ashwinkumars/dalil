import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { htmlLang, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import type { CountryId } from "@/data/types";
import { countryName } from "@/data/countries";
import { fmt } from "@/i18n/format";
import { SECURITY } from "@/data/security";

/** Current travel advice, next to every page that talks about moving to or living in a Gulf country */
export function SecurityNote({ lang, d, country, className = "" }: { lang: Locale; d: Dict; country?: CountryId; className?: string }) {
  const s = d.sec;
  const text = !country ? s.all : country === "SA" ? s.sa : fmt(s.one, { country: countryName(country, htmlLang[lang]) });
  const l = SECURITY[country ?? "ALL"];
  return (
    <aside aria-label={s.t} className={`rounded-2xl border-2 border-warn bg-warn-soft p-4 text-night sm:p-5 ${className}`}>
      <h2 className="flex items-center gap-2 font-display text-lg font-extrabold sm:text-xl"><TriangleAlert className="size-5 shrink-0 text-warn" aria-hidden />{s.t}</h2>
      <p className="mt-2 leading-relaxed"><b>{text}</b></p>
      <details className="mt-1" open={!!country}>
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-4">{s.more}</summary>
        <p className="leading-relaxed">{s.b}</p>
        <p className="mt-2 leading-relaxed">{s.do}</p>
      </details>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 text-sm">
        <a href={l.uk} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-bold underline">{s.uk}</a>
        <a href={l.us} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-bold underline">{s.us}</a>
        <Link href="/en/blog/is-it-safe-to-study-in-the-gulf" hrefLang="en" className="inline-flex min-h-11 items-center font-bold underline">{d.n1.fc_safety}</Link>
        <span className="text-night/70">{s.chk}</span>
      </p>
    </aside>
  );
}
