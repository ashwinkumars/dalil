"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Dict } from "@/i18n/dictionaries";
import { countryName, flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { More } from "./ScholarshipFinder";

export interface FaqRow { cat: string; c: string[]; who: string; q: string; a: string; link: string }
const E: Record<string, string> = { choose: "🎯", admission: "✍️", tests: "📝", fees: "💰", scholarships: "🏅", visa: "🛂", work: "🕒", after: "🎓", housing: "🏠", life: "🌴", safety: "🛡️", parents: "👨‍👩‍👧", dalil: "🧭" };
const GCC = ["AE", "SA", "QA", "OM", "BH", "KW"];
const STOP = new Set("the a an is are do does can i my in of for to how what which when who and or it there".split(" "));

/** People type the word they know; the answer may use another one */
const SAME = ["hostel dorm housing accommodation rent residence flat", "fee cost price tuition expensive cheap", "job work career salary", "safe security war conflict danger crime", "girl women female daughter", "scholarship aid waiver discount funding", "loan finance", "exam test sat ielts toefl emsat", "agent consultant", "permit visa", "marks grade score percentage gpa", "attest attestation equivalency recognised recognition legalis", "muslim islam prayer religion ramadan alcohol"].map((x) => x.split(" "));
const stem = (w: string) => (w.length > 3 ? w.replace(/(ies|([sxzh])es|s)$/, "$2") : w);
const alt = (w: string) => { const k = stem(w); return [k, ...SAME.filter((g) => g.some((x) => x === w || x === k)).flat()]; };

export function FaqRepo({ lang, intl, rows, d, fl, labels }: { lang: string; intl: string; rows: FaqRow[]; d: Dict["n1"]; fl: FilterLabels; labels: { country: string; more: string; read: string } }) {
  const [f, set, clear] = useUrlFilters({ q: "", country: "", topic: "", who: "" });
  const [shown, setShown] = useState(30);
  const words = f.q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w));
  const has = (x: FaqRow, w: string) => { const text = ` ${x.q} ${x.a}`.toLowerCase(); return alt(w).some((k, i) => text.includes(i ? ` ${k}` : k)); };
  const ok = (x: FaqRow, skip = "", any = false) =>
    (skip === "country" || !f.country || !x.c.length || x.c.includes(f.country)) && (skip === "topic" || !f.topic || x.cat === f.topic) && (!f.who || x.who === "b" || x.who === f.who) &&
    (any ? words.some((w) => has(x, w)) : words.every((w) => has(x, w)));
  const list = useMemo(() => {
    const score = (x: FaqRow) => words.reduce((n, w) => n + (x.q.toLowerCase().includes(stem(w)) ? 4 : has({ ...x, a: "" }, w) ? 3 : has(x, w) ? 1 : 0), 0) * 2 + (f.country && x.c.includes(f.country) ? 1 : 0);
    // Best match first: the words in the question, then the chosen country
    const best = (l: FaqRow[]) => (f.country || words.length ? l.sort((a, b) => score(b) - score(a)) : l);
    const l = best(rows.filter((x) => ok(x)));
    if (l.length > 2 || words.length < 2) return l;
    // A long question rarely matches word for word, so add the closest answers
    return [...l, ...best(rows.filter((x) => !l.includes(x) && ok(x, "", true))).slice(0, 8)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, f]);
  const pick = (k: string) => (v: string) => { setShown(30); set({ [k]: v } as Partial<typeof f>); };
  const cats = Object.keys(E);
  return (
    <div>
      <div role="group" aria-label={d.fqTopic} className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {cats.map((c) => <button key={c} type="button" aria-pressed={f.topic === c} onClick={() => pick("topic")(f.topic === c ? "" : c)} className={`h-11 shrink-0 rounded-full border-2 border-night px-4 text-sm font-bold ${f.topic === c ? "bg-gold" : "bg-white"}`}><span aria-hidden>{E[c]}</span> {d[`fc_${c}` as "fc_choose"]}</button>)}
      </div>
      <FilterBar labels={fl} q={f.q} setQ={pick("q")} count={list.length} countText={fmt(d.fqCount, { n: list.length })} onClear={clear}
        country={{ key: "country", label: labels.country, value: f.country, options: GCC.map((c) => ({ v: c, l: countryName(c, intl), emoji: flag(c), n: rows.filter((x) => (!x.c.length || x.c.includes(c)) && (!f.topic || x.cat === f.topic)).length })), set: pick("country") }}
        facets={[{ key: "who", label: d.fqWho, value: f.who, options: [{ v: "s", l: d.fqStud }, { v: "p", l: d.fqPar }], set: pick("who") }]} />
      {list.length === 0 ? <p className="card p-6">{d.fqNone} <Link href="#ask" className="font-bold underline">{d.fqAsk}</Link></p> : null}
      <div className="mt-2 grid gap-3" lang="en">
        {list.slice(0, shown).map((x) => (
          <details key={x.q} className="card group p-0" open={list.length <= 3}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 p-4 font-bold leading-snug sm:text-lg">
              <span aria-hidden className="text-xl">{x.c.length === 1 ? flag(x.c[0]) : E[x.cat]}</span>
              <span className="flex-1">{x.q}</span>
              <span aria-hidden className="text-2xl text-sun transition group-open:rotate-45">+</span>
            </summary>
            <div className="border-t border-night/10 p-4 text-base leading-relaxed sm:text-lg">
              <p>{x.a}</p>
              <p className="mt-2">{x.link.startsWith("http") ? <a href={x.link} target="_blank" rel="noopener nofollow" className="inline-flex min-h-11 items-center break-all text-base font-bold underline">{new URL(x.link).hostname.replace("www.", "")}</a>
                : <Link href={x.link.startsWith("@") ? `/en/blog/${x.link.slice(1)}` : `/${lang}${x.link}`} className="inline-flex min-h-11 items-center text-base font-bold text-sun-dark underline">{labels.read}</Link>}</p>
            </div>
          </details>
        ))}
      </div>
      {list.length > shown ? <More n={list.length - shown} onClick={() => setShown((n) => n + 40)} label={labels.more} /> : null}
    </div>
  );
}
