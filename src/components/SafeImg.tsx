"use client";

import { useEffect, useRef, useState } from "react";

/** <img> that hides itself if the remote file fails — including failures before hydration. */
export function SafeImg(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    const i = ref.current;
    if (i && i.complete && i.naturalWidth === 0) setBad(true);
  }, []);
  if (bad) return null;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img ref={ref} referrerPolicy="no-referrer" {...props} onError={() => setBad(true)} />;
}
