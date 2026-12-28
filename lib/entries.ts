import { cache } from "react";
import { sample } from "./config.ts";
import { dayAt } from "./days.ts";
import { kv, type Kv } from "./kv.ts";
import { sampleEntries, SAMPLE_TODAY } from "./sample.ts";

export type Entry = {
  day: number; learned: string; made: string; next: string; project: string | null; mins: number;
  photo?: number; figure?: "words";
};
export type Draft = Omit<Entry, "day" | "figure"> & { running: boolean; at: number };

/** Words between *stars* get a pen mark on the day's own page, and lose their stars everywhere else. */
export const plain = (s: string) => s.replace(/\*([^*\n]+)\*/g, "$1");
/** The first line of Learned names the day. */
export const titleOf = (e: Entry) => plain(e.learned.split("\n")[0].trim());
export const restOf = (e: Entry) => e.learned.split("\n").slice(1).map((s) => plain(s.trim())).filter(Boolean);
/** Enough whole sentences to fit beside the machine. */
export function gist(text: string, max = 190) {
  const s = plain(text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => (/[.!?…”"]$/.test(l) ? l : l + ".")).join(" "));
  if (s.length <= max) return s;
  let out = "";
  for (const part of s.match(/[^.!?…]+[.!?…]+[”"’)]*\s*/g) ?? [s]) {
    if (out && (out + part).trimEnd().length > max) break;
    out += part;
  }
  return out.length > max * 1.6 ? out.slice(0, max).replace(/\s+\S*$/, "") + "…" : out.trimEnd();
}

let seeded: Promise<unknown> | null = null;
async function open(): Promise<Kv | null> {
  const db = kv();
  if (db && sample) await (seeded ??= db(sampleEntries().map((e) => ["HSET", "entries", e.day, JSON.stringify(e)])));
  return db;
}

export const getEntries = cache(async (): Promise<Map<number, Entry>> => {
  const db = await open();
  if (!db) return new Map();
  const [flat] = (await db([["HGETALL", "entries"]])) as [string[] | null]; // day, entry, day, entry…
  return new Map(
    (flat ?? []).filter((_, i) => i % 2).map((s) => JSON.parse(s) as Entry).sort((a, b) => a.day - b.day).map((e) => [e.day, e]),
  );
});

/** The day the public pages stand on. */
export async function today(): Promise<number> {
  if (!sample) return dayAt(new Date());
  return (await getEntries()).has(SAMPLE_TODAY + 1) ? SAMPLE_TODAY + 1 : SAMPLE_TODAY;
}
/** The day the writing page is for. */
export const writingDay = () => (sample ? SAMPLE_TODAY + 1 : dayAt(new Date()));

export async function saveEntry(e: Entry) {
  const db = await open();
  if (!db) throw new Error("No storage");
  await db([["HSET", "entries", e.day, JSON.stringify(e)], ["DEL", `draft:${e.day}`]]);
}
export async function getDraft(day: number): Promise<Draft | null> {
  const db = await open();
  const [d] = db ? await db([["GET", `draft:${day}`]]) : [null];
  return d ? JSON.parse(d as string) : null;
}
export async function saveDraft(day: number, d: Draft) {
  const db = await open();
  if (!db) throw new Error("No storage");
  await db([["SET", `draft:${day}`, JSON.stringify(d)]]);
}
/** Each upload has its own number, so a new photo stays private until the day is published. */
export async function savePhoto(day: number, id: number, base64: string) {
  const db = await open();
  if (!db) throw new Error("No storage");
  await db([["SET", `photo:${day}:${id}`, base64]]);
}
export async function getPhoto(day: number, id: number): Promise<string | null> {
  const db = await open();
  return db ? ((await db([["GET", `photo:${day}:${id}`]]))[0] as string | null) : null;
}
export async function dropPhoto(day: number, id: number) {
  const db = await open();
  await db?.([["DEL", `photo:${day}:${id}`]]);
}

export type Tally = { days: number; hours: number; missed: number };
export function tally(entries: Map<number, Entry>, now: number): Tally {
  const list = [...entries.values()];
  const last = entries.has(now) ? now : now - 1; // today is not missed until it is over
  return {
    days: list.length,
    hours: Math.round(list.reduce((n, e) => n + e.mins, 0) / 60),
    missed: Math.max(0, last - list.length),
  };
}

/** Minutes for each of a drum's 364 holes: -1 is a day to come, 0 a missed one. */
export function drumMinutes(entries: Map<number, Entry>, drum: number, now: number): number[] {
  return Array.from({ length: 365 }, (_, i) => {
    const day = drum * 364 + i;
    if (i === 0) return 0;
    return entries.get(day)?.mins ?? (day >= now ? -1 : 0);
  });
}
