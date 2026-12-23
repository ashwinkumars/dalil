"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Plus, Check, Scale } from "lucide-react";

const KEY = "dalil:compare";
const EVT = "dalil:compare";
const MAX = 3;

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.slice(0, MAX) : [];
  } catch {
    return [];
  }
}
function write(v: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v.slice(0, MAX)));
  } catch {}
  window.dispatchEvent(new Event(EVT));
}

/** Replace the comparison list, e.g. with the top three matches */
export const setCompare = (slugs: string[]) => write(slugs.slice(0, MAX));

let cache = "[]";
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}
function snapshot() {
  const s = JSON.stringify(read());
  if (s !== cache) cache = s;
  return cache;
}

export function useCompare(): [string[], (slug: string) => void, () => void] {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const list = JSON.parse(raw) as string[];
  const toggle = (slug: string) => {
    const cur = read();
    write(cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug].slice(-MAX));
  };
  const clear = () => write([]);
  return [list, toggle, clear];
}

export function CompareButton({ slug, label, small = false }: { slug: string; label: string; small?: boolean }) {
  const [list, toggle] = useCompare();
  const on = list.includes(slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      aria-pressed={on}
      className={`relative z-10 inline-flex items-center gap-1.5 rounded-full border font-medium transition ${
        small ? "h-10 px-3.5 text-sm" : "h-11 px-4 text-sm"
      } ${on ? "border-palm bg-palm-soft text-palm" : "border-night/15 bg-white text-night hover:border-night/30"}`}
    >
      {on ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
      {label}
    </button>
  );
}

export function CompareTray({ lang, labels }: { lang: string; labels: { compare: string; clear: string } }) {
  const [list, , clear] = useCompare();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || list.length === 0) return null;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-30 hidden px-3 md:block pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-md items-center gap-2 rounded-2xl bg-night p-2 ps-4 text-white shadow-[var(--shadow-lift)] sm:me-24">
        <Scale className="size-5 shrink-0 text-gold" aria-hidden />
        <span className="flex-1 truncate text-sm">{list.length} / 3</span>
        <button type="button" onClick={clear} className="h-10 rounded-xl px-3 text-sm text-sand-200 hover:text-white">
          {labels.clear}
        </button>
        <Link
          href={`/${lang}/compare?u=${list.join(",")}`}
          className="inline-flex h-10 items-center rounded-xl bg-sun px-4 text-sm font-semibold hover:bg-sun-dark"
        >
          {labels.compare.replace("{n}", String(list.length))}
        </Link>
      </div>
    </div>
  );
}
