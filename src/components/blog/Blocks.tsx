import Link from "next/link";
import type { CountryId, SubjectId, University } from "@/data/types";
import { universities, uniBySlug } from "@/data/universities";
import { cOf, countryById, curOf, gulf, toAED } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { cities, cityById, cityOf } from "@/data/cities";
import { rankings, rankingEditions, type RankKey } from "@/data/rankings";
import { details } from "@/data/details";
import { pay } from "@/data/pay-gulf";
import { payExtra } from "@/data/pay-extra";
import { scholarshipRows } from "@/lib/scholarships";
import { bestRank } from "@/lib/study";
import { groupOf } from "@/lib/kind";
import { cityCost } from "@/lib/life";
import { money } from "@/i18n/format";
import en from "@/i18n/dictionaries/en";

const m = (n: number, cur: string) => money(n, cur, "en-GB");
const E = "/en";
const T = ({ cap, head, rows }: { cap: string; head: string[]; rows: React.ReactNode[][] }) => (
  <figure className="my-6">
    <figcaption className="mb-2 font-display text-lg font-extrabold">{cap}</figcaption>
    <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label={cap}>
      <table className="w-full text-sm sm:text-base">
        <thead><tr className="bg-gold text-start">{head.map((h) => <th key={h} scope="col" className="whitespace-nowrap p-3 text-start text-sm font-bold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-night/10 align-top">{r.map((c, j) => j ? <td key={j} className="p-3">{c}</td> : <th key={j} scope="row" className="min-w-40 p-3 text-start font-semibold">{c}</th>)}</tr>)}</tbody>
      </table>
    </div>
  </figure>
);
const Note = ({ children }: { children: React.ReactNode }) => <p className="-mt-3 mb-6 text-sm text-muted">{children}</p>;
const U = ({ u }: { u: University }) => <Link href={`${E}/universities/${u.slug}`} className="font-semibold underline decoration-night/30 underline-offset-2">{u.name}</Link>;
const LV = { bachelor: "Bachelor's", master: "Master's", mba: "MBA", phd: "PhD", foundation: "Foundation", diploma: "Diploma" } as const;
type FeeKey = keyof typeof LV;
const range = (f: [number, number] | undefined, cur: string) => (f && f[1] > 0 ? (f[0] === f[1] ? m(f[0], cur) : `${m(f[0], cur)} to ${m(f[1], cur)}`) : f ? "Funded" : undefined);
const rankText = (s: string) => { const r = rankings[s]; return r?.qsWorld ? `QS World ${r.qsWorld.rank.replace("=", "")}` : r?.theWorld ? `THE World ${r.theWorld.rank.replace("=", "")}` : r?.qsArab ? `QS Arab ${r.qsArab.rank.replace("=", "")}` : r?.theArab ? `THE Arab ${r.theArab.rank.replace("=", "")}` : "Not ranked"; };
const TYPE = { pub: "Public", priv: "Private", bran: "Branch campus" } as const;

function filter(a: Record<string, string>) {
  let l = universities.filter((u) =>
    (!a.c || cOf(u) === a.c) && (!a.city || cityOf(u)?.id === a.city) && (!a.region || u.emirate === a.region) && (!a.sub || u.subjects.includes(a.sub as SubjectId)) &&
    (!a.kind || groupOf(u) === a.kind) && (!a.home || a.home.split(",").includes(u.homeCountry)) && (!a.level || (u.levels as string[]).includes(a.level)) && (!a.gender || u.gender === a.gender) &&
    (!a.fee || !!u.fees?.[a.fee as FeeKey]?.[1]) && (!a.ranked || !!rankings[u.slug]));
  if (a.only) l = a.only.split(",").map((s) => uniBySlug(s)).filter(Boolean) as University[];
  if (a.not) l = l.filter((u) => !a.not.split(",").includes(u.slug));
  const k = (a.fee ?? "bachelor") as FeeKey;
  if (a.sort === "fee") l = l.filter((u) => u.fees?.[k]?.[1]).sort((x, y) => toAED(x, x.fees![k]![0]) - toAED(y, y.fees![k]![0]));
  else if (!a.only) l = l.sort((x, y) => bestRank(x.slug) - bestRank(y.slug) || Number(!!y.fees?.[k]) - Number(!!x.fees?.[k]) || x.name.localeCompare(y.name));
  return l;
}
export const countUnis = (a: Record<string, string>) => filter(a).length;

