import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { emirates } from "@/data/emirates";
import { universities } from "@/data/universities";

/** The seven emirate guides, shown on the UAE page */
export function EmirateGrid({ lang, d }: { lang: Locale; d: Dict }) {
  return (
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {emirates.map((e, i) => (
              <Link
                key={e.id}
                href={`/${lang}/emirates/${e.id}`}
                className={`card group relative flex min-w-[70%] snap-start flex-col justify-end overflow-hidden p-5 sm:min-w-0 ${i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}`}
                style={{ minHeight: i === 0 ? 220 : 150 }}
              >
                <EmirateArt idx={i} />
                <span className="relative font-display text-2xl font-extrabold">{d.emirates[e.id]}</span>
                <span className="relative mt-1 flex items-center gap-1 text-sm font-semibold text-night">
                  <MapPin className="size-3.5" aria-hidden />
                  {fmt(d.common.results, { n: universities.filter((u) => u.emirate === e.id).length })}
                </span>
              </Link>
            ))}
          </div>
  );
}

function EmirateArt({ idx }: { idx: number }) {
  const palettes = [
    ["#FF4F7B", "#FFC21A"],
    ["#00977F", "#FFC21A"],
    ["#4B5BFF", "#FF4F7B"],
    ["#FFC21A", "#00977F"],
    ["#00977F", "#FF4F7B"],
    ["#FF4F7B", "#4B5BFF"],
    ["#4B5BFF", "#00977F"],
  ];
  const [a, b] = palettes[idx % palettes.length];
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="300" height="200" fill="#FFFFFF" />
      <circle cx={230 - idx * 12} cy={50 + (idx % 3) * 6} r="26" fill={b} opacity="0.85" />
      <path d={`M0 ${120 + (idx % 2) * 10} C 80 ${90 + idx * 3} 160 ${140 - idx * 2} 300 ${105 + (idx % 3) * 8} L300 200 L0 200Z`} fill={a} opacity="0.35" />
      <path d={`M0 ${150 - (idx % 3) * 5} C 100 ${125 + idx * 2} 200 ${170 - idx} 300 ${140 + (idx % 2) * 6} L300 200 L0 200Z`} fill={a} opacity="0.6" />
      <path d="M0 200 L300 200 L300 175 C 200 160 100 190 0 172Z" fill="#fff" opacity="0.9" />
    </svg>
  );
}
