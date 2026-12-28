import { unstable_cache } from "next/cache";
import { sample } from "./config.ts";
import { lastDays, readStats, type Stats } from "./count.ts";
import { kv } from "./kv.ts";
import { sampleStats } from "./sample.ts";

/** Null when there is nothing to show: no storage yet, or storage did not answer. */
export async function getStats(slugs: string[]): Promise<Stats | null> {
  if (sample) {
    const list = lastDays(new Date("2027-05-08T12:00:00Z"));
    return {
      visitors: sampleStats.visitors, countries: sampleStats.countries,
      days: sampleStats.days.map((n, i) => ({ date: list[i], n })),
      articles: Object.fromEntries(Object.entries(sampleStats.articles).map(([k, [viewers, reads]]) => [k, { viewers, reads }])),
    };
  }
  const db = kv();
  if (!db) return null;
  try {
    // Kept for 15 minutes, so a busy month still fits the free storage plan.
    return await unstable_cache(() => readStats(db, slugs), ["stats", ...slugs], { revalidate: 900 })();
  } catch (e) {
    console.error("Could not read the visitor numbers", e);
    return null;
  }
}

const names = new Intl.DisplayNames(["en-GB"], { type: "region" });
export const countryName = (code: string) => { try { return names.of(code) ?? code; } catch { return code; } };
