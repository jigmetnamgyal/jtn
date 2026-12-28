import { createHmac, randomBytes } from "node:crypto";
import type { Kv } from "./kv.ts";

export type Stats = {
  visitors: number;
  countries: { code: string; n: number }[];
  days: { date: string; n: number }[];
  articles: Record<string, { viewers: number; reads: number }>;
};

const DAY = 86_400;
export const lastDays = (now: Date) => Array.from({ length: 30 }, (_, i) => new Date(now.getTime() - (29 - i) * DAY * 1000).toISOString().slice(0, 10));

/**
 * People are counted with Redis HyperLogLogs: they can say how many different people came,
 * but nobody can read back who they were. No cookie, and the address itself is never stored.
 */
export async function recordHit(db: Kv, hit: { ip: string; agent: string; country: string | null; slug?: string; read?: boolean }, now = new Date()) {
  let [salt] = (await db([["GET", "stats:salt"]])) as (string | null)[];
  if (!salt) {
    await db([["SETNX", "stats:salt", randomBytes(24).toString("hex")]]);
    [salt] = (await db([["GET", "stats:salt"]])) as string[];
  }
  const hash = (s: string) => createHmac("sha256", salt!).update(s).digest("base64url").slice(0, 22);
  const who = hash(`${hit.ip}|${hit.agent}`);

  // One address can only be so many people in an hour.
  const gate = `stats:gate:${hash(hit.ip)}`;
  const [n] = (await db([["INCR", gate], ["EXPIRE", gate, 3600]])) as number[];
  if (Number(n) > 120) return false;

  if (hit.read && hit.slug) {
    await db([["PFADD", `stats:read:${hit.slug}`, who], ["PFADD", `stats:view:${hit.slug}`, who]]);
    return true;
  }
  const day = `stats:day:${now.toISOString().slice(0, 10)}`;
  const cmds: (string | number)[][] = [["PFADD", "stats:all", who], ["PFADD", day, who], ["EXPIRE", day, 40 * DAY]];
  if (hit.country) cmds.push(["SADD", "stats:countries", hit.country], ["PFADD", `stats:country:${hit.country}`, who]);
  if (hit.slug) cmds.push(["PFADD", `stats:view:${hit.slug}`, who]);
  await db(cmds);
  return true;
}

export async function readStats(db: Kv, slugs: string[], now = new Date()): Promise<Stats> {
  const [codes] = (await db([["SMEMBERS", "stats:countries"]])) as string[][];
  const list = lastDays(now);
  const r = ((await db([
    ["PFCOUNT", "stats:all"],
    ...codes.map((c) => ["PFCOUNT", `stats:country:${c}`]),
    ...list.map((d) => ["PFCOUNT", `stats:day:${d}`]),
    ...slugs.flatMap((s) => [["PFCOUNT", `stats:view:${s}`], ["PFCOUNT", `stats:read:${s}`]]),
  ])) as unknown[]).map(Number);
  const a = 1 + codes.length, b = a + list.length;
  return {
    visitors: r[0],
    countries: codes.map((code, i) => ({ code, n: r[1 + i] })).sort((x, y) => y.n - x.n || x.code.localeCompare(y.code)),
    days: list.map((date, i) => ({ date, n: r[a + i] })),
    articles: Object.fromEntries(slugs.map((s, i) => [s, { viewers: r[b + 2 * i], reads: r[b + 2 * i + 1] }])),
  };
}
