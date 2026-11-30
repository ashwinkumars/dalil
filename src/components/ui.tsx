import Link from "next/link";
import { ChevronRight, ShieldCheck, Landmark, Building2, MapPin } from "lucide-react";
import type { University } from "@/data/types";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { intlLocale } from "@/i18n/config";
import { fmt, money } from "@/i18n/format";
import { CompareButton } from "./CompareTray";
import { siteUrl } from "@/lib/site";

export type CardDict = Pick<Dict, "types" | "emirates" | "levels" | "common" | "uni">;

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function Breadcrumbs({ lang, items }: { lang: Locale; items: { name: string; href?: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.href ? `${siteUrl}${it.href}` : undefined,
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className="no-scrollbar overflow-x-auto">
      <ol className="flex items-center gap-1 whitespace-nowrap text-xs text-muted">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 ? <ChevronRight className="flip-rtl size-3.5 opacity-60" aria-hidden /> : null}
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="hover:text-night">
                {it.name}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined} className="text-night/80">
                {it.name}
              </span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={data} />
      <span className="sr-only">{lang}</span>
    </nav>
  );
}

export function Pill({ children, tone = "sand" }: { children: React.ReactNode; tone?: "sand" | "palm" | "sun" | "night" | "ok" | "warn" | "risk" }) {
  const tones = {
    sand: "bg-sand-100 text-night/80",
    palm: "bg-palm-soft text-palm",
    sun: "bg-sun-soft text-sun-dark",
    night: "bg-night text-white",
    ok: "bg-ok-soft text-ok",
    warn: "bg-warn-soft text-warn",
    risk: "bg-risk-soft text-risk",
  } as const;
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function AccreditationBadges({ u, d, compact = false }: { u: University; d: Pick<Dict, "uni">; compact?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {u.regulators.mohesr ? (
        <Pill tone="ok">
          <ShieldCheck className="size-3.5" aria-hidden />
          {compact ? "MoHESR" : d.uni.mohesr}
        </Pill>
      ) : null}
      {u.regulators.khda ? (
        <Pill tone="palm">
          <Landmark className="size-3.5" aria-hidden />
          {compact ? "KHDA" : d.uni.khda}
        </Pill>
      ) : null}
      {u.regulators.local ? (
        <Pill tone="palm">
          <Landmark className="size-3.5" aria-hidden />
          {compact ? u.regulators.local : fmt(d.uni.local, { authority: u.regulators.local })}
        </Pill>
      ) : null}
    </div>
  );
}

export function feeLabel(u: University, lang: Locale, d: Pick<Dict, "common">): string | null {
  const f = u.fees;
  if (!f) return null;
  const band = f.bachelor ?? f.master ?? f.mba ?? f.diploma ?? f.foundation ?? f.phd;
  if (!band) return null;
  return `${d.common.from} ${money(band[0], "AED", intlLocale[lang])}`;
}

export function UniCard({ u, lang, d, extra }: { u: University; lang: Locale; d: CardDict; extra?: React.ReactNode }) {
  const fee = feeLabel(u, lang, d);
  return (
    <article className="card group relative flex h-full flex-col p-5 transition hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sand-100 font-display text-sm font-bold text-night">
          {badgeText(u)}
        </div>
        <Pill tone={u.type === "branch" ? "sun" : u.type === "federal" ? "night" : "sand"}>
          {u.type === "branch" ? <Building2 className="size-3.5" aria-hidden /> : null}
          {d.types[u.type]}
        </Pill>
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold leading-snug">
        <Link href={`/${lang}/universities/${u.slug}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)]">
          {u.name}
        </Link>
      </h3>
      <p className="mt-1 flex items-center gap-1 text-sm text-muted">
        <MapPin className="size-3.5" aria-hidden />
        {u.area ? `${u.area}, ` : ""}
        {d.emirates[u.emirate]}
      </p>
      <div className="mt-3">
        <AccreditationBadges u={u} d={d} compact />
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {u.levels.map((l) => (
          <span key={l} className="rounded-md bg-sand-50 px-2 py-0.5 text-[0.7rem] text-night/70 ring-1 ring-night/10">
            {d.levels[l]}
          </span>
        ))}
      </div>
      {extra}
      <div className="mt-auto flex items-end justify-between gap-2 pt-4">
        <p className="text-sm">
          {fee ? (
            <>
              <span className="font-semibold">{fee}</span> <span className="text-muted">{d.common.perYear}</span>
            </>
          ) : (
            <span className="text-muted">{d.common.notPublished}</span>
          )}
        </p>
        <CompareButton slug={u.slug} label={d.common.compare} small />
      </div>
    </article>
  );
}

export function badgeText(u: { shortName?: string; name: string }) {
  if (u.shortName && u.shortName.length <= 6 && !u.shortName.includes(" ")) return u.shortName;
  return initials(u.name);
}

export function initials(name: string) {
  const words = name
    .replace(/\(.*?\)/g, "")
    .split(/[\s-]+/)
    .filter((w) => w && /^[A-Za-z]/.test(w) && !["of", "the", "in", "and", "for", "&", "de", "du"].includes(w.toLowerCase()));
  return words
    .slice(0, 3)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
        {sub ? <p className="mt-1.5 max-w-2xl text-muted">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function PrimaryLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-sun px-6 font-semibold text-white shadow-sm transition hover:bg-sun-dark ${className}`}
    >
      {children}
    </Link>
  );
}

export function GhostLink({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 font-semibold ring-1 transition ${
        light ? "text-white ring-white/30 hover:bg-white/10" : "text-night ring-night/15 hover:bg-white"
      }`}
    >
      {children}
    </Link>
  );
}

export function SourceList({ sources, label, checked, checkedLabel }: { sources: string[]; label: string; checked?: string; checkedLabel?: string }) {
  if (!sources.length) return null;
  return (
    <details className="mt-6 rounded-2xl bg-sand-100/60 p-4 text-sm">
      <summary className="cursor-pointer font-medium">
        {label}
        {checked ? <span className="ms-2 text-muted">· {checkedLabel} {checked}</span> : null}
      </summary>
      <ul className="mt-3 space-y-1.5 break-all">
        {sources.map((s) => (
          <li key={s}>
            <a href={s} target="_blank" rel="noopener nofollow" className="text-palm underline-offset-2 hover:underline">
              {s.replace(/^https?:\/\/(www\.)?/, "")}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