export function DataBlock({ spec }: { spec: string }) {
  const [k, ...rest] = spec.split(/\s+/);
  const a = Object.fromEntries(rest.map((x) => { const i = x.indexOf("="); return i < 0 ? [x, "1"] : [x.slice(0, i), x.slice(i + 1)]; })) as Record<string, string>;
  const cap = a.cap?.replace(/_/g, " ");
  const c = a.c as CountryId | undefined;
  if (k === "unis") {
    const l = filter(a);
    const n = Number(a.n ?? 12);
    const fk = (a.fee ?? "bachelor") as FeeKey;
    const place = a.city ? cityById(a.city)?.name.en : c ? countryName(c, "en") : "the Gulf";
    const anyFee = l.slice(0, n).some((u) => u.fees?.[fk]);
    const q = new URLSearchParams();
    if (c) q.set("country", c); if (a.sub) q.set("subject", a.sub); if (a.kind) q.set("kind", a.kind);
    return (
      <>
        <T cap={cap ?? `${l.length} universities in ${place}`} head={["University", ...(a.city ? [] : ["City"]), "Type", ...(anyFee ? [`${LV[fk]} a year`] : []), "Best ranking"]}
          rows={l.slice(0, n).map((u) => [<U key="u" u={u} />, ...(a.city ? [] : [u.city]), TYPE[groupOf(u)], ...(anyFee ? [range(u.fees?.[fk], curOf(u)) ?? <span key="f" className="text-muted">Ask the university</span>] : []), rankText(u.slug)])} />
        <Note>{l.length > n ? <>Showing {n} of {l.length}. <Link className="font-bold underline" href={`${E}/universities?${q}`}>See and filter all of them</Link>. </> : null}Fees are the published tuition per year where the university shows it, before VAT, housing and books.</Note>
      </>
    );
  }
  if (k === "uni") {
    const u = uniBySlug(a.s)!;
    const r = rankings[u.slug] ?? {};
    const rows: [string, React.ReactNode][] = [["Where", `${u.city}, ${countryName(cOf(u), "en")}`], ["Type", TYPE[groupOf(u)]]];
    if (u.founded) rows.push(["Opened", String(u.founded)]);
    (Object.keys(LV) as FeeKey[]).forEach((f) => { const v = range(u.fees?.[f], curOf(u)); if (v) rows.push([`${LV[f]} tuition a year`, v]); });
    if (u.req?.grade) rows.push(["Minimum school average", `${u.req.grade}%`]);
    if (u.req?.ielts) rows.push(["Minimum IELTS", String(u.req.ielts)]);
    (Object.keys(r) as RankKey[]).filter((x) => r[x]).forEach((x) => rows.push([`${rankingEditions[x].label} ${rankingEditions[x].edition}`, `${r[x]!.rank.replace("=", "")}${r[x]!.uae ? ` (no. ${r[x]!.uae} in ${countryName(cOf(u), "en")})` : ""}`]));
    if (u.housing?.onCampus) rows.push(["Housing", "On campus"]);
    const s = details[u.slug]?.scholarships.length;
    if (s) rows.push(["Scholarships listed", String(s)]);
    return <><T cap={`${u.name}: key facts`} head={["", "What it publishes"]} rows={rows.map(([x, y]) => [x, y])} /><p className="-mt-2 mb-6 flex flex-wrap gap-3"><Link href={`${E}/universities/${u.slug}`} className="btn-pop inline-flex min-h-12 items-center rounded-2xl bg-sun px-5 font-bold text-white">See the full {u.shortName && u.shortName.length < 14 ? u.shortName : "university"} page</Link></p></>;
  }
  if (k === "fees") {
    const u = uniBySlug(a.s)!;
    const l = (u.programs ?? []).filter((p) => p.feeAED).slice(0, Number(a.n ?? 14));
    if (!l.length) return null;
    return <><T cap={`${u.shortName ?? u.name}: tuition by programme`} head={["Programme", "Level", "A year"]} rows={l.map((p) => [p.name, en.levels[p.level] ?? p.level, m(p.feeAED!, curOf(u))])} /><Note>Tuition as published by the university. Books, visa, housing and VAT are extra.</Note></>;
  }
  if (k === "rank") {
    const by = (a.by ?? "qsWorld") as RankKey;
    const l = filter({ ...a, ranked: "1" }).filter((u) => rankings[u.slug]?.[by]).slice(0, Number(a.n ?? 15));
    const n = (s?: string) => (s ? s.replace("=", "") : "–");
    const sorted = [...l].sort((x, y) => Number(rankings[x.slug]![by]!.rank.match(/\d+/)![0]) - Number(rankings[y.slug]![by]!.rank.match(/\d+/)![0]));
    return <><T cap={cap ?? `Ranked universities in ${c ? countryName(c, "en") : "the Gulf"}`} head={["University", ...(c ? [] : ["Country"]), "QS World", "THE World", "QS Arab"]} rows={sorted.map((u) => { const r = rankings[u.slug]!; return [<U key="u" u={u} />, ...(c ? [] : [countryName(cOf(u), "en")]), n(r.qsWorld?.rank), n(r.theWorld?.rank), n(r.qsArab?.rank)]; })} /><Note>QS World 2027, THE World 2027 and QS Arab Region 2027. <Link className="font-bold underline" href={`${E}/rankings${c ? `/${countryById(c).slug}` : ""}`}>Compare every ranked university</Link>.</Note></>;
  }
  if (k === "sch") {
    const l = scholarshipRows().filter((r) => (!c || r.country === c) && (!a.uni || r.slug === a.uni) && (!a.level || r.level === a.level || r.level === "all") && (!a.cover || r.cover === a.cover) && (!a.who || r.forWhom === a.who || r.forWhom === "open") && (!a.type || r.kind === a.type)).slice(0, Number(a.n ?? 10));
    if (!l.length) return null;
    const short = (s: string) => (s.length > 170 ? s.slice(0, s.lastIndexOf(" ", 165)) + "…" : s);
    return <><T cap={cap ?? "Scholarships to check"} head={["Scholarship", "What you get", "Who it is for"]} rows={l.map((r) => [<span key="n">{r.url ? <a href={r.url} target="_blank" rel="noopener nofollow" className="underline">{r.name}</a> : r.name}{a.uni ? null : <span className="block text-sm font-normal text-muted">{r.uni}</span>}</span>, r.value ? short(r.value) : "See the official page", short(r.who)])} /><Note><Link className="font-bold underline" href={`${E}/scholarships${c ? `?country=${c}` : ""}`}>Filter all scholarships</Link> by country, level and cover.</Note></>;
  }
  if (k === "pay") {
    const roles = (a.r ?? "").split(",");
    const lab = (r: string) => en.v5.roles[r as keyof typeof en.v5.roles] ?? r;
    if (c) {
      const l = pay[c].filter((p) => !a.r || roles.includes(p.role)).sort((x, y) => y.avg - x.avg).slice(0, Number(a.n ?? 12));
      const x = c === "AE" ? payExtra.filter((p) => a.x === "all" || (a.x ?? "").split(",").includes(p.key)) : [];
      const cur = countryById(c).currency;
      const rows = [...l.map((p) => ({ ...p, n: lab(p.role) })), ...x.map((p) => ({ ...p, n: p.label }))].sort((p, q) => q.avg - p.avg);
      return <><T cap={cap ?? `Monthly pay in ${countryName(c, "en")}`} head={["Job", "Average", "First job", "Range"]} rows={rows.map((p) => [<a key="a" href={p.url} target="_blank" rel="noopener nofollow" className="underline decoration-night/30">{p.n}</a>, m(p.avg, cur), p.entry ? m(p.entry, cur) : "–", `${m(p.min, cur)} to ${m(p.max, cur)}`])} /><Note>Salaries reported by jobseekers on Naukrigulf, read in December 2026. &ldquo;First job&rdquo; is the average with up to a year of experience.</Note></>;
    }
    return <><T cap={cap ?? "The same job in six countries"} head={["Country", ...roles.map(lab)]} rows={gulf.map((g) => [`${g.emoji} ${countryName(g.id, "en")}`, ...roles.map((r) => { const p = pay[g.id].find((v) => v.role === r); return p ? `${m(p.avg, g.currency)}${g.id === "AE" ? "" : ` (about ${m(Math.round((p.avg * g.aedPer) / 10) * 10, "AED")})`}` : "–"; })])} /><Note>Average monthly pay reported on Naukrigulf, December 2026.</Note></>;
  }
  if (k === "cost") {
    const l = (a.city ? a.city.split(",").map((s) => cityById(s)!) : cities.filter((x) => !c || x.country === c)).filter((x) => x && cityCost(x));
    return <><T cap={cap ?? "What a month costs a student"} head={["City", "Shared room", "Studio", "Transport", "Food, phone and fun"]} rows={l.map((x) => { const v = cityCost(x)!; const f = (n: number) => m(n, v.cur); return [<Link key="c" href={`${E}/life/${x.id}`} className="underline">{x.name.en}</Link>, `${f(v.shared[0])} to ${f(v.shared[1])}`, `${f(v.studio[0])} to ${f(v.studio[1])}`, f(v.transport), f(v.living)]; })} /><Note>Numbeo prices, December 2026, and public rental listings for the smaller emirates. <Link className="font-bold underline" href={`${E}/cost-calculator`}>Work out your own total</Link>.</Note></>;
  }
  if (k === "climate") {
    const d = "Jan 24.0 13.7|Feb 24.6 –|Mar 27.9 –|Apr 32.4 –|May 36.8 –|Jun 38.8 –|Jul 40.6 –|Aug 40.4 29.3|Sep 38.7 –|Oct 35.1 –|Nov 30.5 –|Dec 26.2 –".split("|").map((x) => x.split(" "));
    const feel = ["Beach and outdoor cafés", "Best month to visit", "Warm, still pleasant", "Hot afternoons", "Pool weather", "Life moves indoors", "Very hot", "Very hot and humid", "Hot, term starts", "Evenings open up", "Lovely", "Mild, busy season"];
    return <><T cap="Dubai weather by month" head={["Month", "Average high", "What it feels like"]} rows={d.map((x, i) => [x[0], `${x[1]}°C`, feel[i]])} /><Note>Average highs from the World Meteorological Organization.</Note></>;
  }
  if (k === "places") {
    const l = a.city.split(",").flatMap((id) => { const x = cityById(id)!; return x.places.filter((p) => !a.free || p.free).map((p) => ({ p, x })); }).slice(0, Number(a.n ?? 14));
    return <ul className="my-6 grid grid-cols-1 gap-3 sm:grid-cols-2">{l.map(({ p, x }) => <li key={x.id + p.name} className="card p-4"><b>{p.name}</b>{a.city.includes(",") ? <span className="text-sm text-muted"> ({x.name.en})</span> : null}<p className="mt-1 text-base leading-relaxed">{p.text}</p></li>)}</ul>;
  }
  if (k === "vs") {
    const [x, y] = [cityById(a.a)!, cityById(a.b)!];
    const cx = cityCost(x), cy = cityCost(y);
    const n = (id: string) => universities.filter((u) => cityOf(u)?.id === id).length;
    const f = (c0: typeof cx, i: "shared" | "studio") => (c0 ? `${m(c0[i][0], c0.cur)} to ${m(c0[i][1], c0.cur)}` : "–");
    return <T cap={`${x.name.en} and ${y.name.en} side by side`} head={["", x.name.en, y.name.en]} rows={[["Universities on Dalil", n(x.id), n(y.id)], ["Shared room a month", f(cx, "shared"), f(cy, "shared")], ["Studio a month", f(cx, "studio"), f(cy, "studio")], ["Transport a month", cx ? m(cx.transport, cx.cur) : "–", cy ? m(cy.transport, cy.cur) : "–"], ["Food, phone and fun", cx ? m(cx.living, cx.cur) : "–", cy ? m(cy.living, cy.cur) : "–"], ["Weather", x.weather, y.weather], ["Getting around", x.around, y.around]]} />;
  }
  throw new Error(`Unknown block: ${spec}`);
}
