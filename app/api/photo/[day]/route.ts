import { getEntries, getPhoto } from "@/lib/entries";
import { mayWrite } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ day: string }> }) {
  const day = Number((await params).day), id = Number(new URL(req.url).searchParams.get("v"));
  const none = () => new Response("Not found", { status: 404 });
  if (!Number.isInteger(day) || !Number.isInteger(id) || id <= 0) return none();
  const open = (await getEntries()).get(day)?.photo === id;
  if (!open && !(await mayWrite())) return none();
  const data = await getPhoto(day, id);
  if (!data) return none();
  return new Response(Buffer.from(data, "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": open ? "public, max-age=31536000, immutable" : "private, no-store" },
  });
}
