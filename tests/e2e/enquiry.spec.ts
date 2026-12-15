import { expect, test, type Page } from "@playwright/test";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const SUCCESS = "Thank you. We have your enquiry.";
const FAILURE = "Sorry, we couldn't confirm your enquiry.";

async function fill(page: Page) {
  await page.goto("/admissions?program=NURSERY#enquire");
  await page.getByLabel("Your name").fill("Sample Parent");
  await page.getByLabel("Mobile number").fill("+91 90000 00001");
  await page.getByLabel("Child's first name").fill("Sample");
  await page.getByLabel("Child's date of birth").fill(`${new Date().getFullYear() - 3}-01-15`);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 2")).toBeVisible();
  await page.getByLabel(/I agree that ExtraMile/).check();
}
const send = (page: Page) => page.getByRole("button", { name: /Send enquiry|Try again/ }).click();

test("with no CRM connected, the parent is told it was not received and keeps their details", async ({ page }) => {
  await fill(page);
  await expect(page.getByLabel("Class")).toHaveValue("NURSERY");
  await send(page);
  await expect(page.getByText(FAILURE)).toBeVisible();
  await expect(page.getByText(SUCCESS)).toHaveCount(0);
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Your name")).toHaveValue("Sample Parent");
});

const bad: [string, { status: number; contentType?: string; body: string }][] = [
  ["a 200 that says ok: false", { status: 200, body: '{"ok":false}' }],
  ["a 200 without a reference", { status: 200, body: '{"ok":true}' }],
  ["a 200 that is a web page", { status: 200, contentType: "text/html", body: "<h1>Welcome</h1>" }],
  ["an error claiming ok: true", { status: 500, body: '{"ok":true,"reference":"WEB-X"}' }],
];
for (const [name, reply] of bad) {
  test(`never shows success for ${name}`, async ({ page }) => {
    await page.route("**/api/enquiries", (r) => r.fulfill({ contentType: "application/json", ...reply }));
    await fill(page);
    await send(page);
    await expect(page.getByText(FAILURE)).toBeVisible();
    await expect(page.getByText(SUCCESS)).toHaveCount(0);
  });
}

test("a retry after a lost connection reuses the same submission id, then succeeds", async ({ page }) => {
  const ids: string[] = [];
  await page.route("**/api/enquiries", async (r) => {
    ids.push(r.request().postDataJSON().submissionId);
    if (ids.length === 1) return r.abort();
    return r.fulfill({ status: 201, contentType: "application/json", body: '{"ok":true,"reference":"WEB-7K3M9QXT"}' });
  });
  await fill(page);
  await send(page);
  await expect(page.getByText(FAILURE)).toBeVisible();
  await send(page);
  await expect(page.getByText(SUCCESS)).toBeVisible();
  await expect(page.getByText("WEB-7K3M9QXT")).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toMatch(/^[0-9a-f-]{36}$/);
  expect(ids[1]).toBe(ids[0]);
});

test("a double click sends once", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/enquiries", async (r) => {
    calls++;
    await new Promise((done) => setTimeout(done, 400));
    await r.fulfill({ status: 201, contentType: "application/json", body: '{"ok":true,"reference":"WEB-7K3M9QXT"}' });
  });
  await fill(page);
  await page.getByRole("button", { name: "Send enquiry" }).dblclick();
  await expect(page.getByText(SUCCESS)).toBeVisible();
  expect(calls).toBe(1);
});

test("missing and wrong details are explained, and nothing is sent", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/enquiries", (r) => { calls++; return r.abort(); });
  await page.goto("/admissions#enquire");
  await page.getByLabel("Your name").press("Enter");
  await expect(page.getByText("Please enter your name")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByText("Step 1 of 2")).toBeVisible();

  await fill(page);
  await page.getByLabel(/I agree that ExtraMile/).uncheck();
  const sunday = new Date();
  sunday.setDate(sunday.getDate() + 7 - sunday.getDay());
  await page.getByLabel("Preferred visit date").fill(iso(sunday));
  await send(page);
  await expect(page.getByText("We're closed on Sundays")).toBeVisible();
  await expect(page.getByText("Please tick the box so we can contact you")).toBeVisible();
  expect(calls).toBe(0);
});

test("nothing typed into the form appears in the address bar or WhatsApp links", async ({ page }) => {
  await fill(page);
  expect(page.url()).not.toContain("Sample");
  const hrefs = await page.locator('a[href*="wa.me"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.join()).not.toMatch(/Sample|9000000001/);
});
