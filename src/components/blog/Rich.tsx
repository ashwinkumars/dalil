import Link from "next/link";
import { Fragment } from "react";

/** Inline text: **bold**, [label](@guide-slug), [label](/page) and [label](https://…) */
export function Rich({ t }: { t: string }) {
  return <>{t.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((x, i) => {
    if (x.startsWith("**")) return <b key={i}>{x.slice(2, -2)}</b>;
    const m = x.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return <Fragment key={i}>{x}</Fragment>;
    const cls = "font-semibold text-sun-dark underline underline-offset-2";
    if (m[2].startsWith("http")) return <a key={i} href={m[2]} target="_blank" rel="noopener nofollow" className={cls}>{m[1]}</a>;
    return <Link key={i} href={m[2].startsWith("@") ? `/en/blog/${m[2].slice(1)}` : `/en${m[2]}`} className={cls}>{m[1]}</Link>;
  })}</>;
}
