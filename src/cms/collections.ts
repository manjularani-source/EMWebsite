import path from "node:path";
import type { CollectionConfig, Field } from "payload";
import { CRM_CLASSES } from "@/content/crm-classes";
import { publishable } from "./access";
import { playerAddress } from "@/lib/instagram";
import { videoPlayer } from "@/lib/video";
import { album, line, lines, list, para, photo, seo } from "./fields";

const slug: Field = {
  name: "slug", label: "Web address", type: "text", required: true, unique: true, maxLength: 60,
  validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) || "Use small letters, numbers and hyphens, such as grade-1",
  admin: { description: "The last part of the page's address. Changing it breaks old links." },
};
const order: Field = { name: "order", type: "number", required: true, defaultValue: 10, admin: { description: "Lower numbers come first.", position: "sidebar" } };
/** 8 Mar 2027, not 03/08/2027, which reads as 3 August here. */
const DAY = { date: { displayFormat: "d MMM yyyy" } };
const preview = (address: string) => `/preview?path=${encodeURIComponent(address)}`;
const VIDEO_PERMISSION = "No child can be recognised, or their parents agreed in writing to this video being on the website";

const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Photo", plural: "Photos" },
  admin: { useAsTitle: "alt", defaultColumns: ["filename", "alt", "identifiableChild", "parentPermission", "_status"], group: "Content" },
  upload: {
    staticDir: path.resolve(/*turbopackIgnore: true*/ process.env.MEDIA_DIR || "media"),
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    // Re-encoding every upload removes the phone's hidden details, including where a photo was taken.
    formatOptions: { format: "webp", options: { quality: 82 } },
    resizeOptions: { width: 2000, height: 2000, fit: "inside", withoutEnlargement: true },
    imageSizes: [480, 960].map((width) => ({ name: `w${width}`, width, withoutEnlargement: true, formatOptions: { format: "webp", options: { quality: 78 } } })),
    adminThumbnail: "w480",
    focalPoint: false,
    crop: false,
    pasteURL: false,
    // Checked again on every view, so a photo disappears as soon as it is unpublished.
    modifyResponseHeaders: ({ headers }) => { headers.set("Cache-Control", "private, no-cache"); return headers; },
  },
  fields: [
    line("alt", "Describe the photo", { max: 200, help: "Read aloud to parents who cannot see it. For example: Children painting at a low table. Never include a child's name." }),
    {
      name: "identifiableChild", label: "Can a child be recognised in this photo?", type: "radio", required: true,
      options: [{ label: "Yes", value: "yes" }, { label: "No", value: "no" }],
    },
    {
      name: "parentPermission", label: "The parents' written permission is on file", type: "checkbox", defaultValue: false,
      admin: { condition: (data) => data?.identifiableChild === "yes", description: "Needed for every child who can be recognised. Without it the photo cannot be published." },
    },
  ],
};

const Classes: CollectionConfig = {
  slug: "classes",
  labels: { singular: "Class", plural: "Classes" },
  defaultSort: "order",
  admin: { useAsTitle: "name", defaultColumns: ["name", "minAge", "maxAge", "_status"], group: "Content", preview: (doc) => preview(`/programs/${doc?.slug ?? ""}`) },
  fields: [
    line("name", "Name", { max: 60 }),
    slug,
    { type: "row", fields: [
      { name: "minAge", label: "From age", type: "number", required: true, min: 1, max: 15 },
      { name: "maxAge", label: "To age", type: "number", required: true, min: 1, max: 15,
        validate: (v: unknown, { siblingData }: { siblingData: { minAge?: number } }) => (typeof v === "number" && v > (siblingData.minAge ?? 0)) || "This must be higher than the starting age" },
    ] },
    { name: "crmCode", label: "Class in the CRM", type: "select", required: true, unique: true, options: [...CRM_CLASSES],
      admin: { description: "Enquiries about this class are filed under this CRM programme." } },
    para("short", "Short description", { max: 200, help: "Used on the homepage." }),
    para("text", "Full description", { max: 400 }),
    photo("photo", "Children from this class at work"),
    lines("focus", "What we focus on", { minRows: 1 }),
    lines("objectives", "Learning objectives", { admin: { description: "What children should know or be able to do by the end of the year" } }),
    lines("activities", "Activities", { admin: { description: "Five or six examples from this class" } }),
    lines("milestones", "Milestones", { admin: { description: "What parents can expect to notice" } }),
    list("day", "A typical day", [line("time", "Time", { max: 20 }), line("title", "Activity"), line("text", "Detail", { required: false })]),
    order,
  ],
};

