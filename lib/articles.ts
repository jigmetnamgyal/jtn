import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import { marked } from "marked";
import { sample } from "./config.ts";

export type Article = {
  slug: string; title: string; summary: string; date: string; kind: "article" | "reflection";
  minutes: number; day: number | null; figure: "words" | null; body: string;
};

const DIR = join(process.cwd(), "content/writing");

export function parse(slug: string, text: string): (Article & { sample: boolean; draft: boolean }) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text);
  if (!m) throw new Error(`content/writing/${slug}.md needs a block between two --- lines at the top`);
  const f = Object.fromEntries(
    m[1].split(/\r?\n/).filter((l) => l.includes(":")).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim().replace(/^"(.*)"$/, "$1")]),
  );
  for (const k of ["title", "date"]) if (!f[k]) throw new Error(`content/writing/${slug}.md has no ${k}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) throw new Error(`content/writing/${slug}.md needs its date like 2027-01-31`);
  return {
    slug, title: f.title, date: f.date, summary: f.summary ?? "", kind: f.kind === "reflection" ? "reflection" : "article",
    day: f.day ? Number(f.day) : null, figure: f.figure === "words" ? "words" : null, body: m[2].trim(),
    minutes: Math.max(1, Math.round(m[2].split(/\s+/).length / 220)), sample: f.sample === "true", draft: f.draft === "true",
  };
}

export const getArticles = cache((): Article[] =>
  readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(f.slice(0, -3), readFileSync(join(DIR, f), "utf8")))
    .filter((a) => sample || (!a.draft && !a.sample)) // previews also show drafts
    .sort((a, b) => b.date.localeCompare(a.date)),
);

/** Your own Markdown, as HTML. A line with only {{words}} becomes the figure you can drag. */
export const render = (a: Article) => a.body.split(/^\{\{words\}\}$/m).map((part) => marked.parse(part, { async: false }));
