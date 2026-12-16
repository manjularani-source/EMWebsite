import { Button, Hero, Invite, PointRows, Points, Ticks } from "@/components/ui";
import { site } from "@/content/site";
import { getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("curriculum");

export default async function Curriculum() {
  const page = await getPage("curriculum");
  return (
    <>
      <Hero hero={page.hero} needed="Children working on different activities in one classroom">
        <Button href={site.book}>Book a School Visit</Button><Button href="/programs" kind="ghost">See our programs</Button>
      </Hero>
      <section>
        <div className="wrap">
          <h2>{page.smart.heading}</h2>
          <p className="lead">{page.smart.text}</p>
          <div className="cards">
            {page.smart.items?.map((s, i) => (
              <details key={s.name} className="card" open={i === 0}>
                <summary><h3>{s.name}</h3><span>{s.formal}</span></summary>
                <dl><dt>What children do</dt><dd>{s.activity}</dd><dt>Where you&apos;ll see it</dt><dd>{s.seen}</dd></dl>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="care">
        <div className="wrap two">
          <div><h2>{page.feelings.heading}</h2><p className="lead">{page.feelings.text}</p></div>
          <Ticks items={page.feelings.points} />
        </div>
      </section>
      <section><div className="wrap"><h2>{page.growth.heading}</h2><PointRows items={page.growth.items} /></div></section>
      <section className="warm"><div className="wrap"><h2>{page.teaching.heading}</h2><Points items={page.teaching.items} /></div></section>
      <Invite {...page.invite} />
    </>
  );
}
