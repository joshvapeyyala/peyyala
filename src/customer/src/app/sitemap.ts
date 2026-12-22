// /sitemap.xml: the pages search engines should list. The site is one page.
import type { MetadataRoute } from "next";
import { siteUrl } from "@/frontend/content/address";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }];
}
