import type { Metadata } from "next";
import { site } from "@/content/site";

/** Hidden from search engines unless the live server says otherwise, so a test copy can never be listed by accident. */
export const searchable = () => process.env.SEARCH_ENGINES === "allow";

export const robotsTag = (): Metadata["robots"] => (searchable() ? { index: true, follow: true } : { index: false, follow: false });

/** The picture shown when a page is shared on WhatsApp or social media. Kept in public/. */
const SHARE_CARD = { url: "/share-card.png", width: 1200, height: 630, alt: "ExtraMile Preschool, Nallagandla, Hyderabad. Where every child learns their own way." };

/** One official address per page, whatever is added to the link, and the text shown when the page is shared. */
export const pageDetails = (path: string, title: string, description: string): Metadata => ({
  description,
  alternates: { canonical: path },
  openGraph: { type: "website", locale: "en_IN", siteName: site.name, url: path, title, description, images: [SHARE_CARD] },
});

type Contact = { tel: string; email: string; street: string; area: string; map: string };

/** Describes the school to search engines. Only facts that visitors can also see; no ratings, which Google does not allow schools to mark up themselves. */
export function schoolData(contact: Contact) {
  const postalCode = /\b\d{6}\b/.exec(contact.area)?.[0];
  return {
    "@context": "https://schema.org",
    "@type": "Preschool",
    "@id": `${site.url}/#school`,
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon.png`,
    image: `${site.url}/share-card.png`,
    telephone: contact.tel.replace("tel:", ""),
    email: contact.email,
    hasMap: contact.map,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${contact.street.replace(/,\s*$/, "")}, Nallagandla`,
      addressLocality: "Hyderabad",
      addressRegion: "Telangana",
      postalCode,
      addressCountry: "IN",
    },
  };
}

type Article = { title: string; slug: string; summary: string; date?: string | null; updatedAt: string };

export const articleData = (a: Article) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: a.title,
  description: a.summary,
  ...(a.date ? { datePublished: a.date } : {}),
  dateModified: a.updatedAt,
  image: `${site.url}/share-card.png`,
  mainEntityOfPage: `${site.url}/blog/${a.slug}`,
  author: { "@type": "Organization", name: site.name, url: site.url },
  publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/icon.png` } },
});

export const trailData = (steps: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: steps.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, item: new URL(s.path, site.url).href })),
});

export const questionData = (items: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((i) => ({ "@type": "Question", name: i.question, acceptedAnswer: { "@type": "Answer", text: i.answer } })),
});
