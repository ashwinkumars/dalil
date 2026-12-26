import Link from "next/link";
import { ChevronRight, ShieldCheck, Landmark, MapPin } from "lucide-react";
import type { University } from "@/data/types";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { intlLocale } from "@/i18n/config";
import { fmt, money } from "@/i18n/format";
import { CompareButton } from "./CompareTray";
import { siteUrl } from "@/lib/site";
import { UniLogo } from "./UniLogo";
import { kindOf, kindStyle, type Kind } from "@/lib/kind";
import { curOf, cOf } from "@/data/countries-gcc";
import { countryName, flag as flagEmoji } from "@/data/countries";
import { htmlLang } from "@/i18n/config";
const htmlLangOf = (l: Locale) => htmlLang[l];

const GENDER_EMOJI = { coed: "👥", women: "👩‍🎓", men: "👨‍🎓", separate: "🚻" } as const;
export function GenderBadge({ g, d }: { g?: University["gender"]; d: Pick<Dict, "v4"> }) {
  if (!g) return null;
  const label = { coed: d.v4.gender_coed, women: d.v4.gender_women, men: d.v4.gender_men, separate: d.v4.gender_separate }[g];
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-night/20">
      <span aria-hidden>{GENDER_EMOJI[g]}</span> {label}
    </span>
  );
}

export function CountryFlag({ u, lang }: { u: { country?: University["country"] }; lang: Locale }) {
  const c = cOf(u);
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold">
      <span aria-hidden>{flagEmoji(c)}</span> {countryName(c, htmlLangOf(lang))}
    </span>
  );
}

export function KindSticker({ kind, label, tilt = true, className = "" }: { kind: Kind; label: string; tilt?: boolean; className?: string }) {
  const st = kindStyle[kind];
  return (
    <span className={`sticker ${st.bg} ${st.fg} ${tilt ? "tilt-r" : ""} ${className}`}>
      <span aria-hidden>{st.emoji}</span>
      {label}
    </span>
  );
}

/** Best headline rank for cards: QS World, then THE World, then QS Arab */
export function headlineRank(u: Pick<University, "card">, d: Pick<Dict, "v2">): { label: string; value: string } | null {
  const r = u.card?.rank;
  if (!r) return null;
  const label = { qsWorld: `QS ${d.v2.rankWorld}`, theWorld: `THE ${d.v2.rankWorld}`, qsArab: `QS ${d.v2.rankArab}`, theArab: `THE ${d.v2.rankArab}` }[r.t];
  return { label, value: "#" + r.r };
}

export type CardDict = Pick<Dict, "types" | "emirates" | "levels" | "common" | "uni" | "v2" | "v4" | "v5">;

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
  return <div className={`mx-auto w-full ${className.includes("max-w-") ? "" : "max-w-7xl"} px-4 sm:px-6 ${className}`}>{children}</div>;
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
      <ol className="flex items-center gap-1 whitespace-nowrap text-xs text-muted [.on-color_&]:text-white">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 ? <ChevronRight className="flip-rtl size-3.5 text-current opacity-60" aria-hidden /> : null}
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
  if (cOf(u) !== "AE") {
    return (
      <div className="flex flex-wrap gap-1.5">
        {u.authority ? (
          <Pill tone="ok">
            <ShieldCheck className="size-3.5" aria-hidden />
            {compact ? abbrev(u.authority) : u.authority}
          </Pill>
        ) : null}
        {u.accreditation && !compact ? (
          <Pill tone="palm">
            <Landmark className="size-3.5" aria-hidden />
            {u.accreditation}
          </Pill>
        ) : null}
      </div>
    );
  }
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

/** "Saudi Ministry of Education" -> "MoE" style short label for compact badges */
function abbrev(s: string) {
  const m = s.match(/\(([A-Z][A-Za-z]{1,8})\)/);
  if (m) return m[1];
  return s.length > 22 ? s.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("") : s;
}

export function feeLabel(u: University, lang: Locale, d: Pick<Dict, "common">): string | null {
  const f = u.fees;
  if (!f) return null;
  const band = f.bachelor ?? f.master ?? f.mba ?? f.diploma ?? f.foundation ?? f.phd;
  if (!band) return null;
  return `${d.common.from} ${money(band[0], curOf(u), intlLocale[lang])}`;
}

export function UniCard({ u, lang, d, extra }: { u: University; lang: Locale; d: CardDict; extra?: React.ReactNode }) {
  const fee = feeLabel(u, lang, d);
  const kind = kindOf(u);
  const rank = headlineRank(u, d);
  const c = u.card;
  return (
    <article className="card group relative flex h-full min-w-0 flex-col p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <UniLogo name={u.name} logo={c?.logo} website={u.website} initials={badgeText(u)} alt={fmt(d.v2.logoAlt, { name: u.name })} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold leading-tight sm:text-xl">
            <Link href={`/${lang}/universities/${u.slug}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)]">
              {u.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">
              {flagEmoji(cOf(u))} {u.area ? `${u.area}, ` : ""}
              {cOf(u) === "AE" ? d.emirates[u.emirate] : u.city}
            </span>
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <KindSticker kind={kind} label={d.v2[`kind_${kind}`]} tilt={false} className="!py-0.5 !text-xs" />
        {rank ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-night ring-1 ring-night">
            🏆 {rank.label} {rank.value}
          </span>
        ) : null}
        {u.gender && u.gender !== "coed" ? <GenderBadge g={u.gender} d={d} /> : null}
        {c?.schol ? <span className="inline-flex items-center gap-1 rounded-full bg-mango-soft px-2.5 py-1 text-xs font-semibold">🏅 {c.schol}</span> : null}
        {c?.tour ? <span className="inline-flex items-center gap-1 rounded-full bg-electric-soft px-2.5 py-1 text-xs font-semibold text-electric">360°</span> : null}
        {c?.videos ? <span className="inline-flex items-center gap-1 rounded-full bg-sun-soft px-2.5 py-1 text-xs font-semibold text-sun-dark">▶ {c.videos}</span> : null}
        <span className="hidden sm:contents">
          <AccreditationBadges u={u} d={d} compact />
        </span>
      </div>
      <p className="mt-2.5 text-xs font-medium text-night/75">{u.levels.map((l) => d.levels[l]).join(" · ")}</p>
      {extra}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:pt-4">
        <p className="text-sm">
          {fee ? (
            <>
              <span className="font-bold">{fee}</span> <span className="text-muted">{d.common.perYear}</span>
            </>
          ) : (
            <span className="text-muted">{d.v5.feesNotPublished}</span>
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
    <div className="mb-5 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="font-display text-2xl font-extrabold leading-[1.1] sm:text-4xl lg:text-5xl">{title}</h2>
        {sub ? <p className="mt-2 max-w-2xl text-base text-muted sm:mt-3 sm:text-lg">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function PrimaryLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center gap-2 btn-pop py-2 rounded-2xl bg-sun px-6 font-bold text-white hover:bg-sun-dark ${className}`}
    >
      {children}
    </Link>
  );
}

export function GhostLink({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 font-bold transition ${
        light ? "text-white ring-2 ring-white/40 hover:bg-white/10" : "btn-pop bg-white text-night"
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
