import type { Metadata } from "next";
import { Button, Hero, Invite, Rows } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, WhatsApp or visit ExtraMile Preschool, opposite Aparna Sarovar, Nallagandla, Hyderabad 500019.",
};

export default function Contact() {
  return (
    <>
      <Hero title={<>Talk to us, <span>or drop in</span></>} text="We're opposite Aparna Sarovar in Nallagandla, and happy to answer any question." photo="School front, as seen from the road">
        <Button href={site.tel}>Call {site.phone}</Button><WhatsAppButton className="btn ghost">WhatsApp us</WhatsAppButton>
      </Hero>
      <section>
        <div className="wrap">
          <h2>Find us</h2>
          <Rows items={[
            ["Address", <>{site.address.join(" ")}<br /><a target="_blank" rel="noopener" href={site.map}>Get directions on Google Maps</a></>],
            ["Phone and WhatsApp", <a key="tel" href={site.tel}>{site.phone}</a>],
            ["Email", <a key="email" href={`mailto:${site.email}`}>{site.email}</a>],
            ["Opening time", "From 8 AM"],
            ["Daycare", "Till 8 PM, Monday to Friday"],
          ]} />
        </div>
      </section>
      <Invite title="Want to see the school?" text="Send us a few details and we'll call to confirm a time." />
    </>
  );
}
