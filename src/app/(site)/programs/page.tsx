import Link from "next/link";
import { Button, Hero, Invite, PointRows, ToConfirm } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { ages } from "@/content/crm-classes";
import { site } from "@/content/site";
import { getClasses, getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("programs-page");

export default async function Programs() {
  const [page, classes] = await Promise.all([getPage("programs-page"), getClasses()]);
  return (
    <>
      <Hero hero={page.hero} needed="Children from different classes together"><Button href={site.book}>Book a School Visit</Button></Hero>
      <section className="warm">
        <div className="wrap">
          <h2>{page.classes.heading}</h2>
          <div className="ages">
            {classes.map((p) => (
              <Link key={p.slug} href={`/programs/${p.slug}`}><span className="age">{ages(p)}<i>years</i></span><h3>{p.name}</h3><p>{p.text}</p></Link>
            ))}
          </div>
        </div>
      </section>
      <section className="care">
        <div className="wrap closing">
          <div><h2>{page.daycare.heading}</h2><p className="lead">{page.daycare.text}</p></div>
          <Button href="/daycare">See daycare</Button>
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>{page.enrichment.heading}</h2>
          <p className="lead">{page.enrichment.text}</p>
          <PointRows items={page.enrichment.items} />
          <ToConfirm>{page.enrichment.openQuestion}</ToConfirm>
          <p className="more"><WhatsAppButton className="btn ghost">Ask on WhatsApp</WhatsAppButton></p>
        </div>
      </section>
      <Invite {...page.invite} />
    </>
  );
}
