import type { Metadata, Viewport } from "next";
import { DM_Sans, Fredoka } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChangeChoice, Consent } from "@/components/Consent";
import { Header } from "@/components/Header";
import { WhatsApp } from "@/components/WhatsApp";
import { menu, site } from "@/content/site";
import { robotsTag } from "@/lib/seo";
import { statisticsId } from "@/lib/statistics";
import { getAnnouncement, getContact, getEvents, isPreview } from "@/server/content";
import "./globals.css";

// Pages are rebuilt when content is published, and hourly so dated announcements come and go.
export const revalidate = 3600;

// Downloaded at build time and served from our own site: visitors' browsers never contact Google for fonts.
const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const head = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "ExtraMile Preschool and Daycare in Nallagandla, Hyderabad", template: "%s | ExtraMile Preschool, Nallagandla" },
  description: "A Multiple Intelligences inspired preschool in Nallagandla, Hyderabad. Playgroup to Grade 2, with daycare till 8 PM, Monday to Friday.",
  robots: robotsTag(),
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#EC5218" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [contact, announcement, preview, events] = await Promise.all([getContact(), getAnnouncement(), isPreview(), getEvents()]);
  const items = menu.filter((m) => m.href !== "/events" || events.length);
  // Staff checking drafts are not visitors, so they are never counted.
  const statistics = preview ? null : statisticsId();
  return (
    <html lang="en-IN" className={`${body.variable} ${head.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {preview && <div className="preview">Preview: unpublished changes are showing. <form method="post" action="/preview/exit"><button>Close preview</button></form></div>}
        {announcement && <p className="notice">{announcement.text}{announcement.linkTo && announcement.linkText && <> <Link href={announcement.linkTo}>{announcement.linkText}</Link></>}</p>}
        <Header items={items} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer>
          <div className="wrap">
            <div>
              <h2>ExtraMile Preschool, Daycare &amp; Enrichment Centre</h2>
              <p>Nallagandla, Hyderabad</p>
            </div>
            <div>
              <h2>Explore</h2>
              <ul>{items.filter((m) => m.href !== "/contact").map((m) => <li key={m.href}><Link href={m.href}>{m.label}</Link></li>)}<li><Link href="/admissions#questions">Questions parents ask</Link></li></ul>
            </div>
            <div>
              <h2>Contact</h2>
              <ul>
                <li><Link href="/contact">Address and directions</Link></li>
                <li><a href={contact.tel}>{contact.phone}</a></li>
                <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
                {contact.instagram && <li><a href={contact.instagram} target="_blank" rel="noopener">Instagram</a></li>}
                <li><Link href="/privacy-policy">Privacy policy</Link></li>
                {statistics && <li><ChangeChoice /></li>}
              </ul>
            </div>
          </div>
        </footer>
        <WhatsApp number={contact.whatsappDigits} />
        <div className="dock"><a href={contact.tel}>Call</a><Link className="go" href={site.book}>Book a visit</Link></div>
        {statistics && <Consent id={statistics} />}
      </body>
    </html>
  );
}
