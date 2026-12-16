import { notFound } from "next/navigation";
import { Invite, Picture, photosOf } from "@/components/ui";
import { Videos } from "@/components/Videos";
import { isComing, schoolDate } from "@/lib/dates";
import { paragraphs } from "@/lib/paragraphs";
import { pageDetails } from "@/lib/seo";
import { getEvents, videosIn } from "@/server/content";

const title = "Events and celebrations";
const description = "Festivals, celebrations and special days at ExtraMile Preschool in Nallagandla, with photos and videos.";
export const metadata = { ...pageDetails("/events", title, description), title };

export default async function Events() {
  const events = await getEvents();
  // The menu and the list for search engines leave this page out too, until there is something to show.
  if (!events.length) notFound();
  const parts = [
    { heading: "Coming up", items: events.filter((e) => isComing(e.date)).reverse() },
    { heading: "Celebrations so far", items: events.filter((e) => !isComing(e.date)) },
  ].filter((p) => p.items.length);
  return (
    <>
      <section className="warm">
        <div className="wrap">
          <h1 className="page-title">{title}</h1>
          <p className="lead">Special days at ExtraMile.</p>
        </div>
      </section>
      {parts.map(({ heading, items }) => (
        <section key={heading}>
          <div className="wrap">
            <h2>{heading}</h2>
            {items.map((e) => {
              const photos = photosOf([e.photo, ...(e.photos ?? [])]);
              const videos = videosIn(e.videos);
              return (
                <article key={e.id} id={`event-${e.id}`} className="event">
                  <h3>{e.title}</h3>
                  <p className="when"><time dateTime={e.date.slice(0, 10)}>{schoolDate(e.date)}</time>{e.time && `, ${e.time}`}</p>
                  {paragraphs(e.text).map((b, i) => (b.list
                    ? <ul key={i} className="bullets">{b.items.map((t) => <li key={t}>{t}</li>)}</ul>
                    : <p key={i} className="lead">{b.text}</p>))}
                  {!!photos.length && <div className={`album n${Math.min(photos.length, 3)}`}>{photos.map((p) => <Picture key={p.id} image={p} />)}</div>}
                  {!!videos.length && <Videos videos={videos} />}
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <Invite />
    </>
  );
}
