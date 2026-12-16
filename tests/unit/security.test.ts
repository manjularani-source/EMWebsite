import { expect, test } from "vitest";
import { securityHeaders } from "@/lib/security";

const read = (options: Parameters<typeof securityHeaders>[0]) => Object.fromEntries(securityHeaders(options).map((h) => [h.key, h.value]));

test("only this website is allowed while statistics are off", () => {
  const headers = read({ siteUrl: "https://extramilepreschool.in", statistics: "", development: false });
  // Instagram and YouTube may only be shown in a frame, for videos. They can never run scripts in our pages.
  expect(headers["Content-Security-Policy"]!.replace("frame-src 'self' https://www.instagram.com https://www.youtube-nocookie.com", "")).not.toMatch(/https?:|\*|unsafe-eval/);
  expect(headers["Content-Security-Policy"]).toContain("upgrade-insecure-requests");
  expect(headers["Strict-Transport-Security"]).toBe("max-age=2592000");
});

test("Google is allowed only with a valid statistics ID", () => {
  const policy = (statistics: string) => read({ siteUrl: "", statistics, development: false })["Content-Security-Policy"];
  expect(policy("G-TEST12345")).toContain("https://*.googletagmanager.com");
  expect(policy("G-TEST12345; script-src *")).not.toContain("google");
});

test("HTTPS is not demanded on this computer", () => {
  const headers = read({ siteUrl: "", statistics: "", development: false });
  expect(headers["Strict-Transport-Security"]).toBeUndefined();
  expect(headers["Content-Security-Policy"]).not.toContain("upgrade");
});
