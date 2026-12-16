"use client";

import { useRef, useState, type ReactNode } from "react";

export type Review = { id: number; name: string; relation: string; text: string; stars?: number | null; picture: ReactNode };

/** One parent's words at a time, beside a picture. Moves only when the visitor swipes or presses a button. */
export function Reviews({ reviews }: { reviews: Review[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const show = (index: number) => {
    const next = (index + reviews.length) % reviews.length;
    track.current?.scrollTo({ left: next * track.current.clientWidth });
  };
  return (
    <div className="reviews">
      <ul ref={track} tabIndex={0} aria-label="Reviews from parents" onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {reviews.map((r) => (
          <li key={r.id}>
            {r.picture}
            <figure>
              <blockquote>{r.text}</blockquote>
              {!!r.stars && <p className="stars" role="img" aria-label={`${r.stars} out of 5 stars`}>{"★".repeat(r.stars)}</p>}
              <figcaption>{r.name}<span>{r.relation}</span></figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {reviews.length > 1 && (
        <div className="turn">
          <button type="button" aria-label="Previous review" onClick={() => show(current - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
          <p aria-live="polite">{current + 1} of {reviews.length}</p>
          <button type="button" aria-label="Next review" onClick={() => show(current + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
      )}
    </div>
  );
}
