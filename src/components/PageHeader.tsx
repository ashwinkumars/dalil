import type { Locale } from "@/i18n/config";
import { Breadcrumbs, Container } from "./ui";

export function PageHeader({
  lang,
  crumbs,
  title,
  intro,
  dark = false,
  tone,
  emoji,
  children,
}: {
  tone?: "gold" | "sun" | "electric" | "palm";
  emoji?: string;
  lang: Locale;
  crumbs: { name: string; href?: string }[];
  title: string;
  intro?: string;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section
      className={`relative overflow-hidden border-b-2 border-night ${
        dark ? "dunes text-white" : tone ? { gold: "bg-gold text-night", sun: "bg-sun text-white", electric: "bg-electric text-white", palm: "bg-palm text-white" }[tone] : "bg-white"
      }`}
    >
      {emoji ? (
        <span aria-hidden className="wiggle pointer-events-none absolute -bottom-4 end-4 hidden select-none sm:block text-[7rem] leading-none opacity-90 sm:end-12 sm:text-[11rem]">
          {emoji}
        </span>
      ) : null}
      <Container className="py-5 sm:py-10">
        <div className={dark || (tone && tone !== "gold") ? "on-color [&_a]:text-white/80 [&_span]:text-white" : ""}>
          <Breadcrumbs lang={lang} items={crumbs} />
        </div>
        <h1 className="relative mt-3 max-w-3xl font-display text-[1.9rem] font-extrabold leading-[1.05] sm:mt-4 sm:text-5xl lg:text-6xl">{title}</h1>
        {intro ? <p className={`relative mt-2.5 max-w-2xl text-base font-medium sm:mt-4 sm:text-lg ${dark || (tone && tone !== "gold") ? "text-white/90" : tone ? "text-night/85" : "text-muted"}`}>{intro}</p> : null}
        {children}
      </Container>
    </section>
  );
}
