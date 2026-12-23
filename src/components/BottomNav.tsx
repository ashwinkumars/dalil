"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { GraduationCap, Globe2, Menu, Scale, Sparkles } from "lucide-react";
import { useCompare } from "./CompareTray";

/** Thumb-reach navigation for phones and small tablets. */
export function BottomNav({ lang, labels }: { lang: string; labels: { match: string; unis: string; countries: string; compare: string; menu: string } }) {
  const path = usePathname() ?? "";
  const [list] = useCompare();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = [
    { href: `/${lang}/universities`, l: labels.unis, I: GraduationCap },
    { href: `/${lang}/countries`, l: labels.countries, I: Globe2 },
    { href: `/${lang}/match`, l: labels.match, I: Sparkles, main: true },
    { href: `/${lang}/compare`, l: labels.compare, I: Scale, badge: mounted ? list.length : 0 },
  ];
  const cls = "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[0.68rem] font-bold leading-tight";
  return (
    <nav aria-label="Quick" className="no-print fixed inset-x-0 bottom-0 z-40 border-t-2 border-night bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto flex h-16 max-w-lg">
        {items.map(({ href, l, I, main, badge }) => {
          const on = path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`${cls} ${on ? "text-sun-dark" : "text-night"}`}>
              <span className={main ? "btn-pop -mt-6 flex size-13 items-center justify-center rounded-full bg-sun text-white" : "flex h-7 items-center"}>
                <I className="size-6" aria-hidden />
              </span>
              <span className="w-full truncate text-center">{l}</span>
              {badge ? <span className="absolute end-[22%] top-1 flex size-5 items-center justify-center rounded-full border-2 border-white bg-sun text-[0.65rem] text-white">{badge}</span> : null}
            </Link>
          );
        })}
        <button type="button" className={cls} onClick={() => window.dispatchEvent(new Event("dalil:menu"))}>
          <span className="flex h-7 items-center">
            <Menu className="size-6" aria-hidden />
          </span>
          <span className="w-full truncate text-center">{labels.menu}</span>
        </button>
      </div>
    </nav>
  );
}
