import { card, size } from "@/lib/card";
import { site } from "@/lib/config";

export { size };
export const contentType = "image/png";
export const alt = site.name;
export default () => card(site.description, "A music box with one pin for every day.", true);
