import Link from "next/link";
import { SmartTabs } from "@/components/SmartTabs";
import { Button, Picture, SearchData, Ticks } from "@/components/ui";
import { ages } from "@/content/crm-classes";
import { site } from "@/content/site";
import { schoolData } from "@/lib/seo";
import { getClasses, getContact, getPage, getTestimonials, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("home");

const SPACES = ["Classroom with children at work", "Outdoor play", "School entrance"];

export default async function Home() {
  const [page, curriculum, contact, classes, voices] = await Promise.all([getPage("home"), getPage("curriculum"), getContact(), getClasses(), getTestimonials()]);
  const { hero } = page;
  return (
    <>
      <SearchData data={schoolData(contact)} />
      <div className="hero">
        <div className="wrap">
          <div>
            <h1>{hero.title}{hero.highlight && <> <span>{hero.highlight}</span></>}</h1>
            <p>{hero.text}</p>
            <div className="acts"><Button href={site.book}>Book a School Visit</Button><Button href="/curriculum" kind="ghost">Explore Our Curriculum</Button></div>
          </div>
          <div className="scene">
            <Picture className="big" image={hero.photo} needed="A child absorbed in an activity, face to camera or in profile" eager />
            <Picture className="small" image={hero.secondPhoto} needed="Teacher and child" eager />
          </div>
        </div>
      </div>

      <div className="facts"><div className="wrap"><ul>{page.facts?.map((f) => <li key={f.title}><b>{f.title}</b>{f.text}</li>)}</ul></div></div>

      <section>
        <div className="wrap">
          <h2>{page.smart.heading}</h2>
          <p className="lead">{page.smart.text}</p>
          <SmartTabs items={(curriculum.smart.items ?? []).map(({ icon, name, formal, activity }) => ({ icon, name, formal, activity }))} />
        </div>
      </section>

      <section className="warm">
        <div className="wrap">
          <h2>{page.classes.heading}</h2>
          <p className="lead">{page.classes.text}</p>
          <div className="ages">
            {classes.map((p) => (
              <Link key={p.slug} href={`/programs/${p.slug}`}><span className="age">{ages(p)}<i>years</i></span><h3>{p.name}</h3><p>{p.short}</p></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="care">
        <div className="wrap">
          <div>
            <h2>{page.daycare.heading}</h2>
            <p className="lead">{page.daycare.text}</p>
            <Ticks items={page.daycare.points} />
            <Button href={site.daycareEnquiry}>Ask about daycare</Button>
          </div>
          <Picture image={page.daycare.photo} needed="Daycare rest or activity space" />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>{page.morning.heading}</h2>
          <ol className="day">{page.morning.items?.map((m) => <li key={m.id}><time>{m.time}</time><div><b>{m.title}</b>{m.text}</div></li>)}</ol>
        </div>
      </section>

      <section className="warm">
        <div className="wrap">
          <h2>{page.spaces.heading}</h2>
          <div className="shots">{SPACES.map((needed, i) => <Picture key={needed} image={page.spaces.photos?.[i]?.photo} needed={needed} />)}</div>
          <p className="more"><Button href="/campus" kind="ghost">See the campus</Button></p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>{page.parents.heading}</h2>
          <div className="voices">
            {voices.map((v) => <figure key={v.id}><blockquote>{v.text}</blockquote><figcaption>{v.name}<span>{v.relation}</span></figcaption></figure>)}
          </div>
          {/* Rating checked by hand on 16 December 2026. Replaced by live Google data in a later phase. */}
          <div className="google" data-draft="google-reviews">
            <div className="score">
              <p className="num">4.9</p>
              <div><p className="stars" role="img" aria-label="4.9 out of 5 stars">★★★★★</p><p>72 reviews on <b>Google</b></p></div>
              <Button href={contact.map} kind="ghost">Read them on Google</Button>
            </div>
            <ul className="slots">{[1, 2, 3].map((n) => <li key={n}><b>Google review {n}</b>Reviewer&apos;s name, stars, date and review, live from Google</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="visit">
        <div className="wrap two">
          <div>
            <h2>{page.visit.heading}</h2>
            <address>{contact.street}<br />{contact.area}<br />Open from {contact.opens}</address>
            <div className="acts"><Button href={site.book} kind="light">Book a School Visit</Button><Button href={contact.tel} kind="ghost">Call {contact.phone}</Button><Button href={contact.map} kind="ghost">Get directions</Button></div>
          </div>
          <ol className="steps">{page.visit.steps?.map((s) => <li key={s.title}><h3>{s.title}</h3>{s.text}</li>)}</ol>
        </div>
      </section>
    </>
  );
}
