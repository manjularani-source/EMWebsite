import Link from "next/link";
import { SmartTabs } from "@/components/SmartTabs";
import { Button, Photo, Ticks } from "@/components/ui";
import { morning } from "@/content/curriculum";
import { ages, programs } from "@/content/programs";
import { site } from "@/content/site";

const facts = [
  ["Ages 2 to 8", "Playgroup to Grade 2"],
  ["All 8 intelligences", "Planned across every week"],
  ["Daycare till 8 PM", "Monday to Friday"],
  ["In Nallagandla", "Opposite Aparna Sarovar"],
];

const voices = [
  {
    name: "Ashok Reddivari",
    text: "Extra Mile school provides nurturing and stimulating environment. The play based learning approach encourages exploration and creativity. Teachers and the staff at Extra Mile always go the extra mile. We're really happy with the school and have no concerns. Thanks for the support throughout the year!",
  },
  {
    name: "Nirlipta Parida",
    text: "We love ExtraMile Preschool, where our son started Nursery at 2.5 years. We chose it for its excellent staff-to-student ratio, safe environment, and positive reviews. The engaging activities and caring teachers have significantly improved our son. We highly recommend ExtraMile Preschool to other parents.",
  },
];

export default function Home() {
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div>
            <h1>Where every child learns <span>their own way</span></h1>
            <p>Discover a preschool where curiosity, creativity, communication and confidence come together.</p>
            <div className="acts"><Button href={site.book}>Book a School Visit</Button><Button href="/curriculum" kind="ghost">Explore Our Curriculum</Button></div>
          </div>
          <div className="scene">
            <Photo className="big" title="Main photo">A child absorbed in an activity, face to camera or in profile</Photo>
            <Photo className="small" title="Photo">Teacher and child</Photo>
          </div>
        </div>
      </div>

      <div className="facts"><div className="wrap"><ul>{facts.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}</ul></div></div>

      <section>
        <div className="wrap">
          <h2>Eight ways to be smart</h2>
          <p className="lead">Some children learn best through words and stories. Others need movement, music, art or nature. Our classrooms are inspired by Dr. Howard Gardner&apos;s Multiple Intelligences framework, so there is a way in for every child.</p>
          <SmartTabs />
        </div>
      </section>

      <section className="warm">
        <div className="wrap">
          <h2>A place for every age</h2>
          <p className="lead">One school from first steps into group life to confident early primary learning.</p>
          <div className="ages">
            {programs.map((p) => (
              <Link key={p.slug} href={`/programs/${p.slug}`}><span className="age">{ages(p)}<i>years</i></span><h3>{p.name}</h3><p>{p.short}</p></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="care">
        <div className="wrap">
          <div>
            <h2>Daycare that feels like the rest of their day</h2>
            <p className="lead">Open till 8 PM, Monday to Friday. A safe, warm continuation of school, in the same caring environment.</p>
            <Ticks items={["Supervised routines", "Quiet, cosy spaces to rest", "Creative activities"]} />
            <Button href={site.daycareEnquiry}>Ask about daycare</Button>
          </div>
          <Photo>Daycare rest or activity space</Photo>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>A morning at ExtraMile</h2>
          <ol className="day">{morning.map((m) => <li key={m.time}><time>{m.time}</time><div><b>{m.title}</b>{m.text}</div></li>)}</ol>
        </div>
      </section>

      <section className="warm">
        <div className="wrap">
          <h2>See where they&apos;ll spend their day</h2>
          <div className="shots"><Photo>Classroom with children at work</Photo><Photo>Outdoor play</Photo><Photo>School entrance</Photo></div>
          <p className="more"><Button href="/campus" kind="ghost">See the campus</Button></p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What parents say</h2>
          <div className="voices">
            {voices.map((v) => <figure key={v.name}><blockquote>{v.text}</blockquote><figcaption>{v.name}<span>ExtraMile parent</span></figcaption></figure>)}
          </div>
          {/* Rating checked by hand on 16 December 2026. Replaced by live Google data in a later phase. */}
          <div className="google" data-draft="google-reviews">
            <div className="score">
              <p className="num">4.9</p>
              <div><p className="stars" role="img" aria-label="4.9 out of 5 stars">★★★★★</p><p>72 reviews on <b>Google</b></p></div>
              <Button href={site.map} kind="ghost">Read them on Google</Button>
            </div>
            <ul className="slots">{[1, 2, 3].map((n) => <li key={n}><b>Google review {n}</b>Reviewer&apos;s name, stars, date and review, live from Google</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="visit">
        <div className="wrap two">
          <div>
            <h2>Come and see for yourself</h2>
            <address>{site.address[0]}<br />{site.address[1]}<br />Open from 8 AM</address>
            <div className="acts"><Button href={site.book} kind="light">Book a School Visit</Button><Button href={site.tel} kind="ghost">Call {site.phone}</Button><Button href={site.map} kind="ghost">Get directions</Button></div>
          </div>
          <ol className="steps">
            <li><h3>Visit the school</h3>See the space and meet the team.</li>
            <li><h3>Meet your child&apos;s educator</h3>A relaxed conversation about your child&apos;s needs and personality.</li>
            <li><h3>Secure your child&apos;s seat</h3>Our team guides you through the process.</li>
          </ol>
        </div>
      </section>
    </>
  );
}
