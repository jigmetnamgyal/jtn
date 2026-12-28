import { getArticles } from "@/lib/articles";
import { card, size } from "@/lib/card";
import { site } from "@/lib/config";
import { meta } from "@/lib/view";

export { size };
export const contentType = "image/png";
export const alt = "Article";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, a = getArticles().find((x) => x.slug === slug);
  return a ? card(a.title, meta(a, null)) : card(site.description, "");
}
