"use client";

import { useState } from "react";
import type { Player } from "@/lib/video";

export type Video = { id: string | number; title: string; player: Player; cover: { url: string; alt: string } | null };

/** Nothing is loaded from Instagram or YouTube, and they learn nothing about the visitor, until they press play. */
export function Videos({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<Video["id"][]>([]);
  return (
    <ul className="reels">
      {videos.map((v) => (
        <li key={v.id} className={v.player.wide ? "wide" : undefined}>
          {playing.includes(v.id)
            // YouTube refuses to play unless it is told which website is asking. Instagram does not need to know.
            ? <iframe src={v.player.address} title={`${v.title}, on ${v.player.from}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy={v.player.from === "YouTube" ? "strict-origin-when-cross-origin" : "no-referrer"} />
            : (
              <button type="button" onClick={() => setPlaying([...playing, v.id])} aria-label={`Play on ${v.player.from}: ${v.title}`}>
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
