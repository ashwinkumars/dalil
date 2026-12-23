import { ImageResponse } from "next/og";
import { uniBySlug } from "@/data/universities";
import { cOf, curOf } from "@/data/countries-gcc";
import { countryName } from "@/data/countries";
import { rankings } from "@/data/rankings";

export const alt = "University facts on Dalil";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const u = uniBySlug((await params).slug);
  const r = u ? rankings[u.slug] : undefined;
  const f = u?.fees?.bachelor;
  const facts = [
    f ? `Bachelor's from ${curOf(u!)} ${f[0].toLocaleString("en")} a year` : null,
    r?.qsWorld ? `QS World #${r.qsWorld.rank}` : r?.theWorld ? `THE World #${r.theWorld.rank}` : null,
    u?.card?.schol ? `${u.card.schol} scholarships` : null,
  ].filter(Boolean);
  const name = u?.name ?? "Dalil";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#FFC21A", color: "#1B1340", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>Dalil</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: name.length > 48 ? 58 : 76, fontWeight: 700, lineHeight: 1.08 }}>{name}</div>
          <div style={{ marginTop: 18, fontSize: 34 }}>{u ? `${u.city}, ${countryName(cOf(u), "en")}` : ""}</div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {facts.map((x) => <div key={x} style={{ display: "flex", background: "white", border: "4px solid #1B1340", borderRadius: 999, padding: "12px 26px", fontSize: 28, fontWeight: 700 }}>{x}</div>)}
        </div>
      </div>
    ),
    size,
  );
}
