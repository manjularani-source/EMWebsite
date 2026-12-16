import "server-only";
import config from "@payload-config";
import { draftMode, headers } from "next/headers";
import { getPayload, type GlobalSlug } from "payload";
import { cache } from "react";
import { pageDetails } from "@/lib/seo";
import type { Config } from "@/payload-types";

/** Visitors get published content only. Signed-in staff who pressed Preview also get their unpublished changes. */
const reader = cache(async () => {
  const payload = await getPayload({ config });
  const { isEnabled } = await draftMode();
  const user = isEnabled ? (await payload.auth({ headers: await headers() })).user : null;
  return { payload, rules: { overrideAccess: false, user, draft: Boolean(user), depth: 2 } as const };
});

export const isPreview = async () => (await reader()).rules.draft;

async function readPage<S extends GlobalSlug>(slug: S): Promise<Config["globals"][S]> {
  const { payload, rules } = await reader();
  const page = (await payload.findGlobal({ slug, ...rules })) as Config["globals"][S];
  // An empty page must never replace a good one: failing here keeps the last good copy online.
  if (!page?.updatedAt) throw new Error(`No published content for "${slug}". On a new computer, run: npm run content:setup`);
  return page;
}
export const getPage = cache(readPage) as typeof readPage;

export const getContact = cache(async () => {
  const c = await getPage("contact");
  const digits = (n: string) => n.replace(/\D/g, "");
  return { ...c, tel: `tel:+91${digits(c.phone)}`, whatsappDigits: digits(c.whatsapp) };
});

export const getClasses = cache(async () => {
  const { payload, rules } = await reader();
  return (await payload.find({ collection: "classes", sort: "order", pagination: false, ...rules })).docs;
});

/** For the build, which runs outside any visit and so has no preview to check. */
export async function publishedClassSlugs() {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "classes", overrideAccess: false, pagination: false, select: { slug: true } });
  return docs.map(({ slug }) => ({ slug }));
}

export const getTestimonials = cache(async () => {
  const { payload, rules } = await reader();
  return (await payload.find({ collection: "testimonials", sort: "order", pagination: false, ...rules })).docs;
});

export const getAnnouncement = cache(async () => {
  const { payload, rules } = await reader();
  const now = new Date().toISOString();
  const { docs } = await payload.find({
    collection: "announcements", limit: 1, sort: "-createdAt", ...rules,
    where: { and: [
      { or: [{ from: { exists: false } }, { from: { less_than_equal: now } }] },
      { or: [{ until: { exists: false } }, { until: { greater_than: now } }] },
    ] },
  });
  return docs[0];
});

/** Only what the form needs: this is sent to the browser. */
export const getClassChoices = async () => (await getClasses()).map(({ crmCode, name, minAge, maxAge }) => ({ crmCode, name, minAge, maxAge }));

/** Where each editable page lives. Also the list of pages for search engines. */
export const PAGE_PATHS = {
  home: "/", about: "/about", curriculum: "/curriculum", "programs-page": "/programs", daycare: "/daycare",
  campus: "/campus", admissions: "/admissions", "contact-page": "/contact",
} as const satisfies Record<Exclude<GlobalSlug, "contact">, string>;
export type PageSlug = keyof typeof PAGE_PATHS;

export async function pageMetadata(slug: PageSlug) {
  const { seo } = await getPage(slug);
  return { ...pageDetails(PAGE_PATHS[slug], seo.title, seo.description), title: slug === "home" ? { absolute: seo.title } : seo.title };
}
