import { expect, test } from "vitest";
import { publishProblem } from "@/cms/rules";
import { articles } from "@/content/articles";
import { isProfile, playerAddress } from "@/lib/instagram";
import { isComing } from "@/lib/dates";
import { paragraphs } from "@/lib/paragraphs";
import { videoPlayer } from "@/lib/video";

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

test("event videos can come from Instagram or YouTube, and nowhere else", () => {
  const youtube = "https://www.youtube-nocookie.com/embed/abcDEF12_-3?autoplay=1&rel=0";
  for (const link of ["https://www.youtube.com/watch?v=abcDEF12_-3&t=5s", "https://www.youtube.com/watch?app=desktop&v=abcDEF12_-3", "https://youtu.be/abcDEF12_-3?si=x", "https://m.youtube.com/watch?v=abcDEF12_-3"]) {
    expect(videoPlayer(link), link).toEqual({ address: youtube, from: "YouTube", wide: true });
  }
  expect(videoPlayer("https://youtube.com/shorts/abcDEF12_-3")).toEqual({ address: youtube, from: "YouTube", wide: false });
  expect(videoPlayer("https://www.instagram.com/reel/Cabc12345/")?.from).toBe("Instagram");
  for (const bad of ["https://www.youtube.com/@school", "https://youtube.com.evil.example/watch?v=abcDEF12_-3", "https://youtu.be/abcDEF12_-3\"onload", "http://youtu.be/abcDEF12_-3", "https://vimeo.com/12345"]) expect(videoPlayer(bad), bad).toBeNull();
});

test("people and event videos need agreement before they are published", () => {
  expect(publishProblem("team", { _status: "published" })).not.toBeNull();
  expect(publishProblem("team", { _status: "published", permissionOnFile: true })).toBeNull();
  expect(publishProblem("events", { _status: "published" })).toBeNull();
  expect(publishProblem("events", { _status: "published", videos: [{ permissionOnFile: true }, {}] })?.path).toBe("videos.1.permissionOnFile");
  expect(publishProblem("events", { _status: "draft", videos: [{}] })).toBeNull();
});

test("an event counts as coming until its day is over at the school", () => {
  const evening = new Date("2026-12-17T18:00:00Z"); // 11:30 PM on the 17th in Hyderabad
  expect(isComing("2026-12-17T06:30:00Z", evening)).toBe(true);
  expect(isComing("2026-12-17T06:30:00Z", new Date("2026-12-17T18:31:00Z"))).toBe(false);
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
