import Link from "next/link";
import { EventCards } from "@/components/EventCards";
import { Reviews } from "@/components/Reviews";
import { SmartTabs } from "@/components/SmartTabs";
import { Videos } from "@/components/Videos";
import { Button, Picture, SearchData, Shots, Ticks, photosIn } from "@/components/ui";
import { ART_ICONS, type ArtIcon } from "@/components/smart-icons";
import { ages } from "@/content/crm-classes";
import { googleRating, site } from "@/content/site";
import { schoolData } from "@/lib/seo";
import { getAwards, getClasses, getContact, getEvents, getPage, getTestimonials, getVideos, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("home");

const SPACES: [ArtIcon, string][] = [["art", "Learning corners"], ["nature", "Outdoor play"], ["book", "Library"]];

const REVIEW_ART: ArtIcon[][] = [["self", "people"], ["home", "art"], ["people", "music"]];

export default async function Home() {
  const [page, curriculum, contact, classes, voices, videos, events, awards] = await Promise.all([getPage("home"), getPage("curriculum"), getContact(), getClasses(), getTestimonials(), getVideos(), getEvents(), getAwards()]);
  const { hero } = page;
  const photos = photosIn(page.spaces.photos);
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
            <Picture className="big" image={hero.photo} art={["art", "music", "nature"]} eager />
            <Picture className="small" image={hero.secondPhoto} art={["people"]} eager />
          </div>
        </div>
      </div>

      <section className="facts">
        <div className="wrap">
          <h2>ExtraMile at a glance</h2>
          <ul>
            {page.facts?.map((f) => <li key={f.title}><b>{f.title}</b>{f.text}</li>)}
            <li><b>{googleRating.score} on Google</b>From {googleRating.reviews} reviews, {googleRating.checked}</li>
          </ul>
        </div>
      </section>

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
          <Picture image={page.daycare.photo} art={["moon", "book", "self"]} />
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
          {photos.length ? <Shots photos={photos} /> : <ul className="spaces">{SPACES.map(([icon, name]) => <li key={name} data-later="photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ART_ICONS[icon]} /></svg>{name}</li>)}</ul>}
          <p className="more"><Button href="/campus" kind="ghost">See the campus</Button></p>
        </div>
      </section>

      {!!events.length && (
        <section>
          <div className="wrap">
            <h2>Events and celebrations</h2>
            <EventCards events={events.slice(0, 3)} />
            <p className="more"><Button href="/events" kind="ghost">See all events</Button></p>
          </div>
        </section>
      )}

      {!!videos.length && (
        <section>
          <div className="wrap">
            <h2>See us on Instagram</h2>
            <Videos videos={videos} />
            {contact.instagram && <p className="more"><Button href={contact.instagram} kind="ghost">Follow us on Instagram</Button></p>}
          </div>
        </section>
      )}

      <section>
        <div className="wrap">
          <h2>{page.parents.heading}</h2>
          {!!voices.length && <Reviews reviews={voices.map((v, i) => ({ id: v.id, name: v.name, relation: v.relation, text: v.text, stars: v.stars, picture: <Picture image={v.photo} art={REVIEW_ART[i % REVIEW_ART.length]} /> }))} />}
          <div className="google" data-later="google-reviews">
            <div className="score">
              <p className="num">{googleRating.score}</p>
              <div><p className="stars" role="img" aria-label={`${googleRating.score} out of 5 stars`}>★★★★★</p><p>{googleRating.reviews} reviews on <b>Google</b>, {googleRating.checked}</p></div>
              <Button href={contact.map} kind="ghost">Read them on Google</Button>
            </div>
          </div>
        </div>
      </section>

      {!!awards.length && (
        <section className="warm">
          <div className="wrap">
            <h2>Awards and recognition</h2>
            <ul className="awards">
              {awards.map((a) => (
                <li key={a.id}>
                  <Picture image={a.photo} />
                  <div><h3>{a.title}</h3><p>{a.givenBy}, {a.year}</p>{a.text && <p>{a.text}</p>}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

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
