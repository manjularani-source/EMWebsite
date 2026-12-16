import { expect, test } from "@playwright/test";

const SITE = "https://extramilepreschool.in";

test("the list for search engines has every page, and each one opens with its own address and wording", async ({ page, request }) => {
  test.slow();
  const xml = await (await request.get("/sitemap.xml")).text();
  const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]!);
  expect(listed.length).toBe(19);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const address of listed) {
    const path = address.slice(SITE.length);
    expect((await page.goto(path))?.status(), path).toBe(200);
    const canonical = await page.locator("link[rel=canonical]").getAttribute("href");
    expect(new URL(canonical!).href, path).toBe(address);
    expect(await page.locator("meta[property='og:image']").getAttribute("content")).toBe(`${SITE}/share-card.png`);
    // This is a test copy, so it must stay hidden.
    expect(await page.locator("meta[name=robots]").getAttribute("content")).toContain("noindex");
    titles.add(await page.title());
    descriptions.add((await page.locator("meta[name=description]").getAttribute("content"))!);
    for (const text of await page.locator("script[type='application/ld+json']").allTextContents()) expect(JSON.parse(text)["@context"]).toBe("https://schema.org");
  }
  expect([titles.size, descriptions.size]).toEqual([19, 19]);
  const card = await request.get("/share-card.png");
  expect([card.status(), card.headers()["content-type"]]).toEqual([200, "image/png"]);
});

test("links with extra details point search engines to one address", async ({ page }) => {
  await page.goto("/admissions?program=DAYCARE&utm_source=x");
  expect(await page.locator("link[rel=canonical]").getAttribute("href")).toBe(`${SITE}/admissions`);
});

test("questions given to search engines are the ones on the page", async ({ page }) => {
  await page.goto("/admissions");
  const data = JSON.parse((await page.locator("script[type='application/ld+json']").textContent())!);
  expect(data.mainEntity.map((q: { name: string }) => q.name)).toEqual(await page.locator(".faq summary").allTextContents());
});

test("class pages show the way back", async ({ page }) => {
  await page.goto("/programs/nursery");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Programs" }).click();
  await expect(page).toHaveURL("/programs");
});
