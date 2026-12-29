"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildingPhoto } from "@/data/building-photos";

/**
 * Fills its (relative) parent with a photo of the university's own building.
 * When there is no confirmed photo, or the file fails, the parent's colour shows with a plain sign.
 */
export function CampusPhoto({ photo, name, credit, eager, className = "" }: { photo?: BuildingPhoto; name: string; credit: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    const i = ref.current;
    if (i && i.complete && i.naturalWidth === 0) setBad(true);
  }, []);
  if (!photo || bad) return <span aria-hidden className="dunes absolute inset-0 opacity-25" />;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={photo.u} alt={name} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" referrerPolicy="no-referrer" onError={() => setBad(true)} className={`absolute inset-0 size-full object-cover ${className}`} />
      {photo.by && photo.page ? (
        <a href={photo.page} target="_blank" rel="noopener nofollow" dir="ltr" className="absolute bottom-1.5 end-1.5 z-[1] max-w-[75%] truncate rounded-md bg-night/75 px-1.5 py-0.5 text-[0.65rem] font-medium leading-tight text-white">
          {credit}: {photo.by}, {photo.lic}
        </a>
      ) : null}
    </>
  );
}
