import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Button, Hero, Ticks } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { documents, faqs, steps } from "@/content/admissions";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Admissions",
  description: "Book a school visit, see the six admission steps and the documents you need for ExtraMile Preschool, Nallagandla.",
};

export default function Admissions() {
  return (
    <>
      <Hero title={<>Let&apos;s find <span>their place</span></>} text="Admissions are open from Playgroup to Grade 2. Start with a visit, and we'll guide you from there." photo="A parent and child being welcomed at the entrance">
        <Button href="#enquire">Book a School Visit</Button><Button href="#documents" kind="ghost">What to bring</Button>
      </Hero>
      <section className="warm" id="enquire">
        <div className="wrap two top">
          <div>
            <h2>Book a visit or ask a question</h2>
            <p className="lead">Tell us a little about your child.</p>
            <p className="direct">Prefer to talk?<br /><a href={site.tel}>Call {site.phone}</a><br /><WhatsAppButton className="link">Message us on WhatsApp</WhatsAppButton></p>
          </div>
          <EnquiryForm />
        </div>
      </section>
      <section>
        <div className="wrap"><h2>From first visit to first day</h2><ol className="journey">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol></div>
      </section>
      <section className="care" id="documents">
        <div className="wrap two top">
          <div><h2>Documents to bring</h2><p className="lead">You&apos;ll need these when you confirm the seat, not for your first visit.</p></div>
          <Ticks items={documents} />
        </div>
      </section>
      <section>
        <div className="wrap"><h2>Questions parents ask</h2><div className="faq">{faqs.map((f) => <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</div></div>
      </section>
    </>
  );
}
