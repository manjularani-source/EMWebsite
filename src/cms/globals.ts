import type { Field, GlobalConfig } from "payload";
import { publishableGlobal } from "./access";
import { isProfile } from "@/lib/instagram";
import { group, hero, invite, line, lines, list, openQuestion, para, photo, photos, points, section, seo } from "./fields";

const mobile = (v: unknown) => (typeof v === "string" && /^[6-9]\d{9}$/.test(v.replace(/\s/g, ""))) || "Enter the 10-digit mobile number";

const Contact: GlobalConfig = {
  slug: "contact",
  label: "Contact details",
  admin: { group: "Settings", preview: () => "/preview?path=/contact", description: "Used in the header, footer, buttons and contact page. Page text that mentions the same facts, such as daycare hours, is edited on each page." },
  fields: [
    { name: "phone", label: "Phone", type: "text", required: true, validate: mobile },
    { name: "whatsapp", label: "WhatsApp number", type: "text", required: true, validate: mobile },
    { name: "email", label: "Email", type: "email", required: true },
    line("street", "Address, first line"),
    line("area", "Area, city and PIN code"),
    { name: "map", label: "Google Maps link", type: "text", required: true,
      validate: (v: unknown) => (typeof v === "string" && /^https:\/\/(www\.google\.com\/maps|maps\.app\.goo\.gl\/|maps\.google\.com\/)/.test(v)) || "Paste the link from Google Maps, starting with https://" },
    { name: "instagram", label: "Instagram page", type: "text",
      validate: (v: unknown) => !v || (typeof v === "string" && isProfile(v)) || "Paste the address of the school's page, such as https://www.instagram.com/name",
      admin: { description: "Shown at the bottom of every page and beside the Instagram videos. Leave empty to hide it." } },
    line("opens", "Opening time", { max: 20, help: "For example: 8 AM" }),
    line("daycareCloses", "Daycare closing time", { max: 20, help: "For example: 8 PM" }),
    line("daycareDays", "School and daycare days", { max: 60, help: "For example: Monday to Friday. Mention Saturday daycare on the Daycare page." }),
  ],
};

/** The eight intelligences are fixed; their wording can be edited. */
const smarts: Field = list("items", "The eight intelligences", [
  { name: "icon", type: "select", required: true, options: ["word", "number", "music", "body", "art", "nature", "people", "self"] },
  line("name", "Name", { max: 40 }), line("formal", "Formal name", { max: 40 }), line("activity", "What children do"), line("seen", "Where parents will see it"),
], { minRows: 8, maxRows: 8 });

const page = (slug: string, label: string, address: string, fields: Field[]): GlobalConfig =>
  ({ slug, label, admin: { group: "Pages", preview: () => `/preview?path=${address}` }, fields });

const pages = [
  page("home", "Homepage", "/", [
    hero("A child absorbed in an activity, face to camera or in profile", [photo("secondPhoto", "Teacher and child", "Small photo")]),
    points("facts", "ExtraMile at a glance", { minRows: 4, maxRows: 7, admin: { description: "Short facts you can prove. The Google rating is added after them." } }),
    section("smart", "Eight intelligences"),
    section("classes", "Classes"),
    section("daycare", "Daycare", [lines("points", "Points"), photo("photo", "Daycare rest or activity space")]),
    section("morning", "A typical morning", [list("items", "Timetable", [line("time", "Time", { max: 20 }), line("title", "Activity"), line("text", "Detail")])], false),
    section("spaces", "Campus photos", [photos("photos", "Classroom, outdoor play and entrance")], false),
    section("parents", "What parents say", [], false),
    section("visit", "Visit the school", [points("steps", "Steps")], false),
    seo,
  ]),
  page("about", "About", "/about", [
    hero("Teachers and children together"),
    section("story", "Our story"),
    section("vision", "Vision"),
    section("mission", "Mission"),
    section("founder", "Founder", [line("name", "Name"), line("role", "Role"), photo("photo", "Portrait of the founder"), openQuestion]),
    section("values", "Values", [points("items", "Values")], false),
    section("commitment", "Commitment to parents"),
    invite, seo,
  ]),
  page("curriculum", "Curriculum", "/curriculum", [
    hero("Children working on different activities in one classroom"),
    section("smart", "Eight intelligences", [smarts]),
    section("feelings", "Social and emotional learning", [lines("points", "Points")]),
    section("growth", "Areas of growth", [points("items", "Areas")], false),
    section("teaching", "How we teach", [points("items", "Methods")], false),
    invite, seo,
  ]),
  page("programs-page", "Programs overview", "/programs", [
    hero("Children from different classes together"),
    section("classes", "Classes", [], false),
    section("daycare", "Daycare"),
    section("enrichment", "Enrichment", [points("items", "Activities"), openQuestion]),
    invite, seo,
  ]),
  page("daycare", "Daycare", "/daycare", [
    hero("Children settled and happy in the daycare space"),
    section("day", "What their time looks like", [points("items", "Points")], false),
    section("safety", "Safety", [lines("points", "Points"), openQuestion], false),
    section("details", "Good to know", [list("items", "Questions and answers", [
      line("title", "Topic", { max: 60 }), line("question", "Question"),
      para("answer", "Answer", { required: false, max: 400, help: "Until this is filled in, the page shows a marker and cannot go live." }),
    ])], false),
    invite, seo,
  ]),
  page("campus", "Campus", "/campus", [
    hero("School entrance or a bright classroom"),
    section("look", "Look around", [photos("photos", "Classroom, outdoor play and reading corner")], false),
    section("spaces", "Spaces", [points("items", "Spaces"), openQuestion], false),
    section("safety", "Safety", [lines("points", "Points"), openQuestion]),
    invite, seo,
  ]),
  page("admissions", "Admissions", "/admissions", [
    hero("A parent and child being welcomed at the entrance"),
    section("enquire", "Enquiry form"),
    section("journey", "Admission steps", [points("steps", "Steps")], false),
    section("documents", "Documents", [lines("items", "Documents")]),
    section("questions", "Questions", [list("items", "Questions and answers", [line("question", "Question"), para("answer", "Answer")])], false),
    seo,
  ]),
  page("contact-page", "Contact", "/contact", [
    hero("School front, as seen from the road"),
    group("find", "Find us", [line("heading", "Heading")]),
    invite, seo,
  ]),
];

export const globals = [...pages, Contact].map(publishableGlobal);
