import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { searchable } from "@/lib/seo";

/** Before launch pages are hidden by a tag on each page. Blocking them here as well would stop search engines from seeing that tag. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/preview"] },
    ...(searchable() && { sitemap: `${site.url}/sitemap.xml` }),
  };
}
