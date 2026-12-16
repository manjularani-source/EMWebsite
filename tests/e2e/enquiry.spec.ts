import { expect, test, type Page } from "@playwright/test";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const SUCCESS = "Thank you. We have your enquiry.";
const FAILURE = "Sorry, we couldn't confirm your enquiry.";

// Each test is a different visitor, so they do not share one request limit.
test.use({ extraHTTPHeaders: async ({}, use) => use({ "x-forwarded-for": `test-${crypto.randomUUID()}` }) });

async function fill(page: Page, message = "", parent = "Sample Parent") {
  await page.goto("/admissions?program=NURSERY#enquire");
  await page.getByLabel("Your name").fill(parent);
  await page.getByLabel("Mobile number").fill("+91 90000 00001");
  await page.getByLabel("Child's first name").fill("Sample");
  await page.getByLabel("Child's date of birth").fill(`${new Date().getFullYear() - 3}-01-15`);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 2")).toBeVisible();
  await page.getByLabel("Anything you'd like us to know?").fill(message);
  await page.getByLabel(/I agree that ExtraMile/).check();
  // The server turns away forms completed faster than a person could.
  await page.waitForTimeout(3_100);
}
const received = async (page: Page, parent: string) =>
  (await page.request.get(`http://127.0.0.1:3102/received?parent=${encodeURIComponent(parent)}`)).json();
const someone = () => `Sample ${crypto.randomUUID().slice(0, 8)}`;
const send = (page: Page) => page.getByRole("button", { name: /Send enquiry|Try again/ }).click();

test("an enquiry reaches the CRM with the right details, and the parent gets its reference", async ({ page }) => {
  const parent = someone();
  await fill(page, "We live nearby", parent);
  await send(page);
  await expect(page.getByText(SUCCESS)).toBeVisible();
  const [enquiry, ...others] = await received(page, parent);
  expect(others).toEqual([]);
  expect(enquiry).toMatchObject({ branchCode: "NLG", programme: "NURSERY", parentPhone: "+919000000001", message: "We live nearby", consent: true, requests: 1 });
  await expect(page.locator("#result")).toContainText(enquiry.reference);
});

for (const [problem, requests] of [["busy-once", 2], ["lost-reply", 2]] as const) {
  test(`recovers from ${problem} with one enquiry, not two`, async ({ page }) => {
    const parent = someone();
    await fill(page, `[${problem}]`, parent);
    await send(page);
    await expect(page.getByText(SUCCESS)).toBeVisible();
    expect(await received(page, parent)).toMatchObject([{ requests }]);
  });
}

for (const problem of ["refuse", "not-ok"]) {
  test(`shows the failure message when the CRM answers ${problem}`, async ({ page }) => {
    const parent = someone();
    await fill(page, `[${problem}]`, parent);
    await send(page);
    await expect(page.getByText(FAILURE)).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(SUCCESS)).toHaveCount(0);
    expect(await received(page, parent)).toEqual([]);
  });
}

test("a problem found by the server is shown beside its field", async ({ page }) => {
  await page.route("**/api/enquiries", (r) => r.fulfill({ status: 400, contentType: "application/json", body: '{"ok":false,"fields":{"phone":"Please enter a 10-digit Indian mobile number"}}' }));
  await fill(page);
  await send(page);
  await expect(page.getByText("Step 1 of 2")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toBeFocused();
  await expect(page.getByText(FAILURE)).toHaveCount(0);
});

test("when the CRM is down, the parent is told and keeps their details", async ({ page }) => {
  await fill(page, "[down]");
  await expect(page.getByLabel("Class")).toHaveValue("NURSERY");
  await send(page);
  await expect(page.getByText(FAILURE)).toBeVisible({ timeout: 10_000 });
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
  await expect(page.getByLabel("Your name")).toBeEnabled();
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
  await expect(page.getByText("Visits are from Monday to Friday")).toBeVisible();
  await expect(page.getByText("Please tick the box so we can contact you")).toBeVisible();
  expect(calls).toBe(0);
});

test("the form stays locked until its code is running", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/admissions");
  await expect(page.getByLabel("Your name")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  await expect(page.locator("noscript p")).toBeVisible();
  await context.close();
});

test("nothing typed into the form appears in the address bar or WhatsApp links", async ({ page }) => {
  await fill(page);
  expect(page.url()).not.toContain("Sample");
  const hrefs = await page.locator('a[href*="wa.me"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.join()).not.toMatch(/Sample|9000000001/);
});
