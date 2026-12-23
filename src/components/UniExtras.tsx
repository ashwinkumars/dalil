import Link from "next/link";
import type { University } from "@/data/types";
import type { Dict } from "@/i18n/dictionaries";
import { htmlLang, intlLocale, type Locale } from "@/i18n/config";
import { fmt, money } from "@/i18n/format";
import { cOf, countryById, curOf } from "@/data/countries-gcc";
import { countryName, flag } from "@/data/countries";
import { uniLife } from "@/data/uni-life";
import { homeCampus } from "@/data/home-campus";
import { threads } from "@/data/threads";
import { parentInfo } from "@/data/parents-gulf";
import { guides } from "@/data/country-guides";
import { regionCost } from "@/lib/cost";

type P = { u: University; lang: Locale; d: Dict };
const Src = ({ href, label }: { href: string; label: string }) => (
  <a href={href} target="_blank" rel="noopener nofollow" className="ms-1 inline-flex min-h-6 items-center text-sm font-bold text-palm underline">
    {label}
  </a>
);

export function VisaHousing({ u, lang, d }: P) {
  const t = d.r2;
  const c = cOf(u);
  const life = uniLife[u.slug];
  const rc = regionCost(u.emirate);
  const cur = countryById(c).currency;
  const loc = (aed: number) => money(Math.round(aed / countryById(c).aedPer), cur, intlLocale[lang]);
  const range = ([a, b]: [number, number]) => `${loc(a)}–${loc(b)}`;
  const visa = guides[c]?.visa;
  const block = "card p-5";
  return (
    <section aria-labelledby="visa-housing">
      <h2 id="visa-housing" className="scroll-mt-24 font-display text-3xl font-extrabold">🛂 {t.vhT}</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={block}>
          <h3 className="font-display text-xl font-bold">{t.vhVisa}</h3>
          <p className="mt-3 text-sm font-bold text-muted">{t.vhSays}</p>
          {life?.v ? <p><span lang="en">{life.v[0]}</span> <Src href={life.v[1]} label={t.srcOpen} /></p> : <p>{t.vhNoV}</p>}
          {visa ? (
            <>
              <p className="mt-3 text-sm font-bold text-muted">{fmt(t.vhCountry, { country: countryName(c, htmlLang[lang]) })}</p>
              <p lang="en">{visa}</p>
            </>
          ) : null}
          <p className="mt-3 text-sm text-muted">{t.vhStep}</p>
        </div>
        <div className={block}>
          <h3 className="font-display text-xl font-bold">{t.vhHouse}</h3>
          <p className="mt-3 text-sm font-bold text-muted">{t.vhSays}</p>
          {life?.h ? <p><span lang="en">{life.h[0]}</span> <Src href={life.h[1]} label={t.srcOpen} /></p> : u.housing?.note ? <p lang="en">{u.housing.note}</p> : <p>{t.vhNoH}</p>}
          <p className="mt-3 text-sm font-bold text-muted">{t.vhRent}</p>
          <p>
            {fmt(t.vhRentD, { shared: range(rc.rent.shared), studio: range(rc.rent.studio), city: rc.city || d.emirates[u.emirate] })}
            {rc.url ? <Src href={rc.url} label={t.srcOpen} /> : null}
          </p>
          <p className="mt-3 text-sm text-muted" lang="en">{parentInfo[c].health}</p>
        </div>
      </div>
    </section>
  );
}

