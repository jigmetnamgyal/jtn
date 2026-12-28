import localFont from "next/font/local";

export const label = localFont({ src: "../assets/fonts/departure-mono-latin-400-normal.woff2", variable: "--font-label", weight: "400", fallback: ["monospace"], adjustFontFallback: false });
export const read = localFont({
  variable: "--font-read",
  src: [
    { path: "../assets/fonts/spectral-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../assets/fonts/spectral-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../assets/fonts/spectral-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  adjustFontFallback: "Times New Roman",
});
