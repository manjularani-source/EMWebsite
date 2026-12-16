import type { Metadata } from "next";
import { ToConfirm } from "@/components/ui";
import { getContact } from "@/server/content";

export const metadata: Metadata = { title: "Privacy policy", description: "How ExtraMile Preschool handles the details you share through this website." };

export default async function Privacy() {
  const contact = await getContact();
  return (
    <section>
      <div className="wrap prose">
        <h1>Privacy policy</h1>
        <ToConfirm>this is a working draft. A qualified adviser must review it before launch</ToConfirm>
        <p>This policy explains what happens to the details you share with ExtraMile Preschool through this website.</p>
        <h2>What we ask for</h2>
        <p>When you send an admission enquiry, we ask for:</p>
        <ul>
          <li>your name, mobile number and, if you choose, your email address</li>
          <li>your child&apos;s name and date of birth</li>
          <li>the class and academic year you are interested in, a preferred visit date and any message you add</li>
        </ul>
        <p>Please do not include medical or other sensitive details in the message.</p>
        <h2>Why we ask for it</h2>
        <p>We use these details to reply to your enquiry, arrange a school visit and guide you through admission. We contact you by call, WhatsApp or email only if you agree on the form.</p>
        <h2>Where it is kept</h2>
        <p>Your enquiry goes to ExtraMile&apos;s own admissions system, where our admissions team can see it. This website does not keep a copy.</p>
        <ToConfirm>how long enquiries are kept when a child does not join</ToConfirm>
        <h2>WhatsApp and Google Maps</h2>
        <p>If you tap a WhatsApp or Google Maps link, you leave this website, and those services handle your details under their own policies.</p>
        <h2>Your choices</h2>
        <p>You can ask to see, correct or delete your details, or ask us to stop contacting you. Call <a href={contact.tel}>{contact.phone}</a> or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
        <ToConfirm>the name of the person responsible for privacy questions and complaints</ToConfirm>
      </div>
    </section>
  );
}
