import path from "node:path";
import { fileURLToPath } from "node:url";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { buildConfig } from "payload";
import sharp from "sharp";
import { collections } from "./cms/collections";
import { globals } from "./cms/globals";
import { Users } from "./cms/users";

const here = path.dirname(fileURLToPath(import.meta.url));
const secret = process.env.PAYLOAD_SECRET ?? "";
if (secret.length < 32) throw new Error("PAYLOAD_SECRET is missing or shorter than 32 characters. See .env.example.");
const siteUrl = process.env.SITE_URL || undefined;

export default buildConfig({
  secret,
  serverURL: siteUrl,
  csrf: siteUrl ? [siteUrl] : [],
  // Away from /api, which holds the website's own enquiry route.
  routes: { api: "/cms-api", admin: "/admin" },
  graphQL: { disable: true },
  telemetry: false,
  admin: {
    user: "users",
    // The default fetches pictures from Gravatar, which would share staff email fingerprints.
    avatar: "default",
    theme: "light",
    dateFormat: "d MMM yyyy, h:mm a",
    meta: { titleSuffix: " | ExtraMile website", robots: "noindex, nofollow" },
    importMap: { baseDir: here },
    components: { graphics: { Logo: "/cms/Logo#Logo" } },
  },
  collections: [...collections, Users],
  globals,
  // Tables change only through reviewed migrations, never by themselves.
  db: sqliteAdapter({ client: { url: process.env.DATABASE_URL || "file:./website.db" }, push: false, wal: true, migrationDir: path.resolve(here, "migrations") }),
  sharp,
  upload: { limits: { fileSize: 15 * 1024 * 1024, files: 1 }, abortOnLimit: true },
  typescript: { outputFile: path.resolve(here, "payload-types.ts") },
});
