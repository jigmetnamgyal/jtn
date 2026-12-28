import { card, size } from "@/lib/card";
import { site } from "@/lib/config";
import { dateOf, longDate } from "@/lib/days";
import { getEntries, titleOf } from "@/lib/entries";

export { size };
export const contentType = "image/png";
export const alt = "What I learned that day";
export default async function Image({ params }: { params: Promise<{ day: string }> }) {
  const e = (await getEntries()).get(Number((await params).day));
  return e ? card(titleOf(e), `Day ${e.day}, ${longDate(dateOf(e.day))}`) : card(site.description, "");
}
