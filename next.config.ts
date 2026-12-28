import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // The articles and the image fonts are read from disk when a page is made.
  outputFileTracingIncludes: { "/**": ["./content/**/*", "./assets/fonts/*.ttf"] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default config;
