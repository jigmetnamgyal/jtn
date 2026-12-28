import { site } from "./config.ts";

export const DRUM = 364;
const MS = 86_400_000;
const START = Date.parse(site.start + "T00:00:00Z");
/** Monday is 0. */
const FIRST_ROW = (new Date(START).getUTCDay() + 6) % 7;

export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const NOTES = [523.25, 392, 659.25, 440, 587.33, 783.99, 329.63];
const NOTE_NAMES = ["a C", "a low G", "a high E", "an A", "a D", "a high G", "a low E"];

export const row = (day: number) => (((day - 1 + FIRST_ROW) % 7) + 7) % 7;
export const noteName = (day: number) => NOTE_NAMES[row(day)];
export const dateOf = (day: number) => new Date(START + (day - 1) * MS);
export const iso = (day: number) => dateOf(day).toISOString().slice(0, 10);

/** Which day it is on your clock. Zero or less before the first day. */
export function dayAt(now: Date): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: site.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
    }).formatToParts(now).map((x) => [x.type, x.value]),
  );
  const midnight = Date.UTC(+p.year, +p.month - 1, +p.day);
  return Math.floor((midnight - START) / MS) + 1 - (+p.hour < site.dayTurnsAt ? 1 : 0);
}

/** Days are numbered for ever. A drum is one box of 364 of them. */
export const drumOf = (day: number) => Math.max(0, Math.floor((day - 1) / DRUM));
/** Read from the middle of the drum, so a drum that starts on 31 December takes the new year's name. */
export const drumYear = (drum: number) => dateOf(drum * DRUM + 182).getUTCFullYear();

const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(d);
export const weekday = (d: Date) => fmt(d, { weekday: "long" });
export const dayMonth = (d: Date) => fmt(d, { day: "numeric", month: "long" });
export const longDate = (d: Date) => `${weekday(d)} ${dayMonth(d)} ${d.getUTCFullYear()}`;

export const plural = (n: number, one: string, many = one + "s") => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
