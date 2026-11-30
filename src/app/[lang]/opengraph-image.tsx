import { ImageResponse } from "next/og";

export const alt = "Dalil — your honest guide to UAE universities";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(160deg, #0B1533 0%, #16234D 70%, #24366E 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="84" height="84" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="#FDFAF4" />
            <circle cx="27.5" cy="13.5" r="5" fill="#F2683C" />
            <path d="M5 31c7-8 14-8 21-3.5S35 31 35 31" stroke="#0B1533" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 56, fontWeight: 700 }}>Dalil</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.1, maxWidth: 950 }}>Find the UAE university that&apos;s right for you — and know why.</div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#ECDCC3" }}>All 7 emirates · Degree recognition · Real costs · 7 languages</div>
        </div>
        <div style={{ display: "flex", height: 10, width: 260, background: "#F2683C", borderRadius: 10 }} />
      </div>
    ),
    size,
  );
}
