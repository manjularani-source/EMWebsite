import { playerAddress } from "./instagram";

export type Player = { address: string; from: "Instagram" | "YouTube"; wide: boolean };

const YOUTUBE = /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|(shorts)\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[&?/#]|$)/;

/** The player for a pasted Instagram or YouTube link, or null if it is neither. */
export function videoPlayer(link: string): Player | null {
  const instagram = playerAddress(link);
  if (instagram) return { address: instagram, from: "Instagram", wide: false };
  const [, short, code] = YOUTUBE.exec(link.trim()) ?? [];
  return code ? { address: `https://www.youtube-nocookie.com/embed/${code}?autoplay=1&rel=0`, from: "YouTube", wide: !short } : null;
}
