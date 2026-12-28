import { getArticles } from "@/lib/articles";
import { sample } from "@/lib/config";
import { kv } from "@/lib/kv";
import { isOwner } from "@/lib/session";
import { recordHit } from "@/lib/count";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node|go-http|java\//i;
const done = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  const h = req.headers, db = kv(), agent = h.get("user-agent") ?? "";
  // Your own visits, robots and calls from other sites are not visitors.
  if (sample || !db || !agent || BOTS.test(agent) || (h.get("sec-fetch-site") ?? "same-origin") !== "same-origin" || (await isOwner())) return done();

  const text = await req.text();
  let body: { path?: unknown; read?: unknown };
  try { body = JSON.parse(text.slice(0, 500)); } catch { return new Response(null, { status: 400 }); }
  const slug = typeof body?.path === "string" ? /^\/writing\/([^/]+)$/.exec(body.path)?.[1] : undefined;
  const country = h.get("x-vercel-ip-country") ?? "";
  try {
    await recordHit(db, {
      ip: h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "", agent,
      country: /^[A-Z]{2}$/.test(country) ? country : null,
      slug: getArticles().some((a) => a.slug === slug) ? slug : undefined, read: body?.read === true,
    });
  } catch (e) { console.error("Could not count a visit", e); }
  return done();
}
