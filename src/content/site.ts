/** Fixed addresses inside the website. Phone, address and hours are edited in /admin under Contact details. */
export const site = {
  name: "ExtraMile Preschool",
  url: "https://extramilepreschool.in",
  book: "/admissions#enquire",
  daycareEnquiry: "/admissions?program=DAYCARE#enquire",
} as const;

/** Checked by hand, so the date is always shown with it. Live Google data can replace it later. */
export const googleRating = { score: "4.9", reviews: 72, checked: "December 2026" } as const;

/** Events is left out of the menu until one is published. */
export const menu = [
  { label: "About", href: "/about" },
  { label: "Curriculum", href: "/curriculum" },
  { label: "Programs", href: "/programs" },
  { label: "Daycare", href: "/daycare" },
  { label: "Campus", href: "/campus" },
  { label: "Admissions", href: "/admissions" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
