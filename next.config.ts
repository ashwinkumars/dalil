import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: { formats: ["image/avif", "image/webp"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/:lang(en|ar|hi|ur|ru|zh|fr)/recognition", destination: "/:lang/universities", permanent: true },
      { source: "/:lang(en|ar|hi|ur|ru|zh|fr)/professionals", destination: "/:lang/match", permanent: true },
      { source: "/:lang(en|ar|hi|ur|ru|zh|fr)/study-from/:country*", destination: "/:lang/universities", permanent: true },
      { source: "/:lang(en|ar|hi|ur|ru|zh|fr)/employer-sponsorship", destination: "/:lang/student-loans", permanent: true },
      // Guides are written in English only
      { source: "/:lang(ar|hi|ur|ru|zh|fr)/blog", destination: "/en/blog", permanent: false },
      { source: "/:lang(ar|hi|ur|ru|zh|fr)/blog/:slug*", destination: "/en/blog/:slug*", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