export function BranchVsHome({ u, lang, d }: P) {
  const h = homeCampus[u.slug];
  if (!h) return null;
  const t = d.r2;
  const f = u.fees?.bachelor ?? u.fees?.master ?? u.fees?.mba;
  const cur = curOf(u);
  const m = (n: number) => money(n, cur, intlLocale[lang]);
  const rows: [string, React.ReactNode, React.ReactNode][] = [
    [t.brWhere, `${flag(cOf(u))} ${u.city}`, <span key="c" lang="en">{flag(u.homeCountry)} {h.city}</span>],
    [
      t.brFeeAny,
      f ? `${m(f[0])}${f[1] !== f[0] ? ` – ${m(f[1])}` : ""}` : t.pubNot,
      <span key="f">{h.fee ? <span lang="en">{h.fee}</span> : t.pubNot} <Src href={h.url} label={t.srcOpen} /></span>,
    ],
    [t.brLic, <span key="l" lang="en">{u.authority ?? (u.regulators.mohesr ? "UAE Ministry of Higher Education (CAA)" : u.regulators.khda ? "KHDA, Dubai" : (u.regulators.local ?? t.pubNot))}</span>, countryName(u.homeCountry, htmlLang[lang])],
  ];
  return (
    <section aria-labelledby="branch">
      <h2 id="branch" className="font-display text-3xl font-extrabold">⚖️ {t.brT}</h2>
      <p className="mt-2 text-muted">{t.brD}</p>
      <div className="card mt-4 overflow-hidden">
        <table className="w-full table-fixed text-sm sm:text-base">
          <thead className="bg-gold">
            <tr>
              <td className="w-[26%] p-3" />
              <th scope="col" className="p-3 text-start">{t.brHere}</th>
              <th scope="col" className="p-3 text-start">{t.brHome}</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-night/10 align-top">
            {rows.map(([l, a, b]) => (
              <tr key={l}>
                <th scope="row" className="break-words bg-sand-50 p-3 text-start text-xs font-bold sm:text-sm">{l}</th>
                <td className="break-words p-3">{a}</td>
                <td className="break-words p-3">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t-2 border-night/10 p-4">
          <p><b>{t.brMove}:</b> {h.move ? <><span lang="en">{h.move[0]}</span> <Src href={h.move[1]} label={t.srcOpen} /></> : t.brMoveNone}</p>
          <p className="mt-2 text-sm text-muted">{t.brAsk}</p>
        </div>
      </div>
    </section>
  );
}

export function Reviews({ u, d }: P) {
  const t = d.r2;
  const q = encodeURIComponent(`"${u.name}"`);
  const plain = encodeURIComponent(`${u.name} ${u.city}`);
  const list = threads[u.slug] ?? [];
  const sites: [string, string][] = [
    ["Google Maps", `https://www.google.com/maps/search/?api=1&query=${plain}`],
    ["Reddit", `https://www.reddit.com/search/?q=${q}`],
    ["Quora", `https://www.quora.com/search?q=${encodeURIComponent(u.name)}`],
    ["Facebook", `https://www.facebook.com/search/pages/?q=${encodeURIComponent(u.name)}`],
    ["YouTube", `https://www.youtube.com/results?search_query=${encodeURIComponent(`${u.name} student review`)}`],
    ["LinkedIn", `https://www.linkedin.com/search/results/schools/?keywords=${encodeURIComponent(u.name)}`],
  ];
  return (
    <section aria-labelledby="reviews">
      <h2 id="reviews" className="scroll-mt-24 font-display text-3xl font-extrabold">💬 {t.rvT}</h2>
      <p className="mt-2 text-muted">{list.length ? t.rvD : t.rvNone}</p>
      {list.length ? (
        <ul className="mt-4 grid gap-2.5" lang="en">
          {list.map((x) => (
            <li key={x.u}>
              <a href={x.u} target="_blank" rel="noopener nofollow ugc" className="flex min-h-12 items-center gap-3 rounded-2xl border-2 border-night bg-white p-3 font-semibold hover:bg-sand-100">
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${x.s === "Reddit" ? "bg-sun-soft text-sun-dark" : "bg-electric-soft text-electric"}`}>{x.s}{x.sub ? ` r/${x.sub}` : ""}</span>
                <span className="min-w-0 flex-1 break-words">{x.t}</span>
                <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-4 text-sm font-bold">{t.rvSearch}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {sites.map(([l, h]) => (
          <li key={l}>
            <a href={h} target="_blank" rel="noopener nofollow" className="btn-pop inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold">{l}</a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{t.rvTip}</p>
    </section>
  );
}

export function ApplyCard({ u, lang, d }: P) {
  const t = d.r2;
  return (
    <section className="card grid gap-3 bg-gold p-5">
      <h2 className="font-display text-xl font-extrabold">{fmt(t.applyT, { name: u.shortName ?? u.name })}</h2>
      <p className="text-sm font-medium">{t.applyD}</p>
      <Link href={`/${lang}/apply?uni=${u.slug}`} className="btn-pop inline-flex min-h-12 items-center justify-center rounded-2xl bg-sun px-5 font-bold text-white">{t.applyB}</Link>
      <Link href={`/${lang}/checklist?uni=${u.slug}`} className="inline-flex min-h-11 items-center justify-center font-bold underline">{t.applyL}</Link>
    </section>
  );
}
