// /sitemap.xml: the pages search engines should list
import type { MetadataRoute } from "next";
import { siteUrl } from "@/frontend/content/address";
import { pages } from "@/frontend/content/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({ url: page.path === "/" ? siteUrl : siteUrl + page.path }));
}
