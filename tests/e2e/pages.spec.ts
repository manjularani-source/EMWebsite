import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/about", "/curriculum", "/programs", "/programs/playgroup", "/programs/nursery", "/programs/pp1", "/programs/pp2",
  "/programs/grade-1", "/programs/grade-2", "/daycare", "/campus", "/admissions", "/contact", "/privacy-policy", "/blog",
  "/blog/how-to-choose-a-preschool", "/blog/helping-your-child-settle-into-preschool", "/blog/eight-ways-to-be-smart-at-home"];
const WIDTHS = [360, 768, 1024, 1280];

for (const path of PAGES) {
  test(`${path} loads cleanly, fits every width and is accessible`, async ({ page }) => {
    test.slow();
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(`${m.text()} ${m.location().url}`));
    page.on("pageerror", (e) => problems.push(e.message));
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `sideways scroll at ${width}`).toBeLessThanOrEqual(0);
      const overlap = await page.evaluate(() => {
        const visible = [...document.querySelectorAll(".bar > *")].map((e) => e.getBoundingClientRect()).filter((r) => r.width).sort((a, b) => a.left - b.left);
        return visible.some((r, i) => i > 0 && r.left < visible[i - 1]!.right);
      });
      expect(overlap, `header overlap at ${width}`).toBe(false);
      if (width === 360 || width === 1280) {
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`), `accessibility at ${width}`).toEqual([]);
      }
    }
    expect(problems).toEqual([]);
  });
}

test("every internal link and anchor works", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const href of await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) {
      if (href.startsWith("http://127.0.0.1")) links.add(href);
    }
  }
  expect(links.size).toBeGreaterThan(15);
  for (const link of links) {
    const reply = await request.get(link);
    expect(reply.status(), link).toBe(200);
    const anchor = new URL(link).hash.slice(1);
    if (anchor) expect(await reply.text(), link).toContain(`id="${anchor}"`);
  }
});

test("unknown addresses show a helpful page", async ({ page }) => {
  expect((await page.goto("/hello-world"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("can't find that page");
  expect((await page.goto("/programs/toddler"))?.status()).toBe(404);
});

test("the menu marks the current page and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(page.locator("#nav [aria-current=page]")).toHaveText("About");
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(page.locator("#nav")).toBeHidden();
});

test("WhatsApp offers three generic messages to the school's number", async ({ page }) => {
  await page.goto("/daycare");
  await page.getByRole("button", { name: "WhatsApp us" }).last().click();
  const links = page.getByRole("dialog").getByRole("link");
  await expect(links).toHaveText(["General enquiry", "Book a school visit", "Daycare"]);
  for (const href of await links.evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) expect(href).toContain("https://wa.me/919032918223?text=Hello");
});

test("the intelligence tabs work from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Word Smart" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Number Smart" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("Logical-Math");
});

for (const width of [360, 1280]) {
  test(`parents' reviews show one at a time at ${width}, and move only when asked`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const [first, second] = [page.getByText("Ashok Reddivari"), page.getByText("Nirlipta Parida")];
    await page.locator(".reviews").scrollIntoViewIfNeeded();
    await expect(first).toBeInViewport();
    await expect(second).not.toBeInViewport();
    await page.waitForTimeout(1_500);
    await expect(first).toBeInViewport();
    await page.getByRole("button", { name: "Next review" }).click();
    await expect(page.getByText("2 of 2")).toBeVisible();
    await expect.poll(() => page.locator(".reviews ul").evaluate((e) => Math.abs(e.scrollLeft - e.clientWidth))).toBeLessThan(1);
    await expect(second).toBeInViewport();
    await expect(first).not.toBeInViewport();
    await page.getByRole("button", { name: "Next review" }).click();
    await expect(page.getByText("1 of 2")).toBeVisible();
  });
}
