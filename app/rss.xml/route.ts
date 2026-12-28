import { connection } from "next/server";
import { getArticles } from "@/lib/articles";
import { site, url } from "@/lib/config";
import { dateOf } from "@/lib/days";
import { getEntries, plain, titleOf } from "@/lib/entries";

const x = (s: string) => s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);

export async function GET() {
  await connection();
  const items = [
    ...getArticles().map((a) => ({ title: a.title, link: `/writing/${a.slug}`, date: new Date(a.date), text: a.summary })),
    ...[...(await getEntries()).values()].map((e) => ({
      title: `Day ${e.day}: ${titleOf(e)}`, link: `/days/${e.day}`, date: dateOf(e.day),
      text: [plain(e.learned), e.made && `Made: ${plain(e.made)}`].filter(Boolean).join("\n\n"),
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 40);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${x(site.name)}</title><link>${url}</link><description>${x(site.description)}</description>
${items.map((i) => `<item><title>${x(i.title)}</title><link>${url}${i.link}</link><guid>${url}${i.link}</guid><pubDate>${i.date.toUTCString()}</pubDate><description>${x(i.text)}</description></item>`).join("\n")}
</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
