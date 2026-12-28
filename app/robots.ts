import type { MetadataRoute } from "next";
import { sample, url } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return sample ? { rules: { userAgent: "*", disallow: "/" } } : { rules: { userAgent: "*", disallow: ["/write$", "/api/"] }, sitemap: `${url}/sitemap.xml` };
}
