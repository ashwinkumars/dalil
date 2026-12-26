import type { Dict } from "@/i18n/dictionaries";
import { GhostLink } from "./ui";

/** "Something wrong?" block: students write through Contact, universities through their own page */
export function Feedback({ lang, d }: { lang: string; d: Dict }) {
  return (
    <section className="no-print card mt-10 flex flex-col gap-4 bg-sand-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <h2 className="font-display text-xl font-extrabold">{d.n1.ufT}</h2>
        <p className="mt-1">{d.n1.ufB}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <GhostLink href={`/${lang}/contact`}>{d.n1.ufBtn}</GhostLink>
        <GhostLink href={`/${lang}/for-universities`}>{d.n1.navForUni}</GhostLink>
      </div>
    </section>
  );
}
