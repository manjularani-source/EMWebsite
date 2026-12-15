/** Business details confirmed by the school on 16 December 2026. */
const whatsapp = (message: string) => `https://wa.me/919032918223?text=${encodeURIComponent(message)}`;

export const site = {
  name: "ExtraMile Preschool",
  url: "https://extramilepreschool.in",
  phone: "90329 18223",
  tel: "tel:+919032918223",
  email: "extramile.contact@gmail.com",
  address: ["HIG 98/E/1, Huda Layout, opposite Aparna Sarovar,", "Nallagandla, Hyderabad 500019"],
  map: "https://www.google.com/maps?cid=15465454987569501080",
  book: "/admissions#enquire",
  daycareEnquiry: "/admissions?program=DAYCARE#enquire",
} as const;

/** Generic text only: never put anything typed into the form in these links. */
export const whatsappChoices = [
  { label: "General enquiry", href: whatsapp("Hello ExtraMile Preschool, I'd like to know more about the school.") },
  { label: "Book a school visit", href: whatsapp("Hello ExtraMile Preschool, I'd like to book a school visit.") },
  { label: "Daycare", href: whatsapp("Hello ExtraMile Preschool, I'd like to know more about daycare.") },
];

export const menu = [
  { label: "About", href: "/about" },
  { label: "Curriculum", href: "/curriculum" },
  { label: "Programs", href: "/programs" },
  { label: "Daycare", href: "/daycare" },
  { label: "Campus", href: "/campus" },
  { label: "Admissions", href: "/admissions" },
  { label: "Contact", href: "/contact" },
];
