import { ImageResponse } from "next/og";
import { clusterOf, postBySlug } from "@/content/blog";

export const alt = "Dalil guide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const p = postBySlug((await params).slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#FFC21A", color: "#1B1340", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="72" height="72" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#1B1340" /><circle cx="27.5" cy="13.5" r="5" fill="#FF4F7B" /><path d="M5 31c7-8 14-8 21-3.5S35 31 35 31" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
          <div style={{ fontSize: 46, fontWeight: 700 }}>Dalil</div>
        </div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1 }}>{p?.title ?? "Study in the Gulf"}</div>
        <div style={{ display: "flex", fontSize: 30 }}>{p ? clusterOf(p).name : "Guides"}</div>
      </div>
    ),
    size,
  );
}
