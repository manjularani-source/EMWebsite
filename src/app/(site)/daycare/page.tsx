import { Button, Hero, Invite, Points, Rows, Ticks, ToConfirm, Waiting } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { site } from "@/content/site";
import { getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("daycare");

export default async function Daycare() {
  const page = await getPage("daycare");
  const details = page.details.items ?? [];
  const answered = details.filter((d) => d.answer);
  const waiting = details.filter((d) => !d.answer);
  return (
    <>
      <Hero hero={page.hero} needed="Children settled and happy in the daycare space">
        <Button href={site.daycareEnquiry}>Ask about daycare</Button><WhatsAppButton className="btn ghost">WhatsApp us</WhatsAppButton>
      </Hero>
      <section><div className="wrap"><h2>{page.day.heading}</h2><Points items={page.day.items} /></div></section>
      <section className="care">
        <div className="wrap two"><h2>{page.safety.heading}</h2><Ticks items={page.safety.points} /></div>
        <div className="wrap"><ToConfirm>{page.safety.openQuestion}</ToConfirm></div>
      </section>
      <section className="warm">
        <div className="wrap">
          <h2>{page.details.heading}</h2>
          {!!answered.length && <Rows items={answered.map((d) => [d.title, d.answer])} />}
          {!!waiting.length && <Waiting suffix="your answer needed" items={waiting.map((d) => ({ title: d.title, text: d.question }))} />}
        </div>
      </section>
      <Invite {...page.invite} href={site.daycareEnquiry} />
    </>
  );
}
