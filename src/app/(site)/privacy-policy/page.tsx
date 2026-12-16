import type { Metadata } from "next";
import { pageDetails } from "@/lib/seo";
import { statisticsId } from "@/lib/statistics";
import { getContact } from "@/server/content";

export const metadata: Metadata = { ...pageDetails("/privacy-policy", "Privacy policy", "How ExtraMile Preschool handles the details you share through this website."), title: "Privacy policy" };

export default async function Privacy() {
  const contact = await getContact();
  return (
    <section>
      <div className="wrap prose">
        <h1>Privacy policy</h1>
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
        <p>If your child does not join, we keep your enquiry for three months after it is closed. We then erase your family&apos;s details. Backup copies made earlier can still hold them until those copies are deleted.</p>
        <p>The admissions system runs on a server we rent from a hosting company. The server may be outside India.</p>
        <h2>WhatsApp, Google Maps, Instagram and YouTube</h2>
        <p>If you tap a WhatsApp or Google Maps link, you leave this website, and those services handle your details under their own policies. The same applies if you open our Instagram page or play an Instagram or YouTube video here. Nothing is loaded from either until you press play.</p>
        <h2 id="statistics">Visitor statistics</h2>
        {statisticsId() ? (
          <>
            <p>We use Google Analytics to see which pages help parents. It loads, and its cookies are set, only if you choose Allow. It then records the pages you visit, roughly where you are, the kind of device you use, how you found us, and whether a call, WhatsApp or enquiry button was used. Google handles this information under its own policy.</p>
            <p>We never send Google what you type into our form. You can change your mind at any time with Cookie choices at the bottom of every page. We keep your answer in your browser so that we don&apos;t have to ask again.</p>
          </>
        ) : <p>This website does not use visitor statistics or advertising cookies.</p>}
        <h2>Your choices</h2>
        <p>You can ask to see, correct or delete your details, or ask us to stop contacting you. Call <a href={contact.tel}>{contact.phone}</a> or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
        <p>For any privacy question or complaint, use the same number or email and tell us it is about privacy.</p>
      </div>
    </section>
  );
}
