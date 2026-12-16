import { Button, Hero, Invite, Picture, Points, ToConfirm } from "@/components/ui";
import { site } from "@/content/site";
import { getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("about");

export default async function About() {
  const page = await getPage("about");
  return (
    <>
      <Hero hero={page.hero} needed="Teachers and children together">
        <Button href={site.book}>Book a School Visit</Button><Button href="/curriculum" kind="ghost">How we teach</Button>
      </Hero>
      <section>
        <div className="wrap two top">
          <h2>{page.story.heading}</h2>
          <div>{page.story.text.split(/\n\s*\n/).map((p) => <p key={p} className="lead">{p}</p>)}</div>
        </div>
      </section>
      <section className="care">
        <div className="wrap two top">
          <div><h2>{page.vision.heading}</h2><p className="lead">{page.vision.text}</p></div>
          <div><h2>{page.mission.heading}</h2><p className="lead">{page.mission.text}</p></div>
        </div>
      </section>
      <section>
        <div className="wrap founder">
          <Picture image={page.founder.photo} needed="Portrait of the founder" />
          <div>
            <h2>{page.founder.heading}</h2>
            <p className="contact-big">{page.founder.name}</p>
            <p>{page.founder.role}</p>
            <p className="lead">{page.founder.text}</p>
            <ToConfirm>{page.founder.openQuestion}</ToConfirm>
          </div>
        </div>
      </section>
      <section className="warm"><div className="wrap"><h2>{page.values.heading}</h2><Points items={page.values.items} /></div></section>
      <section><div className="wrap"><h2>{page.commitment.heading}</h2><p className="lead">{page.commitment.text}</p></div></section>
      <Invite {...page.invite} />
    </>
  );
}
