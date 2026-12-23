import Link from "next/link";
import { htmlLang, intlLocale, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmt, money } from "@/i18n/format";
import { countryName, fallbackRates } from "@/data/countries";
import { gulf } from "@/data/countries-gcc";
import { feeStats, yearCost } from "@/lib/big4";

/** Typical tuition and living costs in the six countries, in one currency. Without `cur`, each country's own. */
export function CountryCosts({ lang, d, cur }: { lang: Locale; d: Dict; cur?: string }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {gulf.map((g) => {
        const s = feeStats(g.id);
        const f = (aed: number) => {
          const v = aed * (cur ? (fallbackRates[cur] ?? 1) : 1 / g.aedPer);
          const step = v > 5000 ? 100 : 10;
          return money(Math.round(v / step) * step, cur ?? g.currency, intlLocale[lang]);
        };
        const link = "inline-flex min-h-11 items-center underline";
        return (
          <li key={g.id} className="card p-5">
            <h3 className="font-display text-xl font-bold"><Link href={`/${lang}/countries/${g.slug}`} className="underline underline-offset-4">{countryName(g.id, htmlLang[lang])}</Link></h3>
            <dl className="mt-2 grid gap-1 text-sm">
              <div><dt className="inline font-semibold">{d.r2.b4Tuition}: </dt><dd className="inline">{s ? (s.q1 === s.q3 ? f(s.q1) : `${f(s.q1)} – ${f(s.q3)}`) : d.r2.pubNot}</dd>{s ? <dd className="text-xs text-muted">{fmt(d.r2.b4Gulf, { n: s.n })}</dd> : null}</div>
              <div><dt className="inline font-semibold">{d.r2.b4Living}: </dt><dd className="inline">{f(yearCost(g.id).living)}</dd></div>
            </dl>
            <p className="mt-3 flex flex-wrap gap-x-4 text-sm font-bold text-palm">
              <Link className={link} href={`/${lang}/cost/${g.slug}`}>{d.nav.cost}</Link>
              <Link className={link} href={`/${lang}/scholarships/${g.slug}`}>{d.v3.nav_scholarships}</Link>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
