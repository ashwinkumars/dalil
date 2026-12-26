import { ExternalLink } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { htmlLang } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { gulf } from "@/data/countries-gcc";
import { regionName } from "@/lib/geo";
import { rankingEditions } from "@/data/rankings";
import { RANK_KEYS, rankRows } from "@/lib/rank-rows";

/** How to read, sources and links: the same on every rankings page */
export function RankNotes({ lang, d, current }: { lang: Locale; d: Dict; current?: string }) {
  const t = d.n1;
  return (
    <>
      <section className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-2xl font-extrabold">{t.rkHow}</h2>
          <ul className="mt-3 grid gap-3 leading-relaxed">{[t.rkHow1, t.rkHow2, t.rkHow3, t.rkHow4].map((x) => <li key={x} className="flex gap-2"><span aria-hidden>👉</span>{x}</li>)}</ul>
        </div>
        <div className="card bg-gold p-6">
          <h2 className="font-display text-2xl font-extrabold">{t.rkNotT}</h2>
          <p className="mt-3 text-lg leading-relaxed">{t.rkNotB}</p>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-xl font-extrabold">{t.rkBy}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {gulf.filter((g) => g.slug !== current).map((g) => (
            <li key={g.id}><Link href={`/${lang}/rankings/${g.slug}`} className="btn-pop inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold">{g.emoji} {regionName(g.id, htmlLang[lang])} <span className="text-muted">{rankRows().filter((x) => x.country === g.id).length}</span></Link></li>
          ))}
          {current ? <li><Link href={`/${lang}/rankings`} className="btn-pop inline-flex min-h-11 items-center rounded-full bg-night px-4 text-sm font-bold text-white">🌍 {t.navRank}</Link></li> : null}
        </ul>
      </section>
      <section className="mt-10 text-sm">
        <h2 className="font-bold">{t.rkSrc}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-4" lang="en">
          {RANK_KEYS.map((k) => <li key={k}><a href={rankingEditions[k].url} target="_blank" rel="noopener nofollow" className="inline-flex min-h-11 items-center gap-1 underline">{rankingEditions[k].label} {rankingEditions[k].edition} <ExternalLink className="size-3.5" aria-hidden /></a></li>)}
        </ul>
      </section>
    </>
  );
}
