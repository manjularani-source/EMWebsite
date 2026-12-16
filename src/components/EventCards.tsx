import Link from "next/link";
import { schoolDate } from "@/lib/dates";
import type { Event } from "@/payload-types";
import type { ArtIcon } from "./smart-icons";
import { Picture, photosOf } from "./ui";

const ART: ArtIcon[][] = [["music", "people"], ["art", "nature"], ["people", "self"]];

/** Short cards that lead to the full entry on the events page. */
export function EventCards({ events }: { events: Event[] }) {
  return (
    <ul className="posts">
      {events.map((e, i) => (
        <li key={e.id}>
          <Picture image={photosOf([e.photo, ...(e.photos ?? [])])[0]} art={ART[i % ART.length]} />
          <div>
            <h3><Link href={`/events#event-${e.id}`}>{e.title}</Link></h3>
            <time dateTime={e.date.slice(0, 10)}>{schoolDate(e.date)}</time>
          </div>
        </li>
      ))}
    </ul>
  );
}
