import { JsonLd } from "./ui";

/** Visible questions plus the matching FAQPage data, so search and answer engines read exactly what people see. */
export function Faq({ title, items, inLanguage }: { title: string; items: [string, string][]; inLanguage: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq" className="mt-10">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage, mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <h2 id="faq" className="font-display text-3xl font-extrabold">{title}</h2>
      <div className="card mt-4 divide-y-2 divide-night/10">
        {items.map(([q, a], i) => (
          <details key={q} className="group p-5" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {q}
              <span className="text-xl text-sun transition group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="mt-2 leading-relaxed text-night/80">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
