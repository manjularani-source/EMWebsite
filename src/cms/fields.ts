import type { ArrayField, Field, GroupField } from "payload";

type Options = { required?: boolean; help?: string; max?: number };

export const line = (name: string, label: string, { required = true, help, max = 200 }: Options = {}): Field =>
  ({ name, label, type: "text", required, maxLength: max, admin: { description: help } });

export const para = (name: string, label: string, { required = true, help, max = 2000 }: Options = {}): Field =>
  ({ name, label, type: "textarea", required, maxLength: max, admin: { description: help } });

export const photo = (name: string, help: string, label = "Photo"): Field =>
  ({ name, label, type: "upload", relationTo: "media", admin: { description: `${help}. Only published photos appear on the website.` } });

/** Several photos at once, so staff can choose them all in one go. */
export const album = (name: string, label: string, help: string): Field =>
  ({ name, label, type: "upload", relationTo: "media", hasMany: true, maxRows: 24, admin: { description: `${help}. Only published photos appear on the website.` } });

export const list = (name: string, label: string, fields: Field[], options: Partial<ArrayField> = {}): Field =>
  ({ name, label, type: "array", fields, ...options, admin: { initCollapsed: true, components: { RowLabel: "/cms/RowLabel#RowLabel" }, ...options.admin } } as ArrayField);

export const lines = (name: string, label: string, options: Partial<ArrayField> = {}) => list(name, label, [line("text", "Text")], options);
export const points = (name: string, label: string, options: Partial<ArrayField> = {}) => list(name, label, [line("title", "Title"), para("text", "Text")], options);
export const photos = (name: string, help: string): Field =>
  list(name, "Photos", [{ ...photo("photo", help), required: true } as Field], { maxRows: 3 });

export const group = (name: string, label: string, fields: Field[]): GroupField => ({ name, label, type: "group", fields });
export const section = (name: string, label: string, extra: Field[] = [], withText = true) =>
  group(name, label, [line("heading", "Heading"), ...(withText ? [para("text", "Text")] : []), ...extra]);

/** Shows a visible marker on the page, and blocks the release check, until it is cleared. */
export const openQuestion: Field = para("openQuestion", "Still to confirm", {
  required: false, max: 300, help: "Clear this once the facts above are confirmed. Until then the page shows a marker and cannot go live.",
});

export const hero = (photoHelp: string, extra: Field[] = []) =>
  group("hero", "Top of the page", [
    line("title", "Title", { max: 80 }),
    line("highlight", "Title, coloured part", { required: false, max: 80 }),
    para("text", "Introduction", { max: 400 }),
    photo("photo", photoHelp),
    ...extra,
  ]);

export const invite = section("invite", "Invitation at the end");

export const seo = group("seo", "Search results", [
  line("title", "Page title", { max: 70, help: "Shown in the browser tab and in Google. Up to 70 characters." }),
  para("description", "Description", { max: 170, help: "The short text under the title in Google. Up to 170 characters." }),
]);
