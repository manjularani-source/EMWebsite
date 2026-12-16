// Lists everything unfinished in the built site. Fails while anything must be settled before launch (data-draft).
// Photos and other extras that can follow later (data-later) are only counted.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = ".next/server/app";
const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html") && !/(^|[\\/])_/.test(f));
if (!pages.length) throw new Error("No built pages found. Run `npm run build` first.");

let total = 0;
const later = {};
for (const file of pages.sort()) {
  const html = readFileSync(join(root, file), "utf8");
  const found = {};
  for (const [, kind] of html.matchAll(/<[^>]+ data-draft="([^"]+)"/g)) found[kind] = (found[kind] ?? 0) + 1;
  for (const [, kind] of html.matchAll(/<[^>]+ data-later="([^"]+)"/g)) later[kind] = (later[kind] ?? 0) + 1;
  const count = Object.values(found).reduce((a, b) => a + b, 0);
  total += count;
  if (count) console.log(`${relative(root, join(root, file))}: ${Object.entries(found).map(([k, n]) => `${n} ${k}`).join(", ")}`);
}
if (readFileSync(join(root, "index.html"), "utf8").includes("noindex")) {
  console.log("All pages: still hidden from search engines");
  total++;
}
if (Object.keys(later).length) console.log(`Can follow after launch: ${Object.entries(later).map(([k, n]) => `${n} ${k}`).join(", ")}`);
console.log(total ? `\nNOT READY: ${total} unfinished items on ${pages.length} pages.` : "\nNo unfinished items found.");
process.exit(total ? 1 : 0);
