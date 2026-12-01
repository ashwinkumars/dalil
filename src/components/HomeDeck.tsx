"use client";

import { useRouter } from "next/navigation";
import { SwipeDeck, type DeckLabels } from "./SwipeDeck";

/** The homepage swipe deck: finishing it jumps straight into the matcher with the vibes pre-filled. */
export function HomeDeck({ lang, labels }: { lang: string; labels: DeckLabels }) {
  const router = useRouter();
  return (
    <SwipeDeck
      labels={labels}
      compact
      onDone={(liked) => router.push(`/${lang}/match?vibe=${liked.join(".") || "none"}`)}
    />
  );
}
