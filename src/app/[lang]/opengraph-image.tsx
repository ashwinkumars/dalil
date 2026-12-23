import { ImageResponse } from "next/og";

export const alt = "Dalil, your honest guide to universities in the Gulf";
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
          background: "linear-gradient(160deg, #1B1340 0%, #2A1F5C 70%, #3D2F80 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="84" height="84" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="#F6F4FF" />
            <circle cx="27.5" cy="13.5" r="5" fill="#FF4F7B" />
            <path d="M5 31c7-8 14-8 21-3.5S35 31 35 31" stroke="#1B1340" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 56, fontWeight: 700 }}>Dalil</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.1, maxWidth: 950 }}>Find, compare and apply to universities across the Gulf.</div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#FFC21A" }}>UAE · Saudi Arabia · Qatar · Oman · Bahrain · Kuwait</div>
        </div>
        <div style={{ display: "flex", height: 10, width: 260, background: "#FF4F7B", borderRadius: 10 }} />
      </div>
    ),
    size,
  );
}
