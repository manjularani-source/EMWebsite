import type { ReactNode } from "react";
import { Button, Hero, Invite, Rows } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { getContact, getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("contact-page");

export default async function Contact() {
  const [page, contact] = await Promise.all([getPage("contact-page"), getContact()]);
  const phone = <a href={contact.tel}>{contact.phone}</a>;
  const numbers: [string, ReactNode][] = contact.tel.endsWith(contact.whatsappDigits)
    ? [["Phone and WhatsApp", phone]]
    : [["Phone", phone], ["WhatsApp", contact.whatsapp]];
  return (
    <>
      <Hero hero={page.hero} needed="School front, as seen from the road">
        <Button href={contact.tel}>Call {contact.phone}</Button><WhatsAppButton className="btn ghost">WhatsApp us</WhatsAppButton>
      </Hero>
      <section>
        <div className="wrap">
          <h2>{page.find.heading}</h2>
          <Rows items={[
            ["Address", <>{contact.street} {contact.area}<br /><a target="_blank" rel="noopener" href={contact.map}>Get directions on Google Maps</a></>],
            ...numbers,
            ["Email", <a key="email" href={`mailto:${contact.email}`}>{contact.email}</a>],
            ["Opening time", `From ${contact.opens}, ${contact.daycareDays}`],
            ["School visits", "Monday to Saturday. Please book first"],
            ["Daycare", `Till ${contact.daycareCloses}, ${contact.daycareDays}`],
          ]} />
        </div>
      </section>
      <Invite {...page.invite} />
    </>
  );
}
