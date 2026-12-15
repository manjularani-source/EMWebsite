import type { Metadata } from "next";
import { Button, Hero, Invite, Points, Ticks, ToConfirm, Waiting } from "@/components/ui";
import { WhatsAppButton } from "@/components/WhatsApp";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Daycare till 8 PM",
  description: "Daycare in Nallagandla, open till 8 PM, Monday to Friday, in the same caring environment as ExtraMile Preschool.",
};

export default function Daycare() {
  return (
    <>
      <Hero title={<>Daycare <span>till 8 PM</span></>} text="Monday to Friday. A safe, warm continuation of your child's day, with people and spaces they already know." photo="Children settled and happy in the daycare space">
        <Button href={site.daycareEnquiry}>Ask about daycare</Button><WhatsAppButton className="btn ghost">WhatsApp us</WhatsAppButton>
      </Hero>
      <section>
        <div className="wrap">
          <h2>What their time here looks like</h2>
          <Points items={[
            { title: "Supervised routines", text: "A steady rhythm to the day, with familiar adults nearby." },
            { title: "Space to rest", text: "Quiet, cosy areas for rest and transition, especially for younger children." },
            { title: "Things to do", text: "Creative activities and play that keep children happily engaged." },
            { title: "Kind guidance", text: "Positive reinforcement and compassionate behaviour guidance at all times." },
          ]} />
        </div>
      </section>
      <section className="care">
        <div className="wrap two">
          <h2>Safe and clean, all day</h2>
          <Ticks items={["CCTV-monitored campus", "Parent-verified entry", "Rounded furniture and non-toxic materials", "Child-sized washrooms, cleaned regularly"]} />
        </div>
        <div className="wrap"><ToConfirm>all four of these are true today</ToConfirm></div>
      </section>
      <section className="warm">
        <div className="wrap">
          <h2>Good to know</h2>
          <Waiting suffix="your answer needed" items={[
            { title: "Meals", text: "Are meals and snacks provided, or sent from home?" },
            { title: "Ages", text: "What is the youngest age accepted?" },
            { title: "Updates", text: "How do parents hear about their child's day?" },
            { title: "Other children", text: "Can children from other schools join?" },
          ]} />
        </div>
      </section>
      <Invite title="Let's talk about your timings" text="Tell us your working hours and we'll explain how daycare can fit." href={site.daycareEnquiry} />
    </>
  );
}
