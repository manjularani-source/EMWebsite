import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// A visitor who has not been asked yet.
test.use({ storageState: { cookies: [], origins: [] }, extraHTTPHeaders: async ({}, use) => use({ "x-forwarded-for": `test-${crypto.randomUUID()}` }) });

/** Records every request to another website. Google's script is replaced by an empty one, so tests never reach Google. */
async function watch(page: Page) {
  const outside: string[] = [];
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) outside.push(r.url()); });
  await page.route(/googletagmanager\.com|google-analytics\.com/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  return outside;
}
const question = (page: Page) => page.getByRole("region", { name: "Cookie choices" });
const sent = (page: Page) => page.evaluate(() => ((window as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map((c) => Array.from(c)));
const events = async (page: Page) => (await sent(page)).filter((c) => c[0] === "event").map((c) => c[1]);

test("nothing is loaded or stored before an answer, or after No", async ({ page }) => {
  const outside = await watch(page);
  await page.goto("/");
  await expect(question(page)).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, document.cookie])).toEqual([0, ""]);
  await question(page).getByRole("button", { name: "No thanks" }).click();
  await expect(question(page)).toBeHidden();
  await page.goto("/about");
  await page.waitForTimeout(500);
  await expect(question(page)).toBeHidden();
  expect(outside).toEqual([]);
  expect(await sent(page)).toEqual([]);
});

test("after Allow, pages and clicks are counted, without anything else from the address", async ({ page }) => {
  const outside = await watch(page);
  await page.goto("/admissions?program=DAYCARE&utm_source=poster");
  await question(page).getByRole("button", { name: "Allow" }).click();
  await expect.poll(() => outside).toEqual(["https://www.googletagmanager.com/gtag/js?id=G-TEST12345"]);
  expect(await events(page)).toEqual(["page_view"]);
  await page.locator("footer").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
  await expect.poll(() => events(page)).toEqual(["page_view", "page_view"]);
  await page.getByRole("button", { name: "WhatsApp us" }).last().click();
  await page.evaluate(() => document.addEventListener("click", (e) => (e.target as Element).closest("a") && e.preventDefault()));
  await page.getByRole("dialog").getByRole("link", { name: "Daycare" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.locator("footer a[href^='tel:']").click();
  expect(await events(page)).toEqual(["page_view", "page_view", "whatsapp_click", "call_click"]);
  const all = JSON.stringify(await sent(page));
  expect(all).toContain("/admissions?utm_source=poster");
  expect(all).not.toContain("DAYCARE");
});

test("an enquiry is counted without any family details", async ({ page }) => {
  await watch(page);
  await page.goto("/admissions");
  await question(page).getByRole("button", { name: "Allow" }).click();
  await page.getByLabel("Your name").fill("Private Parent");
  await page.getByLabel("Mobile number").fill("90000 00077");
  await page.getByLabel("Child's first name").fill("Secretchild");
  await page.getByLabel("Child's date of birth").fill(`${new Date().getFullYear() - 3}-01-15`);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/Class|Program/).first().selectOption("NURSERY");
  await page.getByLabel("Anything you'd like us to know?").fill("[down]");
  await page.getByLabel(/I agree that ExtraMile/).check();
  await page.waitForTimeout(3_100);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Sorry, we couldn't confirm your enquiry.")).toBeVisible({ timeout: 20_000 });
  expect(await events(page)).toEqual(["page_view", "enquiry_failed"]);
  await page.getByLabel("Anything you'd like us to know?").fill("");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Thank you. We have your enquiry.")).toBeVisible();
  expect(await events(page)).toEqual(["page_view", "enquiry_failed", "enquiry_accepted"]);
  expect(JSON.stringify(await sent(page))).not.toMatch(/Private|Secretchild|00077|WEB-|NURSERY/);
});

test("a visitor can change their mind, which removes Google's cookies", async ({ page, context }) => {
  await watch(page);
  await page.goto("/");
  await question(page).getByRole("button", { name: "Allow" }).click();
  await expect.poll(() => events(page)).toEqual(["page_view"]);
  await context.addCookies([{ name: "_ga", value: "1", url: "http://127.0.0.1:3101" }, { name: "_ga_TEST", value: "1", url: "http://127.0.0.1:3101" }]);
  await page.getByRole("button", { name: "Cookie choices" }).click();
  await Promise.all([page.waitForEvent("load"), question(page).getByRole("button", { name: "No thanks" }).click()]);
  expect(await page.evaluate(() => document.cookie)).toBe("");
  expect(await sent(page)).toEqual([]);
});

test("a browser that asks not to be tracked is not asked or counted", async ({ page }) => {
  const outside = await watch(page);
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await page.goto("/");
  await page.waitForTimeout(500);
  await expect(question(page)).toBeHidden();
  expect(outside).toEqual([]);
});

for (const width of [360, 768, 1280]) {
  test(`the question is accessible and leaves Call and Book usable at ${width}`, async ({ page }) => {
    await watch(page);
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    await expect(question(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    if (width < 1000) await page.locator(".dock a").first().click({ trial: true });
    await page.screenshot({ path: `test-results/consent-${width}.png` });
  });
}