const Testimonials: CollectionConfig = {
  slug: "testimonials",
  labels: { singular: "Testimonial", plural: "Testimonials" },
  defaultSort: "order",
  admin: { useAsTitle: "name", defaultColumns: ["name", "permissionOnFile", "_status"], group: "Content", preview: () => preview("/"), description: "Real words from real parents only, in their own wording." },
  fields: [
    line("name", "Parent's name", { max: 80 }),
    line("relation", "Shown under the name", { max: 80 }),
    para("text", "What they said", { max: 1200 }),
    { name: "stars", label: "Stars they gave on Google", type: "number", min: 1, max: 5, validate: (v: unknown) => v == null || (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5) || "A whole number from 1 to 5",
      admin: { description: "Only the rating this parent really gave. Leave empty if they did not rate the school." } },
    photo("photo", "A classroom or activity photo beside their words. A drawing is used if this is empty"),
    { name: "permissionOnFile", label: "This parent agreed to it appearing online", type: "checkbox", defaultValue: false },
    order,
  ],
};

const Announcements: CollectionConfig = {
  slug: "announcements",
  labels: { singular: "Announcement", plural: "Announcements" },
  admin: { useAsTitle: "text", defaultColumns: ["text", "from", "until", "_status"], group: "Content", preview: () => preview("/"),
    description: "The line at the very top of every page. If several are current, the newest one shows. Dates take effect within an hour." },
  fields: [
    line("text", "Text", { max: 120 }),
    line("linkText", "Link text", { required: false, max: 40 }),
    { name: "linkTo", label: "Link goes to", type: "select", admin: { description: "Leave empty for no link." }, options: [
      { label: "Book a visit form", value: "/admissions#enquire" }, { label: "Admissions", value: "/admissions" }, { label: "Programs", value: "/programs" },
      { label: "Daycare", value: "/daycare" }, { label: "Campus", value: "/campus" }, { label: "Contact", value: "/contact" },
    ] },
    { type: "row", fields: [
      { name: "from", label: "Show from", type: "date", admin: DAY },
      { name: "until", label: "Show until", type: "date", admin: DAY },
    ] },
  ],
};

const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: { singular: "Album", plural: "Gallery" },
  admin: { useAsTitle: "title", group: "Content", description: "Not shown on the website. Add photos of celebrations under Events instead." },
  fields: [line("title", "Title"), { name: "date", type: "date", admin: DAY }, list("photos", "Photos", [{ ...photo("photo", "A photo for this album"), required: true } as Field], { minRows: 1 })],
};

const Events: CollectionConfig = {
  slug: "events",
  labels: { singular: "Event", plural: "Events" },
  defaultSort: "-date",
  admin: { useAsTitle: "title", defaultColumns: ["title", "date", "_status"], group: "Content", preview: () => preview("/events"),
    description: "Celebrations and special days. The Events page, its menu link and the homepage section appear once one is published." },
  fields: [
    line("title", "Title", { max: 100, help: "For example: Annual Day" }),
    { type: "row", fields: [{ name: "date", type: "date", admin: DAY, required: true }, line("time", "Time", { required: false, max: 60, help: "For a coming event, such as 10 AM to 12 noon" })] },
    para("text", "Description", { help: "Two or three lines are enough. Never include a child's name." }),
    photo("photo", "Shown first, and on the homepage", "Main photo"),
    album("photos", "More photos", "Up to 24"),
    list("videos", "Videos", [
      line("title", "Title", { max: 80, help: "For example: Our dance performance. Never include a child's name." }),
      { name: "link", label: "Instagram or YouTube link", type: "text", required: true,
        validate: (v: unknown) => (typeof v === "string" && videoPlayer(v) !== null) || "Choose Share, then Copy link, on an Instagram reel or YouTube video, and paste it here",
        admin: { description: "The video must be public on Instagram, or public or unlisted on YouTube." } },
      photo("cover", "A picture shown before the video plays", "Cover photo"),
      { name: "permissionOnFile", label: VIDEO_PERMISSION, type: "checkbox", defaultValue: false },
    ], { maxRows: 6 }),
  ],
};

