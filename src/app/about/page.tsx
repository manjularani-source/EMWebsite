import type { Metadata } from "next";
import { Button, Hero, Invite, Photo, Points, ToConfirm } from "@/components/ui";
import { values } from "@/content/about";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About us",
  description: "The story, vision, values and founder of ExtraMile Preschool in Nallagandla, Hyderabad.",
};

export default function About() {
  return (
    <>
      <Hero title={<>We go the extra mile <span>so your child can</span></>} text="ExtraMile is a nurturing early learning space in Nallagandla, where children explore, express themselves and grow with confidence." photo="Teachers and children together">
        <Button href={site.book}>Book a School Visit</Button><Button href="/curriculum" kind="ghost">How we teach</Button>
      </Hero>
      <section>
        <div className="wrap two top">
          <h2>Our story</h2>
          <div>
            <p className="lead">ExtraMile opened in 2013 with a simple belief: the preschool years should be filled with joy, safety, discovery and meaningful relationships.</p>
            <p className="lead">We wanted a balanced space, free of academic pressure but never without purpose. A place where children could be curious and playful, and guided with care.</p>
          </div>
        </div>
      </section>
      <section className="care">
        <div className="wrap two top">
          <div><h2>Our vision</h2><p className="lead">To be the most loved and trusted early childhood institution, empowering every child to discover their potential, develop with joy, and grow into a confident, compassionate and creative individual.</p></div>
          <div><h2>Our mission</h2><p className="lead">To provide a nurturing, stimulating and inclusive place where children develop intellectually, socially, emotionally and physically, through play-based learning, expert guidance and loving support.</p></div>
        </div>
      </section>
      <section>
        <div className="wrap founder">
          <Photo>Portrait of the founder</Photo>
          <div>
            <h2>Meet our founder</h2>
            <p className="contact-big">G V Manjula Rani</p>
            <p>Founder and Director</p>
            <p className="lead">A BITS Pilani alumna, Manjula Rani moved from a career in IT to early childhood education. Five years of managing a preschool franchise led to founding ExtraMile in 2013, driven by a passion for helping the whole child develop.</p>
            <ToConfirm>founder&apos;s wording and the order of these dates</ToConfirm>
          </div>
        </div>
      </section>
      <section className="warm"><div className="wrap"><h2>What we value</h2><Points items={values} /></div></section>
      <section>
        <div className="wrap"><h2>Our commitment to parents</h2><p className="lead">You are our partner, not just a parent. We listen, we share how your child is growing, and we guide with kindness and never with punishment.</p></div>
      </section>
      <Invite title="Come and meet us" text="Talk to the people who will care for your child." />
    </>
  );
}
