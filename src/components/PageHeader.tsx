import type { Locale } from "@/i18n/config";
import { Breadcrumbs, Container } from "./ui";

export function PageHeader({
  lang,
  crumbs,
  title,
  intro,
  dark = false,
  children,
}: {
  lang: Locale;
  crumbs: { name: string; href?: string }[];
  title: string;
  intro?: string;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section className={dark ? "dunes text-white" : "border-b border-night/5 bg-white"}>
      <Container className="py-6 sm:py-10">
        <div className={dark ? "[&_a]:text-sand-200 [&_span]:text-sand-100" : ""}>
          <Breadcrumbs lang={lang} items={crumbs} />
        </div>
        <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl">{title}</h1>
        {intro ? <p className={`mt-3 max-w-2xl text-lg ${dark ? "text-sand-100/85" : "text-muted"}`}>{intro}</p> : null}
        {children}
      </Container>
    </section>
  );
}
