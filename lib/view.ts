import type { Article } from "./articles.ts";
import { dayMonth, plural } from "./days.ts";
import type { Stats } from "./count.ts";

export const articleDate = (a: Article) => dayMonth(new Date(a.date + "T00:00:00Z"));
/** "12 viewers, 5 reads", or nothing before the first visitor. */
export function readers(stats: Stats | null, slug: string): string | null {
  const s = stats?.articles[slug];
  return s && s.viewers > 0 ? `${plural(s.viewers, "viewer")}, ${plural(s.reads, "read")}` : null;
}
export function meta(a: Article, stats: Stats | null, date = true) {
  return [date && articleDate(a), `${a.minutes} min`, readers(stats, a.slug)].filter(Boolean).join(", ");
}
