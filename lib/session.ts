import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sample } from "./config.ts";

const NAME = "write";
const LIFE = 60 * 60 * 24 * 60;
const secret = () => process.env.WRITE_PASSWORD ?? "";
const sign = (until: string) => createHmac("sha256", `session:${secret()}`).update(until).digest("base64url");
const same = (a: string, b: string) => {
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(a), h(b));
};

export const hasPassword = () => secret().length > 0;
export const passwordIs = (given: string) => hasPassword() && same(given, secret());

export function valid(token: string | undefined, now = Date.now()) {
  if (!token || !hasPassword()) return false;
  const [until, mark] = token.split(".");
  return Boolean(mark) && Number(until) > now && same(mark, sign(until));
}
export const token = (now = Date.now()) => { const until = String(now + LIFE * 1000); return `${until}.${sign(until)}`; };

export async function signIn() {
  (await cookies()).set(NAME, token(), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: LIFE, path: "/",
  });
}
export const isOwner = async () => valid((await cookies()).get(NAME)?.value);
/** Previews have nothing real to protect, so anyone can try the page there. */
export const mayWrite = async () => sample || (await isOwner());
