"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import type { MenuGroup } from "@/lib/menu";

/** Desktop: a panel that drops from the header. Phones: the same groups, full screen. */
export function SiteMenu({ groups, card, labels }: { groups: MenuGroup[]; card: { title: string; text: string; href: string; cta: string }; labels: { menu: string; close: string } }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setOpen((o) => !o);
    window.addEventListener("dalil:menu", on);
    return () => window.removeEventListener("dalil:menu", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btn.current?.focus();
    };
    window.addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="site-menu"
        className={`hidden h-10 items-center gap-2 rounded-full border-2 border-night px-3.5 text-sm font-bold md:inline-flex ${open ? "bg-night text-white" : "bg-white text-night hover:bg-gold"}`}
      >
        {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
        {open ? labels.close : labels.menu}
      </button>
      {open ? (
        <div className="fixed inset-x-0 bottom-16 top-16 z-30 mt-[2px] md:bottom-0">
          <button type="button" tabIndex={-1} aria-hidden className="absolute inset-0 hidden cursor-default bg-night/50 md:block" onClick={() => setOpen(false)} />
          <div id="site-menu" role="dialog" aria-label={labels.menu} className="relative h-full overflow-y-auto overscroll-contain bg-white md:h-auto md:max-h-full md:border-b-2 md:border-night">
            <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-6 px-4 py-6 sm:px-6 md:grid-cols-2 md:py-9 lg:grid-cols-[repeat(4,minmax(0,1fr))_17rem]">
              {groups.map((g) => (
                <section key={g.id}>
                  <h2 className="border-b-2 border-night pb-2 font-display text-lg font-extrabold">{g.title}</h2>
                  <ul className="mt-2 grid grid-cols-2 gap-x-2 md:grid-cols-1">
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          onClick={() => setOpen(false)}
                          aria-current={pathname === i.href ? "page" : undefined}
                          className="flex min-h-11 items-center gap-2.5 rounded-xl px-2 py-1.5 font-semibold leading-tight hover:bg-gold aria-[current=page]:bg-mango-soft"
                        >
                          <span aria-hidden className="w-6 shrink-0 text-center">{i.emoji}</span>
                          {i.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <Link href={card.href} onClick={() => setOpen(false)} className="btn-pop flex flex-col justify-between gap-5 rounded-3xl bg-electric p-5 text-white md:col-span-2 lg:col-span-1">
                <span>
                  <span className="block font-display text-2xl font-extrabold leading-tight">{card.title}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-white/90">{card.text}</span>
                </span>
                <span className="inline-flex items-center gap-2 font-bold">{card.cta}<ArrowRight className="flip-rtl size-4" aria-hidden /></span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
