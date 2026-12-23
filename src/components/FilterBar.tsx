"use client";

import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { fmt } from "@/i18n/format";

export type Opt = { v: string; l: string; n?: number; emoji?: string };
export type Facet = { key: string; label: string; value: string; options: Opt[]; set: (v: string) => void };
export type FilterLabels = { filters: string; show: string; clear: string; all: string; allCountries: string; close: string; search: string };

/**
 * One filter pattern for every list on the site.
 * Country chips are always visible. On phones everything else lives in a bottom sheet with full-width selects;
 * on larger screens the same selects sit inline.
 */
export function FilterBar({
  country,
  facets,
  q,
  setQ,
  count,
  onClear,
  labels,
  countText,
}: {
  country?: Facet;
  facets: Facet[];
  q?: string;
  setQ?: (v: string) => void;
  count: number;
  countText: string;
  onClear: () => void;
  labels: FilterLabels;
}) {
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const usable = facets.filter((f) => f.options.length > 0);
  const active = usable.filter((f) => f.value).length;
  const any = active > 0 || !!country?.value || !!q;

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    document.documentElement.style.overflow = "hidden";
    sheet.current?.focus();
    return () => {
      window.removeEventListener("keydown", k);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const select = (f: Facet, big: boolean) => (
    <label key={f.key} className={big ? "grid gap-1.5 text-sm font-bold" : "min-w-0"}>
      <span className={big ? "" : "sr-only"}>{f.label}</span>
      <select
        value={f.value}
        onChange={(e) => f.set(e.target.value)}
        className={`w-full rounded-xl border-2 px-3 font-medium ${big ? "h-13 text-base" : "h-11 text-sm"} ${f.value ? "border-night bg-gold" : "border-night/15 bg-white"}`}
      >
        <option value="">{big ? labels.all : `${f.label}: ${labels.all}`}</option>
        {f.options.map((o) => (
          <option key={o.v} value={o.v}>
            {o.l}
            {o.n !== undefined ? ` (${o.n})` : ""}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div>
      {country ? (
        <div className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={country.label}>
          {[{ v: "", l: labels.allCountries, emoji: "🌍", n: undefined } as Opt, ...country.options].map((o) => {
            const on = country.value === o.v;
            return (
              <button
                key={o.v || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => country.set(o.v)}
                className={`inline-flex h-11 shrink-0 snap-start items-center gap-1.5 rounded-full border-2 border-night px-4 text-sm font-bold ${on ? "bg-night text-white" : "bg-white"}`}
              >
                <span aria-hidden>{o.emoji}</span> {o.l}
                {o.n !== undefined ? <span className={`text-xs ${on ? "text-sand-200" : "text-muted"}`}>{o.n}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-3 flex gap-2">
        {setQ ? (
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{labels.search}</span>
            <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={labels.search}
              className="h-12 w-full rounded-xl border-2 border-night bg-white ps-10 pe-3 text-base outline-none"
            />
          </label>
        ) : null}
        {usable.length ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            className={`relative inline-flex h-12 shrink-0 items-center gap-2 rounded-xl border-2 border-night px-4 text-sm font-bold md:hidden ${setQ ? "" : "flex-1 justify-center"} ${active ? "bg-gold" : "bg-white"}`}
          >
            <SlidersHorizontal className="size-4" aria-hidden /> {labels.filters}
            {active ? <span className="flex size-5 items-center justify-center rounded-full bg-night text-xs text-white">{active}</span> : null}
          </button>
        ) : null}
      </div>

      {usable.length ? <div className="mt-3 hidden gap-2 md:grid md:grid-cols-3 lg:grid-cols-4">{usable.map((f) => select(f, false))}</div> : null}

      <div className="mt-4 flex min-h-8 items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted" aria-live="polite">
          {countText}
        </p>
        {any ? (
          <button type="button" onClick={onClear} className="inline-flex h-9 items-center gap-1 text-sm font-bold text-sun-dark">
            <X className="size-4" aria-hidden /> {labels.clear}
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70] flex items-end bg-night/60 md:hidden" onClick={() => setOpen(false)}>
          <div
            ref={sheet}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={labels.filters}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full flex-col rounded-t-3xl border-t-2 border-night bg-sand-50 outline-none"
          >
            <div className="flex items-center justify-between px-5 pb-2 pt-4">
              <p className="font-display text-xl font-extrabold">{labels.filters}</p>
              <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="flex size-11 items-center justify-center rounded-full border-2 border-night bg-white">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="grid gap-4 overflow-y-auto px-5 py-3">{usable.map((f) => select(f, true))}</div>
            <div className="flex gap-3 border-t-2 border-night/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={onClear} className="h-13 rounded-2xl border-2 border-night bg-white px-5 font-bold">
                {labels.clear}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="btn-pop h-13 flex-1 rounded-2xl bg-sun font-bold text-white">
                {fmt(labels.show, { n: count })}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Filters that live in the URL, so any filtered view can be shared or bookmarked. */
export function useUrlFilters<T extends Record<string, string>>(initial: T): [T, (patch: Partial<T>) => void, () => void] {
  const [f, setF] = useState<T>(initial);
  const first = useRef(true);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const next = { ...initial };
    let changed = false;
    for (const k of Object.keys(initial) as (keyof T & string)[]) {
      const v = sp.get(k);
      if (v !== null) {
        next[k] = v as T[typeof k];
        changed = true;
      }
    }
    if (changed) setF(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const sp = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(f)) if (v && v !== initial[k]) sp.set(k, v);
    else sp.delete(k);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f]);
  const patch = (x: Partial<T>) => setF((o) => ({ ...o, ...x }));
  const clear = () => setF(Object.fromEntries(Object.keys(initial).map((k) => [k, ""])) as T);
  return [f, patch, clear];
}
