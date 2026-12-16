import { defineConfig } from "@playwright/test";

// Made-up values for the stand-in CRM, used only during tests.
const crm = { CRM_ENQUIRY_URL: "http://127.0.0.1:3102/api/integrations/website/enquiries", CRM_ENQUIRY_KEY: "stand-in-key-for-tests" };

// A throwaway content system, so tests never touch real content or accounts.
const content = {
  DATABASE_URL: "file:./.test-data/website.db", MEDIA_DIR: ".test-data/media", SITE_URL: "",
  STATISTICS_ID: "G-TEST12345", SEARCH_ENGINES: "",
  ALERT_EMAIL_TO: "", SMTP_PASS: "", // tests never send real email
  PAYLOAD_SECRET: "made-up-secret-used-only-by-automated-tests", ALLOW_FIRST_OWNER: "true",
};

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3101",
    // Uses the Microsoft Edge already on this PC, so no browser download is needed.
    channel: "msedge",
    trace: "retain-on-failure",
    // Most tests are visitors who already said no to statistics. statistics.spec.ts covers the question itself.
    storageState: { cookies: [], origins: [{ origin: "http://127.0.0.1:3101", localStorage: [{ name: "statistics", value: "no" }] }] },
  },
  // The admin tests change pages, so they run after the page tests.
  projects: [
    { name: "website", testIgnore: "admin.spec.ts" },
    { name: "admin", testMatch: "admin.spec.ts", dependencies: ["website"] },
  ],
  webServer: [
    { command: "node tests/stand-in-crm.mjs", url: "http://127.0.0.1:3102/health", env: crm },
    { env: { ...crm, ...content }, command: "node tests/fresh-content.mjs && npm run content:setup && npm run build && npx next start --hostname 127.0.0.1 --port 3101", url: "http://127.0.0.1:3101", timeout: 240_000 },
  ],
});
