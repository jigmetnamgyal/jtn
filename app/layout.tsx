import type { Metadata, Viewport } from "next";
import { site, url } from "@/lib/config";
import { label, read } from "@/lib/fonts";
import { Track } from "@/components/Track";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};
export const viewport: Viewport = { themeColor: "#fcfcfc" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${label.variable} ${read.variable}`}>
      <body>{children}<Track /></body>
    </html>
  );
}
