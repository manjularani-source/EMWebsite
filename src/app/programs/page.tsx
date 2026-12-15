import type { Metadata } from "next";
import Link from "next/link";
import { Button, Hero, Invite, Rows, ToConfirm } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { ages, programs } from "@/content/programs";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Our programs",
  description: "Playgroup, Nursery, PP1 (LKG), PP2 (UKG), Grade 1 and Grade 2 at ExtraMile Preschool, for children aged 2 to 8.",
};

export default function Programs() {
  return (
    <>
      <Hero title={<>The right start <span>at every age</span></>}
        text="From a gentle first day in Playgroup to confident learning in Grade 2, each class builds on the one before." photo="Children from different classes together">
        <Button href={site.book}>Book a School Visit</Button>
      </Hero>
      <section className="warm">
        <div className="wrap">
          <h2>Find your child&apos;s class</h2>
          <div className="ages">
            {programs.map((p) => (
              <Link key={p.slug} href={`/programs/${p.slug}`}><span className="age">{ages(p)}<i>years</i></span><h3>{p.name}</h3><p>{p.text}</p></Link>
            ))}
          </div>
        </div>
      </section>
      <section className="care">
        <div className="wrap closing">
          <div><h2>Daycare till 8 PM</h2><p className="lead">Monday to Friday, in the same caring environment as school.</p></div>
          <Button href="/daycare">See daycare</Button>
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>Enrichment</h2>
          <p className="lead">Extra ways to explore what your child loves. Message us to ask what is running now.</p>
          <Rows items={[
            ["Music and rhythm", "Vocal training, rhythm instruments and musical storytelling"],
            ["Visual arts", "Painting, clay modelling, collage and mixed media"],
            ["Movement and dance", "Folk, classical and creative movement"],
            ["Yoga and mindfulness", "Age-appropriate breathing, stretching and calming techniques"],
            ["STEM exploration", "Simple experiments, nature observation and early coding concepts"],
            ["Storytelling and drama", "Puppetry, role play and theatrical storytelling"],
          ]} />
          <ToConfirm>which of these run today</ToConfirm>
          <p className="more"><WhatsAppButton className="btn ghost">Ask on WhatsApp</WhatsAppButton></p>
        </div>
      </section>
      <Invite />
    </>
  );
}
