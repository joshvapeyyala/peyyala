// /robots.txt: search engines may read everything, and the site map is here.
// Template previews keep themselves out of search results (proxy.ts).
import type { MetadataRoute } from "next";
import { siteUrl } from "@/frontend/content/address";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
