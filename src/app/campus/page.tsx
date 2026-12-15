import type { Metadata } from "next";
import { Button, Hero, Invite, Photo, Rows, Ticks, ToConfirm } from "@/components/ui";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Our campus",
  description: "Classrooms, learning corners, outdoor play and safety at ExtraMile Preschool's Nallagandla campus.",
};

export default function Campus() {
  return (
    <>
      <Hero title={<>Every corner <span>invites curiosity</span></>} text="Quiet places to read, busy places to make things, and room to run. Come and see where your child will spend their day." photo="School entrance or a bright classroom">
        <Button href={site.book}>Book a School Visit</Button><Button href={site.map} kind="ghost">Get directions</Button>
      </Hero>
      <section>
        <div className="wrap"><h2>Look around</h2><div className="shots"><Photo>Classroom with children at work</Photo><Photo>Outdoor play</Photo><Photo>Reading corner</Photo></div></div>
      </section>
      <section className="warm">
        <div className="wrap">
          <h2>Spaces for every kind of learner</h2>
          <Rows items={[
            ["Classrooms", "Bright, airy rooms with child-height furniture, open shelves and walls that show children's work"],
            ["Learning corners", "Places for reading, art, science, dramatic play, building and sensory activities"],
            ["Outdoor play", "Space for running, climbing and discovering nature"],
            ["Rest spaces", "Quiet, cosy areas for younger children and daycare"],
          ]} />
          <ToConfirm>these four, and whether you have an art studio, music room, STEM lab, library or hall</ToConfirm>
        </div>
      </section>
      <section className="care">
        <div className="wrap two top">
          <div><h2>Safe and clean</h2><p className="lead">Children learn best when they feel secure.</p></div>
          <Ticks items={["CCTV-monitored campus", "Children leave only with an authorised adult", "Rounded furniture and non-toxic materials", "Child-sized washrooms, cleaned regularly", "Handwashing before meals and after play"]} />
        </div>
        <div className="wrap"><ToConfirm>all five of these are true today</ToConfirm></div>
      </section>
      <Invite />
    </>
  );
}
