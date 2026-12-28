"use server";

import { createHmac } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { dropPhoto, getEntries, saveDraft, saveEntry, savePhoto, writingDay, type Draft } from "@/lib/entries";
import { kv } from "@/lib/kv";
import { mayWrite, passwordIs, signIn } from "@/lib/session";
import { projects } from "@/lib/work";

const TEXT = 8000;

/** Today, yesterday if it was never finished, or any day already published. Older gaps stay gaps. */
async function open(day: number) {
  if (!(await mayWrite())) throw new Error("Not signed in");
  const now = writingDay(), entries = await getEntries();
  if (!Number.isInteger(day) || day < 1 || day > now || (day < now - 1 && !entries.has(day))) throw new Error("That day is closed");
  return entries.get(day);
}

function clean(d: Draft): Draft {
  const text = (s: unknown) => String(s ?? "").replace(/\r/g, "").slice(0, TEXT);
  const num = (n: unknown, max: number) => Math.max(0, Math.min(max, Number(n) || 0));
  return {
    learned: text(d.learned), made: text(d.made), next: text(d.next), mins: num(d.mins, 180), running: d.running === true, at: Date.now(), // stamped here, because a phone or laptop clock can be wrong
   
    project: projects.some((p) => p.id === d.project) ? d.project : null, ...(d.photo && { photo: num(d.photo, Number.MAX_SAFE_INTEGER) }),
  };
}

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const db = kv();
  if (db) {
    const h = await headers(), ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "";
    const key = `login:${createHmac("sha256", process.env.WRITE_PASSWORD ?? "").update(ip).digest("base64url").slice(0, 16)}`;
    const [tries] = (await db([["INCR", key], ["EXPIRE", key, 900]])) as number[];
    if (Number(tries) > 10) return "Too many tries. Wait 15 minutes.";
  }
  if (!passwordIs(String(form.get("password") ?? ""))) return "That is not the password.";
  await signIn();
  revalidatePath("/write");
  return null;
}

export async function keep(day: number, draft: Draft) {
  await open(day);
  await saveDraft(day, clean(draft));
}

export async function upload(day: number, base64: string): Promise<number> {
  await open(day);
  if (base64.length > 900_000 || !/^\/9j\/[A-Za-z0-9+/=]+$/.test(base64)) throw new Error("Not a small JPEG");
  const id = Date.now();
  await savePhoto(day, id, base64);
  return id;
}

export async function publish(day: number, draft: Draft): Promise<{ days: number }> {
  const old = await open(day), d = clean(draft);
  if (!d.learned.trim()) throw new Error("Nothing learned yet");
  await saveEntry({
    day, learned: d.learned.trim(), made: d.made.trim(), next: d.next.trim(), project: d.project, mins: Math.max(1, Math.round(d.mins)),
    ...(d.photo && { photo: d.photo }), ...(old?.figure && { figure: old.figure }),
  });
  if (old?.photo && old.photo !== d.photo) await dropPhoto(day, old.photo);
  revalidatePath("/", "layout");
  const entries = await getEntries(); // read before saving, so a new day is not in it yet
  return { days: entries.size + (entries.has(day) ? 0 : 1) };
}
