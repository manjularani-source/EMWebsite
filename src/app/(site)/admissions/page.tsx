import { EnquiryForm } from "@/components/EnquiryForm";
import { Button, Hero, SearchData, Ticks } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { questionData } from "@/lib/seo";
import { getClassChoices, getContact, getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("admissions");

export default async function Admissions() {
  const [page, contact, classes] = await Promise.all([getPage("admissions"), getContact(), getClassChoices()]);
  return (
    <>
      {!!page.questions.items?.length && <SearchData data={questionData(page.questions.items)} />}
      <Hero hero={page.hero} needed="A parent and child being welcomed at the entrance">
        <Button href="#enquire">Book a School Visit</Button><Button href="#documents" kind="ghost">What to bring</Button>
      </Hero>
      <section className="warm" id="enquire">
        <div className="wrap two top">
          <div>
            <h2>{page.enquire.heading}</h2>
            <p className="lead">{page.enquire.text}</p>
            <p className="direct">Prefer to talk?<br /><a href={contact.tel}>Call {contact.phone}</a><br /><WhatsAppButton className="link">Message us on WhatsApp</WhatsAppButton></p>
          </div>
          <EnquiryForm classes={classes} tel={contact.tel} phone={contact.phone} />
        </div>
      </section>
      <section>
        <div className="wrap"><h2>{page.journey.heading}</h2><ol className="journey">{page.journey.steps?.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol></div>
      </section>
      <section className="care" id="documents">
        <div className="wrap two top">
          <div><h2>{page.documents.heading}</h2><p className="lead">{page.documents.text}</p></div>
          <Ticks items={page.documents.items} />
        </div>
      </section>
      <section>
        <div className="wrap"><h2>{page.questions.heading}</h2><div className="faq">{page.questions.items?.map((f) => <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</div></div>
      </section>
    </>
  );
}
