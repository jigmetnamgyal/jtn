import { sample } from "./config.ts";

/** Redis commands, sent together: [["GET", "key"], ["INCR", "other"]]. */
export type Kv = (cmds: (string | number)[][]) => Promise<unknown[]>;

/** Upstash Redis over plain HTTPS, which is what Vercel's storage tab gives you. */
export function upstash(url: string, token: string): Kv {
  return async (cmds) => {
    if (!cmds.length) return [];
    const r = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds),
    });
    if (!r.ok) throw new Error(`Storage answered ${r.status}`);
    return ((await r.json()) as { result?: unknown; error?: string }[]).map((x) => {
      if (x.error) throw new Error(`Storage said: ${x.error}`);
      return x.result;
    });
  };
}

/** The same commands kept in memory, for previews, your own computer and tests. */
export function memory(): Kv {
  const db = new Map<string, unknown>();
  const get = <T,>(k: string, make: () => T) => { if (!db.has(k)) db.set(k, make()); return db.get(k) as T; };
  return async (cmds) =>
    cmds.map(([name, key, a, b]) => {
      const k = String(key);
      switch (name) {
        case "HGETALL": return [...((db.get(k) as Map<string, string>) ?? [])].flat();
        case "HGET": return (db.get(k) as Map<string, string>)?.get(String(a)) ?? null;
        case "HSET": get(k, () => new Map<string, string>()).set(String(a), String(b)); return 1;
        case "GET": return db.get(k) ?? null;
        case "SET": db.set(k, String(a)); return "OK";
        case "SETNX": if (db.has(k)) return 0; db.set(k, String(a)); return 1;
        case "DEL": return db.delete(k) ? 1 : 0;
        case "INCR": { const n = Number(db.get(k) ?? 0) + 1; db.set(k, String(n)); return n; }
        case "EXPIRE": return 1;
        case "SADD": case "PFADD": get(k, () => new Set<string>()).add(String(a)); return 1;
        case "SMEMBERS": return [...((db.get(k) as Set<string>) ?? [])];
        case "PFCOUNT": return (db.get(k) as Set<string>)?.size ?? 0;
        default: throw new Error(`Unknown command ${name}`);
      }
    });
}

const shared = globalThis as unknown as { __kv?: Kv | null };

/** Null when the real site has no storage connected yet. */
export function kv(): Kv | null {
  if (shared.__kv !== undefined) return shared.__kv;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return (shared.__kv = sample ? memory() : url && token ? upstash(url, token) : null);
}
