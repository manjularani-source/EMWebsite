import { expect, test } from "vitest";
import { publishProblem } from "@/cms/rules";
import { articles } from "@/content/articles";
import { isProfile, playerAddress } from "@/lib/instagram";
import { paragraphs } from "@/lib/paragraphs";

test("pasted Instagram links become player addresses, and anything else is refused", () => {
  expect(playerAddress("https://www.instagram.com/reel/Cabc_12-x/?igsh=tracking")).toBe("https://www.instagram.com/reel/Cabc_12-x/embed/");
  expect(playerAddress("https://instagram.com/some.school/reel/Cabc_12-x")).toBe("https://www.instagram.com/reel/Cabc_12-x/embed/");
  expect(playerAddress("https://www.instagram.com/p/Cabc12345/")).toBe("https://www.instagram.com/p/Cabc12345/embed/");
  for (const bad of ["https://www.instagram.com/some.school/", "https://instagram.com.evil.example/reel/Cabc12345/", "javascript:alert(1)", "http://www.instagram.com/reel/Cabc12345/", "https://www.instagram.com/reel/a\"onload=x/"]) expect(playerAddress(bad), bad).toBeNull();
  expect(isProfile("https://www.instagram.com/some.school")).toBe(true);
  expect(isProfile("https://example.com/some.school")).toBe(false);
});

test("a video needs the parents' permission before it is published", () => {
  expect(publishProblem("videos", { _status: "published" })).not.toBeNull();
  expect(publishProblem("videos", { _status: "draft" })).toBeNull();
  expect(publishProblem("videos", { _status: "published", permissionOnFile: true })).toBeNull();
});

test("article text becomes paragraphs and lists", () => {
  expect(paragraphs("One\ntwo\n\n- a\n- b\n\n\nThree - not a list")).toEqual([{ list: false, text: "One two" }, { list: true, items: ["a", "b"] }, { list: false, text: "Three - not a list" }]);
});

test("the first articles fit the limits staff have in /admin", () => {
  for (const a of articles) {
    expect(a.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect([a.slug.length <= 60, a.summary.length <= 300, a.seo.title.length <= 70, a.seo.description.length <= 170], a.slug).toEqual([true, true, true, true]);
  }
});
