import { Button, Hero, Invite, Points, Rows, Ticks, ToConfirm } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { site } from "@/content/site";
import { getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("daycare");

export default async function Daycare() {
  const page = await getPage("daycare");
  const answered = (page.details.items ?? []).filter((d) => d.answer);
  return (
    <>
      <Hero hero={page.hero} art={["moon", "book", "self"]}>
        <Button href={site.daycareEnquiry}>Ask about daycare</Button><WhatsAppButton className="btn ghost">WhatsApp us</WhatsAppButton>
      </Hero>
      <section><div className="wrap"><h2>{page.day.heading}</h2><Points items={page.day.items} /></div></section>
      <section className="care">
        <div className="wrap two"><h2>{page.safety.heading}</h2><Ticks items={page.safety.points} /></div>
        <div className="wrap"><ToConfirm>{page.safety.openQuestion}</ToConfirm></div>
      </section>
      {!!answered.length && <section className="warm"><div className="wrap"><h2>{page.details.heading}</h2><Rows items={answered.map((d) => [d.title, d.answer])} /></div></section>}
      <Invite {...page.invite} href={site.daycareEnquiry} />
    </>
  );
}
