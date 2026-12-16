/** Fixed addresses inside the website. Phone, address and hours are edited in /admin under Contact details. */
export const site = {
  name: "ExtraMile Preschool",
  url: "https://extramilepreschool.in",
  book: "/admissions#enquire",
  daycareEnquiry: "/admissions?program=DAYCARE#enquire",
} as const;

export const menu = [
  { label: "About", href: "/about" },
  { label: "Curriculum", href: "/curriculum" },
  { label: "Programs", href: "/programs" },
  { label: "Daycare", href: "/daycare" },
  { label: "Campus", href: "/campus" },
  { label: "Admissions", href: "/admissions" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
