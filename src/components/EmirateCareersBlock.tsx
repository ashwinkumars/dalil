import type { EmirateCareers } from "@/data/media-types";
import type { Dict } from "@/i18n/dictionaries";
import { MediaWall } from "./MediaWall";

export function EmirateCareersBlock({ c, d, name }: { c: EmirateCareers; d: Dict; name: string }) {
  const v = d.v3;
  return (
    <div className="grid gap-6">
      {c.usp.length ? (
        <section aria-labelledby="em-usp">
          <h2 id="em-usp" className="font-display text-3xl font-extrabold">
            ✨ {v.em_usp}
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" lang="en">
            {c.usp.map((x, i) => (
              <li key={i} className={`card p-4 font-semibold ${["bg-gold", "bg-white", "bg-palm-soft", "bg-sun-soft", "bg-electric-soft", "bg-white"][i % 6]}`}>
                {x}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section aria-labelledby="em-careers" id="careers" className="scroll-mt-24">
        <h2 id="em-careers" className="font-display text-3xl font-extrabold">
          🚀 {v.em_careers}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="card p-5" lang="en">
            <p className="text-lg leading-relaxed">{c.economy}</p>
            {c.strategy ? (
              <p className="mt-4 rounded-xl bg-electric-soft p-3 text-sm">
                <span className="font-bold">🎯 {v.em_strategy}: </span>
                {c.strategy}
              </p>
            ) : null}
            {c.lifestyle ? (
              <p className="mt-3 text-sm text-night/80">
                <span className="font-bold">🌴 {v.em_life}: </span>
                {c.lifestyle}
              </p>
            ) : null}
          </div>
          <div className="grid gap-4">
            {c.sectors.length ? (
              <div className="card p-5">
                <h3 className="font-display font-extrabold">{v.em_sectors}</h3>
                <ul className="mt-3 flex flex-wrap gap-2" lang="en">
                  {c.sectors.map((x) => (
                    <li key={x} className="sticker bg-gold">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {c.zones.length ? (
              <div className="card p-5">
                <h3 className="font-display font-extrabold">{v.em_zones}</h3>
                <ul className="mt-3 flex flex-wrap gap-2" lang="en">
                  {c.zones.map((x) => (
                    <li key={x} className="rounded-full bg-sand-100 px-3 py-1 text-sm font-semibold ring-1 ring-night/20">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
        {c.video ? (
          <div className="mt-5 max-w-3xl">
            <MediaWall
              items={[{ platform: "youtube", url: c.video.url, title: c.video.title ?? name, kind: "overview" }]}
              uniName={name}
              labels={{ play: d.v2.play, kinds: { campus_tour: d.v2.vk_campus_tour, student_testimonial: d.v2.vk_student_testimonial, alumni_story: d.v2.vk_alumni_story, overview: c.video.channel ?? d.v2.vk_overview } }}
            />
          </div>
        ) : null}
        {c.sources.length ? (
          <p className="mt-3 text-xs text-muted">
            {d.common.sources}:{" "}
            {c.sources.slice(0, 5).map((s, i) => (
              <span key={s}>
                {i ? ", " : ""}
                <a href={s} target="_blank" rel="noopener nofollow" className="underline">
                  {new URL(s).hostname.replace(/^www\./, "")}
                </a>
              </span>
            ))}
          </p>
        ) : null}
      </section>
    </div>
  );
}
