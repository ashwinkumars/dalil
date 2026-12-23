"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Play, X } from "lucide-react";
import { UniLogo } from "./UniLogo";
import { More } from "./ScholarshipFinder";
import { FilterBar, useUrlFilters, type FilterLabels } from "./FilterBar";
import { countryOptions, regionOptions } from "@/lib/geo";
import { youtubeId } from "@/data/media-types";
import type { Kind } from "@/lib/kind";
import type { CountryId, RegionId, SubjectId } from "@/data/types";
import { flag } from "@/data/countries";
import { fmt } from "@/i18n/format";
import type { Dict } from "@/i18n/dictionaries";

export type TourCard = {
  slug: string;
  name: string;
  initials: string;
  website: string;
  logo?: string;
  hero?: string;
  country: CountryId;
  region: RegionId;
  city: string;
  kind: Kind;
  subjects: SubjectId[];
  tour?: string;
  videos: { url: string; title?: string; kind: string }[];
};

type D = { v5: Dict["v5"]; v3: Dict["v3"]; v2: Dict["v2"]; emirates: Dict["emirates"]; subjects: Dict["subjects"]; more: string; region: string; subject: string; close: string };
const BG = ["bg-sun", "bg-electric", "bg-palm", "bg-gold", "bg-night-3"];
const PAGE = 18;

export function ToursGrid({ lang, intl, cards, d, fl }: { lang: string; intl: string; cards: TourCard[]; d: D; fl: FilterLabels }) {
  const v = d.v5;
  const [f, set, clear] = useUrlFilters({ q: "", country: "", region: "", type: "", kind: "", subject: "" });
  const [shown, setShown] = useState(PAGE);
  const [playing, setPlaying] = useState<{ c: TourCard; i: number } | null>(null);

  const ok = (c: TourCard, skip = "") =>
    (skip === "country" || !f.country || c.country === f.country) &&
    (!f.region || skip === "country" || c.region === f.region) &&
    (!f.type || (f.type === "360" ? !!c.tour : f.type === "story" ? c.videos.some((x) => x.kind !== "campus_tour" && x.kind !== "overview") : c.videos.length > 0)) &&
    (!f.kind || c.kind === f.kind) &&
    (!f.subject || c.subjects.includes(f.subject as SubjectId)) &&
    (!f.q || `${c.name} ${c.city}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => cards.filter((c) => ok(c)), [cards, f]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cOpts = useMemo(() => countryOptions(cards.filter((c) => ok(c, "country")), intl), [cards, f]);
  const pick = (k: string) => (x: string) => {
    setShown(PAGE);
    set(k === "country" ? { country: x, region: "" } : ({ [k]: x } as Partial<typeof f>));
  };
  const kinds = [...new Set(cards.filter((c) => !f.country || c.country === f.country).map((c) => c.kind))];

  useEffect(() => {
    if (!playing) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setPlaying(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [playing]);

  return (
    <div>
      <FilterBar
        labels={fl}
        q={f.q}
        setQ={pick("q")}
        count={list.length}
        countText={fmt(v.t_count, { n: list.length })}
        onClear={() => { clear(); setShown(PAGE); }}
        country={{ key: "country", label: v.country, value: f.country, options: cOpts, set: pick("country") }}
        facets={[
          { key: "region", label: d.region, value: f.region, options: regionOptions(cards, f.country, d.emirates), set: pick("region") },
          { key: "type", label: d.v3.tours_type, value: f.type, options: [{ v: "360", l: d.v3.tours_360 }, { v: "video", l: d.v3.tours_video }, { v: "story", l: d.v2.vk_student_testimonial }], set: pick("type") },
          { key: "kind", label: d.v2.kindFilter, value: f.kind, options: kinds.map((k) => ({ v: k, l: d.v2[`kind_${k}`] })), set: pick("kind") },
          { key: "subject", label: d.subject, value: f.subject, options: (Object.keys(d.subjects) as SubjectId[]).map((s) => ({ v: s, l: d.subjects[s] })), set: pick("subject") },
        ]}
      />

      {list.length === 0 ? <p className="card mt-2 p-6 text-muted">{d.v3.tours_empty}</p> : null}

      <ul className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {list.slice(0, shown).map((c, n) => {
          const first = c.videos[0];
          const vid = first ? youtubeId(first.url) : null;
          const img = vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : c.hero;
          return (
            <li key={c.slug} className="card flex flex-col overflow-hidden">
              <div className={`relative aspect-video border-b-2 border-night ${BG[n % BG.length]}`}>
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
                ) : null}
                {vid ? (
                  <button type="button" onClick={() => setPlaying({ c, i: 0 })} aria-label={`${d.v2.play}: ${c.name}`} className="absolute inset-0 flex items-center justify-center">
                    <span className="btn-pop flex size-14 items-center justify-center rounded-full bg-sun text-white"><Play className="size-6 fill-current" aria-hidden /></span>
                  </button>
                ) : c.tour ? (
                  <a href={c.tour} target="_blank" rel="noopener" aria-label={`${d.v3.tours_start}: ${c.name}`} className="absolute inset-0 flex items-center justify-center">
                    <span className="btn-pop flex size-14 items-center justify-center rounded-full bg-electric text-white"><Compass className="size-7" aria-hidden /></span>
                  </a>
                ) : null}
                {c.tour ? <span className="sticker pointer-events-none absolute start-3 top-3 bg-electric text-white">360°</span> : null}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-3">
                  <UniLogo name={c.name} logo={c.logo} website={c.website} initials={c.initials} size="sm" />
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-extrabold leading-tight sm:text-lg">
                      <Link href={`/${lang}/universities/${c.slug}`} className="hover:underline">{c.name}</Link>
                    </h2>
                    <p className="mt-0.5 truncate text-sm font-medium text-muted">{flag(c.country)} {c.country === "AE" ? d.emirates[c.region] : c.city}</p>
                  </div>
                </div>
                {c.tour || c.videos.length > 1 ? (
                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    {c.tour ? (
                      <a href={c.tour} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-night bg-electric px-3.5 text-sm font-bold text-white">
                        <Compass className="size-4" aria-hidden /> {d.v3.tours_360}
                      </a>
                    ) : null}
                    {c.videos.slice(1, 3).map((x, i) => (
                      <button key={x.url} type="button" onClick={() => setPlaying({ c, i: i + 1 })} className="inline-flex h-11 items-center gap-1.5 rounded-xl border-2 border-night bg-white px-3.5 text-sm font-bold">
                        <Play className="size-3.5 fill-current" aria-hidden /> {d.v2[`vk_${x.kind}` as "vk_overview"] ?? d.v2.vk_overview}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <More n={list.length - shown} onClick={() => setShown(shown + PAGE)} label={d.more} />

      {playing ? (
        <div role="dialog" aria-modal="true" aria-label={playing.c.name} className="fixed inset-0 z-[70] flex items-center justify-center bg-night/90 sm:p-4" onClick={() => setPlaying(null)}>
          <div className="w-full max-w-4xl overflow-hidden border-night bg-night sm:rounded-2xl sm:border-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 bg-white p-3">
              <p className="truncate font-display font-bold">{playing.c.name}</p>
              <button type="button" autoFocus onClick={() => setPlaying(null)} className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-night bg-white" aria-label={d.close}>
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId(playing.c.videos[playing.i].url)}?autoplay=1&rel=0&playsinline=1`}
                title={playing.c.videos[playing.i].title ?? playing.c.name}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
