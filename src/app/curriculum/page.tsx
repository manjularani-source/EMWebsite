import type { Metadata } from "next";
import { Button, Hero, Invite, Points, Rows, Ticks } from "@/components/ui";
import { intelligences, methods } from "@/content/curriculum";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Our curriculum",
  description: "How ExtraMile plans each week around eight intelligences, with play, themes, circle time and social emotional learning.",
};

export default function Curriculum() {
  return (
    <>
      <Hero title={<>Every child is smart <span>in their own way</span></>}
        text="Our curriculum is inspired by Dr. Howard Gardner's Multiple Intelligences framework. It gives each child many ways to learn, and many chances to shine."
        photo="Children working on different activities in one classroom">
        <Button href={site.book}>Book a School Visit</Button><Button href="/programs" kind="ghost">See our programs</Button>
      </Hero>
      <section>
        <div className="wrap">
          <h2>The eight intelligences</h2>
          <p className="lead">We plan activities across all eight through the week. Open each one to see what it looks like in school.</p>
          <div className="cards">
            {intelligences.map((s, i) => (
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
          <div><h2>Feelings come first</h2><p className="lead">Social Emotional Learning runs through the whole day. Children practise understanding their feelings, caring about others and making friends.</p></div>
          <Ticks items={["Empathy and friendship", "Self-regulation and resilience", "Communication and cooperation", "Positive reinforcement, never punishment"]} />
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>The whole child, growing together</h2>
          <Rows items={[
            ["Social and emotional", "Empathy, self-regulation, communication and friendships"],
            ["Physical", "Fine and gross motor skills, body awareness and health habits"],
            ["Cognitive", "Critical thinking, problem-solving, pre-literacy and numeracy"],
            ["Creative arts", "Expression through music, art, drama and movement"],
            ["Language", "Mother tongue foundation, English exposure and storytelling"],
          ]} />
        </div>
      </section>
      <section className="warm"><div className="wrap"><h2>How we teach</h2><Points items={methods} /></div></section>
      <Invite title="See it in a real classroom" text="The best way to understand how we teach is to watch it happen." />
    </>
  );
}
