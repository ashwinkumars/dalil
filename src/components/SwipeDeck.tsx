"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, RotateCcw, X } from "lucide-react";
import type { Priority } from "@/lib/match";
import { fmt } from "@/i18n/format";

import type { DeckLabels } from "@/lib/deck";
export type { DeckLabels };

export const DECK: { p: Priority; emoji: string; bg: string; fg: string }[] = [
  { p: "recognition", emoji: "🛂", bg: "bg-white", fg: "text-night" },
  { p: "brand", emoji: "🌍", bg: "bg-electric", fg: "text-white" },
  { p: "cost", emoji: "💸", bg: "bg-palm", fg: "text-white" },
  { p: "housing", emoji: "🛏️", bg: "bg-sun", fg: "text-white" },
  { p: "scholarship", emoji: "🏅", bg: "bg-sand-100", fg: "text-night" },
  { p: "career", emoji: "🚀", bg: "bg-gold", fg: "text-night" },
  { p: "flex", emoji: "🌙", bg: "bg-night-3", fg: "text-white" },
  { p: "federal", emoji: "🏛️", bg: "bg-palm", fg: "text-white" },
];

const THRESHOLD = 90;

/**
 * Swipe right = "that's me", left = "not me". Works with touch, mouse, the two buttons, and ← / → keys.
 * In RTL the gesture is the same physical direction (right = yes) so the buttons and colours stay consistent.
 */
export function SwipeDeck({
  labels,
  onDone,
  compact = false,
}: {
  labels: DeckLabels;
  onDone: (liked: Priority[]) => void;
  compact?: boolean;
}) {
  const [i, setI] = useState(0);
  const [liked, setLiked] = useState<Priority[]>([]);
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState<0 | 1 | -1>(0);
  const start = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const done = useRef(false);

  const decide = useCallback(
    (yes: boolean) => {
      if (fly || i >= DECK.length) return;
      setFly(yes ? 1 : -1);
      const card = DECK[i];
      setTimeout(() => {
        const next = yes ? [...liked, card.p] : liked;
        setLiked(next);
        setFly(0);
        setDx(0);
        const ni = i + 1;
        setI(ni);
        if (ni >= DECK.length && !done.current) {
          done.current = true;
          onDone(next);
        }
      }, 260);
    },
    [fly, i, liked, onDone],
  );

  const undo = () => {
    if (i === 0 || fly) return;
    const prev = DECK[i - 1];
    setLiked((l) => l.filter((x) => x !== prev.p));
    setI(i - 1);
    done.current = false;
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && ["INPUT", "SELECT", "TEXTAREA"].includes(t.tagName)) return;
      if (e.key === "ArrowRight") decide(true);
      if (e.key === "ArrowLeft") decide(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [decide]);

  const onDown = (e: React.PointerEvent) => {
    start.current = e.clientX;
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (start.current === null) return;
    setDx(e.clientX - start.current);
  };
  const onUp = () => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    if (dx > THRESHOLD) decide(true);
    else if (dx < -THRESHOLD) decide(false);
    else setDx(0);
  };

  const h = compact ? "h-[19rem]" : "h-[22rem] sm:h-[24rem]";
  const visible = DECK.slice(i, i + 3);

  return (
    <div className="mx-auto w-full max-w-sm select-none">
      <div className={`relative ${h}`} dir="ltr">
        {visible
          .map((c, k) => {
            const top = k === 0;
            const x = top ? (fly ? fly * 520 : dx) : 0;
            const rot = top ? x / 14 : k === 1 ? -4 : 5;
            const yesO = top ? Math.max(0, Math.min(1, x / THRESHOLD)) : 0;
            const noO = top ? Math.max(0, Math.min(1, -x / THRESHOLD)) : 0;
            return (
              <div
                key={c.p}
                role={top ? "group" : undefined}
                aria-roledescription={top ? "card" : undefined}
                aria-hidden={!top}
                onPointerDown={top ? onDown : undefined}
                onPointerMove={top ? onMove : undefined}
                onPointerUp={top ? onUp : undefined}
                onPointerCancel={top ? onUp : undefined}
                className={`card absolute inset-0 flex touch-pan-y flex-col justify-between p-6 ${c.bg} ${c.fg} ${top ? "cursor-grab active:cursor-grabbing" : ""}`}
                style={{
                  transform: `translateX(${x}px) translateY(${k * 8}px) rotate(${rot}deg) scale(${1 - k * 0.04})`,
                  transition: dragging && top ? "none" : "transform .26s cubic-bezier(.2,.8,.2,1)",
                  zIndex: 10 - k,
                }}
              >
                <span className="text-6xl leading-none sm:text-7xl" aria-hidden>
                  {c.emoji}
                </span>
                <p className="font-display text-[1.75rem] font-extrabold leading-[1.1] sm:text-[2rem]" dir="auto">
                  {labels.cards[c.p]}
                </p>
                <span className="text-sm font-semibold opacity-80">{fmt(labels.progress, { n: i + k + 1, total: DECK.length })}</span>
                {top ? (
                  <>
                    <span className="sticker absolute end-5 top-5 rotate-12 bg-ok text-white" style={{ opacity: yesO }}>
                      {labels.yes}
                    </span>
                    <span className="sticker absolute start-5 top-5 -rotate-12 bg-risk text-white" style={{ opacity: noO }}>
                      {labels.no}
                    </span>
                  </>
                ) : null}
              </div>
            );
          })
          .reverse()}
      </div>

      <div className="mt-6 flex items-center justify-center gap-4" dir="ltr">
        <button type="button" onClick={() => decide(false)} className="btn-pop flex size-16 items-center justify-center rounded-full bg-white text-risk" aria-label={labels.no}>
          <X className="size-8" strokeWidth={3} aria-hidden />
        </button>
        <button type="button" onClick={undo} disabled={i === 0} className="btn-pop flex size-11 items-center justify-center rounded-full bg-white text-night disabled:opacity-40" aria-label={labels.undo}>
          <RotateCcw className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={() => decide(true)} className="btn-pop flex size-16 items-center justify-center rounded-full bg-sun text-white" aria-label={labels.yes}>
          <Heart className="size-8 fill-current" aria-hidden />
        </button>
      </div>
      <p className="mx-auto mt-4 w-fit rounded-full bg-white/90 px-3 py-1 text-center text-sm font-semibold text-night">{labels.hint}</p>
    </div>
  );
}

