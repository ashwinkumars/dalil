import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dalil — UAE University Matcher",
    short_name: "Dalil",
    description: "Your honest guide to UAE universities.",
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
