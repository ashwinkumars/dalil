import { photoOf } from "@/data/cities";
import { SafeImg } from "./SafeImg";

/** A Commons photo with the credit its licence asks for, or a big emoji when there is no free photo */
export function CityPhoto({ k, alt, emoji = "📍", credit, className = "", eager = false }: { k?: string; alt: string; emoji?: string; credit?: string; className?: string; eager?: boolean }) {
  const p = photoOf(k);
  return (
    <figure className={`relative overflow-hidden bg-sand-100 ${className}`}>
      <span aria-hidden className="absolute inset-0 grid place-items-center text-6xl opacity-60">{emoji}</span>
      {p ? <SafeImg src={p.u} alt={alt} width={p.w} height={p.h} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" className="relative size-full object-cover" /> : null}
      {p && credit ? <figcaption className="absolute bottom-0 end-0 z-10 max-w-full truncate rounded-ss-lg bg-night/75 px-2 py-0.5 text-[0.65rem] text-white"><a href={p.page} target="_blank" rel="noopener nofollow">{credit}: {p.by}, {p.lic}</a></figcaption> : null}
    </figure>
  );
}
export const TAG_EMOJI = { beach: "🏖️", nature: "⛰️", history: "🏰", art: "🎨", food: "🍢", buzz: "🎡", calm: "🌿" } as const;
