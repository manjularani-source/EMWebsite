/** Line drawings for the eight intelligences, on a 24 by 24 grid. */
export const SMART_ICONS = {
  word: "M4 6h16v11H10l-5 4v-4H4zM8 10h8M8 13h5",
  number: "M4 4h7v7H4zM16.5 4l4 7h-8zM7.5 14v7M4 17.500h7M14 16h7M14 20h7",
  music: "M9 18V6l11-2v12M9 18a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0M20 16a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0",
  body: "M14 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0M4 8l8 2 8-2M12 10v5M12 15l-5 6M12 15l5 6",
  art: "M4 20l2-6L17 3l4 4L10 18zM14 6l4 4",
  nature: "M12 21V10M12 12C12 7 8 5 4 5c0 5 3 7 8 7M12 15c0-4 3-6 8-6 0 4-3 6-8 6",
  people: "M11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M19 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M2 20c0-5 3-7 6-7s4 2 4 2 1-2 4-2 6 2 6 7",
  self: "M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z",
} as const;

/** Every drawing that can stand in for a photo. */
export const ART_ICONS = {
  ...SMART_ICONS,
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11M14.500 10a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0",
  moon: "M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10M17 4v4M15 6h4",
  book: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1M12 6v14",
} as const;
export type ArtIcon = keyof typeof ART_ICONS;

/** Drawings for articles without a photo. */
export const ARTICLE_ART: ArtIcon[][] = [["book", "word"], ["home", "self"], ["people", "nature"]];
