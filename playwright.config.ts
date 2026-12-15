import { defineConfig } from "@playwright/test";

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
  },
  webServer: { command: "npm run build && npx next start --hostname 127.0.0.1 --port 3101", url: "http://127.0.0.1:3101", timeout: 180_000 },
});