const Articles: CollectionConfig = {
  slug: "articles",
  labels: { singular: "Article", plural: "Articles" },
  defaultSort: "-date",
  admin: { useAsTitle: "title", defaultColumns: ["title", "date", "_status"], group: "Content", preview: (doc) => preview(`/blog/${doc?.slug ?? ""}`), description: "The blog. The newest date comes first." },
  fields: [line("title", "Title"), slug, { name: "date", type: "date", defaultValue: () => new Date().toISOString(), admin: { ...DAY, position: "sidebar", description: "Shown on the article." } },
    para("summary", "Summary", { max: 300 }), photo("photo", "Main photo"),
    list("sections", "Sections", [line("heading", "Heading", { required: false }), para("text", "Text", { max: 6000, help: "Leave an empty line between paragraphs. Start each line with a hyphen and a space to make a list." })], { minRows: 1 }), seo],
};

const Videos: CollectionConfig = {
  slug: "videos",
  labels: { singular: "Instagram video", plural: "Instagram videos" },
  defaultSort: "order",
  admin: { useAsTitle: "title", defaultColumns: ["title", "order", "_status"], group: "Content", preview: () => preview("/"),
    description: "Shown on the homepage, up to six. The section appears once one is published. A video plays from Instagram only after a visitor presses play." },
  fields: [
    line("title", "Title", { max: 80, help: "For example: Splash day. Never include a child's name." }),
    { name: "link", label: "Instagram link", type: "text", required: true,
      validate: (v: unknown) => (typeof v === "string" && playerAddress(v) !== null) || "In Instagram, open the reel or post, choose Share, then Copy link, and paste it here",
      admin: { description: "The post must be public on Instagram." } },
    photo("cover", "A picture shown before the video plays", "Cover photo"),
    { name: "permissionOnFile", label: VIDEO_PERMISSION, type: "checkbox", defaultValue: false },
    order,
  ],
};

const Team: CollectionConfig = {
  slug: "team",
  labels: { singular: "Team member", plural: "Our team" },
  defaultSort: "order",
  admin: { useAsTitle: "name", defaultColumns: ["name", "role", "order", "_status"], group: "Content", preview: () => preview("/about"),
    description: "Shown on the About page, after the founder. The section appears once one person is published." },
  fields: [
    line("name", "Name", { max: 80, help: "As they would like parents to see it." }),
    line("role", "Role", { max: 80, help: "For example: Nursery teacher" }),
    line("experience", "Qualifications or experience", { required: false, max: 120, help: "Only what you can confirm. For example: 6 years with young children" }),
    para("about", "About them", { required: false, max: 500, help: "Two or three friendly lines." }),
    photo("photo", "A clear photo of this person, head and shoulders"),
    { name: "permissionOnFile", label: "This person agreed to appear on the website", type: "checkbox", defaultValue: false },
    order,
  ],
};

const Awards: CollectionConfig = {
  slug: "awards",
  labels: { singular: "Award", plural: "Awards" },
  defaultSort: "-year",
  admin: { useAsTitle: "title", defaultColumns: ["title", "year", "_status"], group: "Content", preview: () => preview("/"),
    description: "Real awards only. Shown on the homepage, newest first. The section appears once one is published." },
  fields: [
    line("title", "Award", { max: 120 }),
    line("givenBy", "Given by", { max: 120 }),
    { name: "year", label: "Year", type: "number", required: true, min: 2000, max: 2100 },
    para("text", "Description", { required: false, max: 400 }),
    photo("photo", "The certificate, trophy or presentation"),
  ],
};

export const collections = [Media, Classes, Testimonials, Announcements, Gallery, Events, Articles, Videos, Team, Awards].map(publishable);
