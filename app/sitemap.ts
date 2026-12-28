import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getArticles } from "@/lib/articles";
import { url } from "@/lib/config";
import { getEntries } from "@/lib/entries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  return ["", "/days", "/work", "/writing", "/visitors", ...getArticles().map((a) => `/writing/${a.slug}`), ...[...(await getEntries()).keys()].map((d) => `/days/${d}`)].map((p) => ({ url: url + p }));
}
