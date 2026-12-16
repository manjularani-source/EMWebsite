import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { PAGE_PATHS, getArticles, getClasses, getPage, type PageSlug } from "@/server/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = Object.keys(PAGE_PATHS) as PageSlug[];
  const [pages, classes, articles] = await Promise.all([Promise.all(slugs.map((s) => getPage(s))), getClasses(), getArticles()]);
  return [
    ...slugs.map((s, i) => ({ url: new URL(PAGE_PATHS[s], site.url).href, lastModified: pages[i]!.updatedAt ?? undefined })),
    ...classes.map((c) => ({ url: `${site.url}/programs/${c.slug}`, lastModified: c.updatedAt })),
    { url: `${site.url}/blog`, lastModified: articles[0]?.updatedAt },
    ...articles.map((a) => ({ url: `${site.url}/blog/${a.slug}`, lastModified: a.updatedAt })),
    { url: `${site.url}/privacy-policy` },
  ];
}
