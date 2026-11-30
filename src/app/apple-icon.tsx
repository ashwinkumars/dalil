import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0B1533" }}>
        <svg width="180" height="180" viewBox="0 0 40 40">
          <circle cx="27.5" cy="13.5" r="5" fill="#F2683C" />
          <path d="M5 31c7-8 14-8 21-3.5S35 31 35 31" stroke="#ECDCC3" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="9" cy="26.8" r="2.1" fill="#ECDCC3" />
        </svg>
      </div>
    ),
    size,
  );
}
