"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Play, X } from "lucide-react";
import { UniLogo } from "./UniLogo";
import { youtubeId } from "@/data/media-types";
import type { Kind } from "@/lib/kind";
import { kindStyle } from "@/lib/kind";

export type TourCard = {
  slug: string;
  name: string;
  initials: string;
  website: string;
  logo?: string;
  hero?: string;
  emirate: string;
  emirateLabel: string;
  kind: Kind;
  kindLabel: string;
  tour?: string;
  video?: { url: string; title?: string };
};

export type ToursLabels = {
  all: string;
  t360: string;
  tVideo: string;
  type: string;
  start: string;
  watch: string;
  empty: string;
  close: string;
  emirate: string;
};

const BG = ["bg-sun", "bg-electric", "bg-palm", "bg-gold", "bg-night-3"];

export function ToursGrid({ lang, cards, emirates, labels }: { lang: string; cards: TourCard[]; emirates: [string, string][]; labels: ToursLabels }) {
  const [em, setEm] = useState("");
  const [type, setType] = useState<"" | "360" | "video">("");
  const [playing, setPlaying] = useState<TourCard | null>(null);

  const list = useMemo(
    () =>
      cards.filter((c) => (!em || c.emirate === em) && (!type || (type === "360" ? !!c.tour : !!c.video))),
    [cards, em, type],
  );

  const chip = (on: boolean) =>
    `inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-night px-4 text-sm font-bold transition ${on ? "bg-night text-white" : "bg-white hover:bg-sand-100"}`;

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={labels.type}>
          <button type="button" className={chip(type === "")} onClick={() => setType("")}>{labels.all}</button>
          <button type="button" className={chip(type === "360")} onClick={() => setType("360")}>🥽 {labels.t360}</button>
          <button type="button" className={chip(type === "video")} onClick={() => setType("video")}>▶ {labels.tVideo}</button>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label={labels.emirate}>
          <button type="button" className={`${chip(em === "")} shrink-0`} onClick={() => setEm("")}>{labels.all}</button>
          {emirates.map(([id, label]) => (
            <button key={id} type="button" className={`${chip(em === id)} shrink-0`} onClick={() => setEm(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? <p className="card mt-8 p-6 text-muted">{labels.empty}</p> : null}

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, n) => {
          const vid = c.video ? youtubeId(c.video.url) : null;
          const img = c.hero ?? (vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : undefined);
          return (
            <li key={c.slug} className="card flex flex-col overflow-hidden">
              <div className={`relative h-44 border-b-2 border-night ${BG[n % BG.length]}`}>
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
                ) : null}
                <div className="absolute start-3 top-3 flex gap-1.5">
                  {c.tour ? <span className="sticker tilt-l bg-electric text-white">🥽 360°</span> : null}
                  {c.video ? <span className="sticker tilt-r bg-sun text-white">▶ {labels.tVideo}</span> : null}
                </div>
                <div className="absolute -bottom-7 start-4">
                  <UniLogo name={c.name} logo={c.logo} website={c.website} initials={c.initials} size="md" />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5 pt-9">
                <h2 className="font-display text-lg font-extrabold leading-tight">
                  <Link href={`/${lang}/universities/${c.slug}`} className="hover:underline">{c.name}</Link>
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
                  📍 {c.emirateLabel}
                  <span className={`rounded-full px-2 py-0.5 text-xs ${kindStyle[c.kind].bg} ${kindStyle[c.kind].fg} ring-1 ring-night`}>{c.kindLabel}</span>
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {c.tour ? (
                    <a href={c.tour} target="_blank" rel="noopener" className="btn-pop inline-flex h-11 items-center gap-2 rounded-xl bg-electric px-4 text-sm font-bold text-white">
                      <Compass className="size-4" aria-hidden /> {labels.start}
                    </a>
                  ) : null}
                  {c.video && vid ? (
                    <button type="button" onClick={() => setPlaying(c)} className="btn-pop inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold">
                      <Play className="size-4 fill-current" aria-hidden /> {labels.watch}
                    </button>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {playing && playing.video ? (
        <div role="dialog" aria-modal="true" aria-label={playing.name} className="fixed inset-0 z-50 flex items-center justify-center bg-night/80 p-4" onClick={() => setPlaying(null)}>
          <div className="card w-full max-w-4xl overflow-hidden bg-night" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b-2 border-night bg-white p-3">
              <p className="truncate font-display font-bold">{playing.name}</p>
              <button type="button" onClick={() => setPlaying(null)} className="btn-pop flex size-10 items-center justify-center rounded-full bg-white" aria-label={labels.close}>
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId(playing.video.url)}?autoplay=1&rel=0`}
                title={playing.video.title ?? playing.name}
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
