const POST = /^https:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]{1,30}\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]{5,40})(?:[/?#]|$)/;

/** The player address for a pasted Instagram link, or null if the link is not a post or reel. */
export function playerAddress(link: string) {
  const [, kind, code] = POST.exec(link.trim()) ?? [];
  return code ? `https://www.instagram.com/${kind === "p" ? "p" : "reel"}/${code}/embed/` : null;
}

export const isProfile = (link: string) => /^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.]{1,30}\/?$/.test(link);
