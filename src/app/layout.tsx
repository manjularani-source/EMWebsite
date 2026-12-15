import type { Metadata, Viewport } from "next";
import { DM_Sans, Fredoka } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { WhatsApp } from "@/components/WhatsApp";
import { menu, site } from "@/content/site";
import "./globals.css";

// Downloaded at build time and served from our own site: visitors' browsers never contact Google for fonts.
const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const head = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "ExtraMile Preschool and Daycare in Nallagandla, Hyderabad", template: "%s | ExtraMile Preschool, Nallagandla" },
  description: "A Multiple Intelligences inspired preschool in Nallagandla, Hyderabad. Playgroup to Grade 2, with daycare till 8 PM, Monday to Friday.",
  // Hidden from search engines until launch is approved.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#EC5218" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${body.variable} ${head.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <p className="notice">Admissions are open. <Link href={site.book}>Book a school visit</Link></p>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer>
          <div className="wrap">
            <div>
              <h2>ExtraMile Preschool, Daycare &amp; Enrichment Centre</h2>
              <p>Nallagandla, Hyderabad</p>
            </div>
            <div>
              <h2>Explore</h2>
              <ul>{menu.filter((m) => m.href !== "/contact").map((m) => <li key={m.href}><Link href={m.href}>{m.label}</Link></li>)}</ul>
            </div>
            <div>
              <h2>Contact</h2>
              <ul>
                <li><Link href="/contact">Address and directions</Link></li>
                <li><a href={site.tel}>{site.phone}</a></li>
                <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
                <li><Link href="/privacy-policy">Privacy policy</Link></li>
              </ul>
            </div>
          </div>
        </footer>
        <WhatsApp />
        <div className="dock"><a href={site.tel}>Call</a><Link className="go" href={site.book}>Book a visit</Link></div>
      </body>
    </html>
  );
}
