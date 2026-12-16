import { Button, Hero, Invite, Picture, Points, ToConfirm, photosIn } from "@/components/ui";
import { site } from "@/content/site";
import { getPage, getTeam, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("about");

export default async function About() {
  const [page, team] = await Promise.all([getPage("about"), getTeam()]);
  return (
    <>
      <Hero hero={page.hero} art={["people", "self", "art"]}>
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
        <div className={photosIn([page.founder]).length ? "wrap founder" : "wrap"}>
          <Picture image={page.founder.photo} />
          <div>
            <h2>{page.founder.heading}</h2>
            <p className="contact-big">{page.founder.name}</p>
            <p>{page.founder.role}</p>
            <p className="lead">{page.founder.text}</p>
            <ToConfirm>{page.founder.openQuestion}</ToConfirm>
          </div>
        </div>
      </section>
      {!!team.length && (
        <section id="team">
          <div className="wrap">
            <h2>Our team</h2>
            <p className="lead">The people who will care for your child.</p>
            <ul className="team">
              {team.map((t) => (
                <li key={t.id}>
                  <Picture image={t.photo} art={["people"]} />
                  <h3>{t.name}</h3>
                  <p className="role">{t.role}</p>
                  {t.experience && <p>{t.experience}</p>}
                  {t.about && <p>{t.about}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className="warm"><div className="wrap"><h2>{page.values.heading}</h2><Points items={page.values.items} /></div></section>
      <section><div className="wrap"><h2>{page.commitment.heading}</h2><p className="lead">{page.commitment.text}</p></div></section>
      <Invite {...page.invite} />
    </>
  );
}
