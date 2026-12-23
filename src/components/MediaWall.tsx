"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { instagramPath, linkedinUrn, youtubeId, type MediaItem } from "@/data/media-types";

export type MediaLabels = {
  play: string;
  kinds: Record<MediaItem["kind"], string>;
};

const kindColor: Record<MediaItem["kind"], string> = {
  campus_tour: "bg-gold text-night",
  student_testimonial: "bg-sun text-white",
  alumni_story: "bg-electric text-white",
  overview: "bg-white text-night",
};

/** Lightweight embed: nothing loads from YouTube until the person taps play. */
function YouTubeCard({ item, labels, uniName }: { item: MediaItem; labels: MediaLabels; uniName: string }) {
  const id = youtubeId(item.url);
  const [on, setOn] = useState(false);
  if (!id) return null;
  return (
    <figure className="card overflow-hidden">
      <div className="relative aspect-video bg-night">
        {on ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={item.title ?? uniName}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 size-full" aria-label={`${labels.play}: ${item.title ?? uniName}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="btn-pop flex size-16 items-center justify-center rounded-full bg-sun text-white group-hover:scale-105">
                <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
              </span>
            </span>
          </button>
        )}
        <span className={`sticker absolute start-3 top-3 tilt-l ${kindColor[item.kind]}`}>{labels.kinds[item.kind]}</span>
      </div>
      {item.title ? <figcaption className="line-clamp-2 border-t-2 border-night p-3 text-sm font-semibold">{item.title}</figcaption> : null}
    </figure>
  );
}

function FrameCard({ src, item, tall }: { src: string; item: MediaItem; labels: MediaLabels; tall?: boolean }) {
  return (
    <figure className="card relative overflow-hidden">
      <span className={`sticker absolute end-3 top-3 z-10 tilt-r ${item.platform === "instagram" ? "bg-sun text-white" : "bg-electric text-white"}`}>
        {item.platform === "instagram" ? "Instagram" : "LinkedIn"}
      </span>
      <iframe src={src} title={item.title ?? item.url} loading="lazy" className={`w-full bg-white ${tall ? "h-[560px]" : "h-[480px]"}`} allowFullScreen />
    </figure>
  );
}

export function MediaWall({ items, labels, uniName }: { items: MediaItem[]; labels: MediaLabels; uniName: string }) {
  const yt = items.filter((x) => x.platform === "youtube");
  const social = items.filter((x) => x.platform !== "youtube");
  return (
    <div className="grid gap-5">
      {yt.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {yt.map((it) => (
            <YouTubeCard key={it.url} item={it} labels={labels} uniName={uniName} />
          ))}
        </div>
      ) : null}
      {social.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {social.map((it) => {
            if (it.platform === "instagram") {
              const p = instagramPath(it.url);
              return p ? <FrameCard key={it.url} src={`https://www.instagram.com/${p}/embed`} item={it} labels={labels} tall /> : null;
            }
            const urn = linkedinUrn(it.url);
            return urn ? <FrameCard key={it.url} src={`https://www.linkedin.com/embed/feed/update/${urn}`} item={it} labels={labels} /> : null;
          })}
        </div>
      ) : null}
    </div>
  );
}
