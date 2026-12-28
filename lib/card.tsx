import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "./config.ts";

export const size = { width: 1200, height: 630 };

/** The picture that shows when a link is shared. */
export async function card(title: string, small: string, today = false) {
  const font = (f: string) => readFile(join(process.cwd(), "assets/fonts", f));
  const [pixel, serif] = await Promise.all([font("departure-mono.ttf"), font("spectral-500.ttf")]);
  const text = title.length > 110 ? title.slice(0, 107).replace(/\s+\S*$/, "") + "…" : title;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#fcfcfc", color: "#143ceb", fontFamily: "Pixel" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 33 }}><span>{site.name.toUpperCase()}</span>{today && <span style={{ width: 34, height: 34, background: "#ffb800", border: "3px solid #143ceb" }} />}</div>
        <div style={{ display: "flex", fontSize: text.length > 60 ? 55 : 66, lineHeight: 1.25 }}>{text.toUpperCase()}</div>
        <div style={{ display: "flex", fontFamily: "Serif", fontSize: 32, color: "#000", borderTop: "3px solid #143ceb", paddingTop: 28 }}>{small}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Pixel", data: pixel, weight: 400 }, { name: "Serif", data: serif, weight: 500 }] },
  );
}
