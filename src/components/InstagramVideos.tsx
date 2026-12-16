"use client";

import { useState } from "react";

export type Video = { id: number; title: string; player: string; cover: { url: string; alt: string } | null };

/** Nothing is loaded from Instagram, and it learns nothing about the visitor, until they press play. */
export function InstagramVideos({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<number[]>([]);
  return (
    <ul className="reels">
      {videos.map((v) => (
        <li key={v.id}>
          {playing.includes(v.id)
            ? <iframe src={v.player} title={`${v.title}, on Instagram`} allow="encrypted-media; fullscreen; picture-in-picture" referrerPolicy="no-referrer" />
            : (
              <button type="button" onClick={() => setPlaying([...playing, v.id])} aria-label={`Play on Instagram: ${v.title}`}>
                {v.cover && <img src={v.cover.url} alt="" loading="lazy" />}
                <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" /><path d="M19 15l15 9-15 9z" /></svg>
              </button>
            )}
          <p>{v.title}</p>
        </li>
      ))}
    </ul>
  );
}
