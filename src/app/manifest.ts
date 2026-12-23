import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dalil: Gulf university guide",
    short_name: "Dalil",
    description: "Find, compare and apply to universities in the UAE, Saudi Arabia, Qatar, Oman, Bahrain and Kuwait.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F4FF",
    theme_color: "#1B1340",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
