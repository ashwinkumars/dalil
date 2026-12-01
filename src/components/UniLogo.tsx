"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Official logo → site favicon → initials. Logos are shown for identification only (nominative use).
 */
export function UniLogo({
  name,
  logo,
  website,
  initials,
  size = "md",
  alt,
}: {
  name: string;
  logo?: string;
  website: string;
  initials: string;
  size?: "sm" | "md" | "lg" | "xl";
  alt?: string;
}) {
  let host = "";
  try {
    host = new URL(website).hostname;
  } catch {}
  const sources = [logo, host ? `https://www.google.com/s2/favicons?domain=${host}&sz=128` : undefined].filter(Boolean) as string[];
  const [i, setI] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  // An image can fail before hydration attaches onError — catch that case too.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setI((x) => x + 1);
  }, [i]);
  const box = {
    sm: "size-10 rounded-xl p-1",
    md: "size-14 rounded-2xl p-1.5",
    lg: "size-20 rounded-2xl p-2",
    xl: "size-24 rounded-3xl p-2.5 sm:size-28",
  }[size];
  const txt = { sm: "text-xs", md: "text-sm", lg: "text-lg", xl: "text-2xl" }[size];
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border-2 border-night bg-white ${box}`}>
      {i < sources.length ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={sources[i]}
          alt={alt ?? name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain"
          onError={() => setI((x) => x + 1)}
          onLoad={(e) => {
            // Google returns a 16px globe when it has no icon; treat tiny images as missing
            const img = e.currentTarget;
            if (img.naturalWidth > 0 && img.naturalWidth < 20) setI((x) => x + 1);
          }}
        />
      ) : (
        <span className={`font-display font-extrabold text-night ${txt}`} aria-label={alt ?? name}>
          {initials}
        </span>
      )}
    </span>
  );
}
