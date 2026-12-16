import { expect, test, type APIRequestContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";

// Made-up accounts in the throwaway test content system (see tests/fresh-content.mjs).
const PASSWORD = "only-for-automated-tests";
const people = { owner: "owner@example.test", editor: "editor@example.test", contributor: "contributor@example.test" };
type Person = keyof typeof people;
const API = "/cms-api";

test.describe.configure({ mode: "serial" });

const as = {} as Record<Person | "visitor", APIRequestContext>;
const ids = {} as Record<Person, number>;

test.beforeAll(async ({ playwright, baseURL }) => {
  for (const who of ["owner", "editor", "contributor", "visitor"] as const) as[who] = await playwright.request.newContext({ baseURL });
});
test.afterAll(async () => { for (const c of Object.values(as)) await c.dispose(); });

/** A real photo carrying a location, as phones add. */
const photoFile = async (name: string, width = 1200, height = 800) => ({
  name, mimeType: "image/jpeg",
  buffer: await sharp({ create: { width, height, channels: 3, background: "#EC5218" } })
    .withExif({ IFD0: { Copyright: "secret-phone-detail" }, IFD3: { GPSLatitude: "17/1 28/1 0/1", GPSLatitudeRef: "N" } }).jpeg().toBuffer(),
});
const upload = async (who: Person, data: object, query = "?draft=true") =>
  as[who].post(`${API}/media${query}`, { multipart: { file: await photoFile("test-photo.jpg"), _payload: JSON.stringify(data) } });
const page = async (path: string) => (await as.visitor.get(path)).text();

test("the first account becomes the owner, and only once", async () => {
  const first = { name: "Test Owner", email: people.owner, password: PASSWORD, role: "contributor" };
  expect((await as.owner.post(`${API}/users/first-register`, { data: { ...first, password: "short" } })).status()).toBe(400);
  const reply = await as.owner.post(`${API}/users/first-register`, { data: first });
  expect(reply.status()).toBe(200);
  expect((await reply.json()).user.role).toBe("owner");
  expect((await as.visitor.post(`${API}/users/first-register`, { data: { ...first, email: "intruder@example.test" } })).status()).toBe(403);
});

test("only the owner manages people, and an owner always remains", async () => {
  for (const who of ["editor", "contributor"] as const) {
    const made = await as.owner.post(`${API}/users`, { data: { name: who, email: people[who], password: PASSWORD, role: who } });
    expect(made.status()).toBe(201);
    ids[who] = (await made.json()).doc.id;
    expect((await as[who].post(`${API}/users/login`, { data: { email: people[who], password: PASSWORD } })).status()).toBe(200);
  }
  ids.owner = (await (await as.owner.get(`${API}/users/me`)).json()).user.id;

  for (const who of ["editor", "contributor"] as const) {
    expect((await as[who].post(`${API}/users`, { data: { name: "x", email: "x@example.test", password: PASSWORD, role: "owner" } })).status()).toBe(403);
    await as[who].patch(`${API}/users/${ids[who]}`, { data: { role: "owner" } });
    expect((await (await as.owner.get(`${API}/users/${ids[who]}`)).json()).role).toBe(who);
    expect((await (await as[who].get(`${API}/users`)).json()).totalDocs).toBe(1);
    expect((await as[who].patch(`${API}/users/${ids.owner}`, { data: { name: "changed" } })).status()).toBeGreaterThanOrEqual(403);
  }
  expect((await as.owner.patch(`${API}/users/${ids.owner}`, { data: { role: "editor" } })).status()).toBe(400);
  expect((await as.owner.delete(`${API}/users/${ids.owner}`)).status()).toBe(400);
  expect((await as.visitor.post(`${API}/users/forgot-password`, { data: { email: people.owner } })).status()).toBe(400);
});

test("visitors cannot see drafts, people or history, or change anything", async () => {
  const draft = { hero: { title: "UNPUBLISHED WORDS" } };
  expect((await as.editor.post(`${API}/globals/about?draft=true`, { data: draft })).status()).toBe(200);
  const entry = await as.editor.post(`${API}/events?draft=true`, { data: { title: "UNPUBLISHED EVENT" } });
  const { doc } = await entry.json();

  for (const address of ["globals/about?draft=true", "globals/about", "events?draft=true", "events", `events/${doc.id}?draft=true`, "globals/about/versions", "events/versions", "users", "payload-preferences", "payload-locked-documents"]) {
    const reply = await as.visitor.get(`${API}/${address}`);
    const body = await reply.text();
    expect(body, address).not.toContain("UNPUBLISHED");
    expect(body, address).not.toContain("example.test");
  }
  expect(await page("/about")).not.toContain("UNPUBLISHED");
  for (const [address, data] of [["events", { title: "x" }], ["globals/about", draft], ["classes", { name: "x" }]] as const) {
    expect((await as.visitor.post(`${API}/${address}`, { data })).status(), address).toBe(403);
  }
  expect((await as.visitor.post(`${API}/graphql`, { data: { query: "{__typename}" } })).status()).toBe(404);
});

test("preview shows unpublished changes to staff only, and only leads to this website", async () => {
  expect((await as.visitor.get("/preview?path=/about")).status()).toBe(401);
  for (const outside of ["//example.com", "https://example.com", "/\\example.com"]) {
    const reply = await as.editor.get(`/preview?path=${encodeURIComponent(outside)}`, { maxRedirects: 0 });
    expect(reply.headers().location, outside).toBe("/");
  }
  const preview = await (await as.editor.get("/preview?path=/about")).text();
  expect(preview).toContain("UNPUBLISHED WORDS");
  expect(preview).toContain("Close preview");
  expect(await page("/about")).not.toContain("Close preview");
  // A leftover preview cookie must not outlive the sign-in.
  const cookie = (await as.editor.storageState()).cookies.find((c) => c.name === "__prerender_bypass")!;
  const leftover = await as.visitor.get("/about", { headers: { Cookie: `${cookie.name}=${cookie.value}` } });
  expect(await leftover.text()).not.toContain("UNPUBLISHED");
  await as.editor.post("/preview/exit");
  expect(await (await as.editor.get("/about")).text()).not.toContain("UNPUBLISHED");
});

test("contributors can draft, but cannot publish, unpublish, restore or delete", async () => {
  const me = as.contributor;
  const draft = await me.post(`${API}/announcements?draft=true`, { data: { text: "Contributor draft" } });
  expect(draft.status()).toBe(201);
  const mine = (await draft.json()).doc.id;
  const live = (await (await as.visitor.get(`${API}/announcements`)).json()).docs[0];

  const refused: [string, "post" | "patch" | "delete", object?][] = [
    ["announcements", "post", { text: "Live", _status: "published" }],
    ["announcements", "post", { text: "No flag" }],
    ["announcements?draft=true", "post", { text: "Both", _status: "published" }],
    [`announcements/${mine}`, "patch", { _status: "published" }],
    [`announcements/${mine}?draft=true`, "patch", { _status: "published" }],
    [`announcements/${live.id}`, "patch", { text: "Overwritten" }],
    [`announcements/${live.id}`, "patch", { _status: "draft" }],
    [`announcements/${live.id}?draft=true&unpublishAllLocales=true`, "patch", { _status: "draft" }],
    ["announcements?where[id][exists]=true", "patch", { _status: "published" }],
    [`announcements/${live.id}`, "delete"],
    ["globals/home", "post", { hero: { title: "Overwritten" } }],
    ["globals/home", "post", { _status: "draft" }],
    ["globals/home?draft=true", "post", { _status: "published" }],
  ];
  for (const [address, method, data] of refused) {
    const reply = await me[method](`${API}/${address}`, { data });
    const body = await reply.json();
    expect(reply.status() >= 400 || (body.docs?.length === 0 && body.errors?.length > 0), `${method} ${address} ${JSON.stringify(data)}: ${reply.status()}`).toBe(true);
  }
  for (const address of ["announcements", "globals/home"]) {
    const version = (await (await me.get(`${API}/${address}/versions`)).json()).docs[0];
    expect((await me.post(`${API}/${address}/versions/${version.id}`)).status(), `restore ${address}`).toBe(403);
  }
  const after = (await (await as.visitor.get(`${API}/announcements`)).json()).docs;
  expect(after.map((a: { text: string }) => a.text)).toEqual([live.text]);
  expect(await page("/")).toContain("Where every child learns");
});

test("a photo of a recognisable child cannot be published without parents' permission", async () => {
  const child = { alt: "A child painting", identifiableChild: "yes" };
  expect((await upload("editor", { ...child, _status: "published" }, "")).status()).toBe(400);
  expect((await upload("editor", { alt: "Not answered", _status: "published" }, "")).status()).toBe(400);

  const reply = await upload("contributor", child);
  expect(reply.status()).toBe(201);
  const photo = (await reply.json()).doc;
  const files = [photo.url, photo.sizes.w480.url];
  for (const f of files) expect((await as.visitor.get(f)).status(), "draft photo").toBe(403);
  expect((await as.editor.get(photo.url)).status()).toBe(200);

  const change = (data: object, query = "") => as.editor.patch(`${API}/media/${photo.id}${query}`, { data });
  expect((await change({ _status: "published" })).status()).toBe(400);
  expect((await change({ _status: "published" }, "?draft=true")).status()).toBe(400);
  await as.editor.patch(`${API}/media?where[id][equals]=${photo.id}`, { data: { _status: "published" } });
  expect((await as.visitor.get(photo.url)).status(), "after bulk publish").toBe(403);

  // With permission it goes live, on the page too.
  expect((await change({ parentPermission: true, _status: "published" })).status()).toBe(200);
  for (const f of files) expect((await as.visitor.get(f)).status(), "published photo").toBe(200);
  expect((await as.editor.post(`${API}/globals/home`, { data: { hero: { title: "Where every child learns", highlight: "their own way", text: "Test text", photo: photo.id }, _status: "published" } })).status()).toBe(200);
  // The two photo places at the top: one photo has replaced its drawing, the other drawing stays.
  const top = async () => (await page("/")).split('class="facts"')[0]!;
  expect(await top()).toContain(photo.filename);
  expect((await top()).match(/class="photo art /g)).toHaveLength(1);
  // The campus photo section appears only once it has a photo.
  const { look } = await (await as.editor.get(`${API}/globals/campus?depth=0`)).json();
  expect(await page("/campus")).not.toContain(look.heading);
  expect((await as.editor.post(`${API}/globals/campus`, { data: { look: { ...look, photos: [{ photo: photo.id }] }, _status: "published" } })).status()).toBe(200);
  expect(await page("/campus")).toContain(look.heading);

  // Location and other hidden details are gone from every copy.
  for (const f of files) {
    const body = await (await as.visitor.get(f)).body();
    const details = await sharp(body).metadata();
    expect(details.exif, f).toBeUndefined();
    expect(body.includes("secret-phone-detail")).toBe(false);
  }

  // Permission cannot be withdrawn while it stays online; unpublishing removes the file and the page picture at once.
  expect((await change({ parentPermission: false, _status: "published" })).status()).toBe(400);
  const published = (await (await as.editor.get(`${API}/media/versions?where[parent][equals]=${photo.id}&where[version._status][equals]=published`)).json()).docs[0];
  expect((await change({ parentPermission: false, _status: "draft" })).status()).toBe(200);
  for (const f of files) expect((await as.visitor.get(f)).status(), "withdrawn photo").toBe(403);
  expect(await page("/")).not.toContain(photo.filename);
  expect((await top()).match(/class="photo art /g), "the drawing is back").toHaveLength(2);
  expect(await page("/campus")).not.toContain(look.heading);
  // Restoring the old version brings back the permission recorded then, so only an editor can do it knowingly.
  expect((await as.contributor.post(`${API}/media/versions/${published.id}`)).status()).toBe(403);
});

test("only photos can be uploaded", async () => {
  for (const [name, mimeType, body] of [["page.html", "text/html", "<script>1</script>"], ["picture.svg", "image/svg+xml", "<svg xmlns='http://www.w3.org/2000/svg'><script>1</script></svg>"], ["fake.jpg", "image/jpeg", "<script>1</script>"]] as const) {
    const reply = await as.editor.post(`${API}/media?draft=true`, { multipart: { file: { name, mimeType, buffer: Buffer.from(body) }, _payload: JSON.stringify({ alt: "x", identifiableChild: "no" }) } });
    expect(reply.status(), name).toBeGreaterThanOrEqual(400);
  }
});

test("an editor's published changes appear on the website straight away", async () => {
  const publish = async (address: string, data: object, method: "post" | "patch" = "post") => {
    const reply = await as.editor[method](`${API}/${address}`, { data: { ...data, _status: "published" } });
    expect(reply.ok(), `${address}: ${await reply.text()}`).toBe(true);
    return reply.json();
  };
  const list = async (c: string) => (await (await as.editor.get(`${API}/${c}?limit=50`)).json()).docs;

  // Announcement: newest current one wins, and dated ones stay hidden outside their dates.
  await publish("announcements", { text: "Open day on Saturday" });
  await publish("announcements", { text: "Already over", until: "2020-01-01T00:00:00.000Z" });
  await publish("announcements", { text: "Not yet", from: "2090-01-01T00:00:00.000Z" });
  expect(await page("/campus")).toContain("Open day on Saturday");

  // Testimonial: needs agreement.
  expect((await as.editor.post(`${API}/testimonials`, { data: { name: "Test Parent", relation: "Parent", text: "Lovely", _status: "published" } })).status()).toBe(400);
  await publish("testimonials", { name: "Test Parent", relation: "Parent", text: "Lovely school", permissionOnFile: true });
  expect(await page("/")).toContain("Lovely school");

  // Class: page, lists and the enquiry form follow. Its CRM value must come from the fixed list.
  const nursery = (await list("classes")).find((c: { slug: string }) => c.slug === "nursery");
  expect((await as.editor.patch(`${API}/classes/${nursery.id}`, { data: { crmCode: "MADE_UP", _status: "published" } })).status()).toBe(400);
  expect((await as.editor.patch(`${API}/classes/${nursery.id}`, { data: { maxAge: 2, _status: "published" } })).status()).toBe(400);
  await publish(`classes/${nursery.id}`, { name: "Nursery Plus", milestones: [{ text: "Tells a short story" }] }, "patch");
  expect(await page("/programs/nursery")).toContain("Tells a short story");
  for (const path of ["/", "/programs", "/admissions"]) expect(await page(path), path).toContain("Nursery Plus");

  // Page text: clearing a question removes its marker, and an answer replaces the gap.
  const daycare = await (await as.editor.get(`${API}/globals/daycare?depth=0`)).json();
  daycare.safety.openQuestion = "a made-up question for this test";
  await publish("globals/daycare", { safety: daycare.safety });
  expect(await page("/daycare")).toContain("a made-up question for this test");
  daycare.safety.openQuestion = "";
  daycare.details.items[0].answer = "Test answer about meals";
  await publish("globals/daycare", { safety: daycare.safety, details: daycare.details });
  const after = await page("/daycare");
  expect(after).toContain("Test answer about meals");
  expect(after).not.toContain("a made-up question for this test");

  // Contact details reach every page and the WhatsApp links.
  expect((await as.editor.post(`${API}/globals/contact`, { data: { phone: "12345", _status: "published" } })).status()).toBe(400);
  await publish("globals/contact", { whatsapp: "90000 00001" });
  expect(await page("/about")).toContain("https://wa.me/919000000001");
  expect(await page("/about")).toContain("tel:+919032918223");

  // Types whose pages are still to be designed can be prepared.
  const photo = (await list("media"))[0].id;
  await publish("gallery", { title: "Test album", photos: [{ photo }] });
  await publish("articles", { title: "Test article", slug: "test-article", summary: "Short", sections: [{ text: "Body" }], seo: { title: "T", description: "D" } });
});

test("team, events and awards appear only once published, with their photos and videos", async ({ browser }) => {
  test.slow();
  const before = await page("/");
  for (const words of ["Awards and recognition", "Events and celebrations", 'href="/events"']) expect(before).not.toContain(words);
  expect(await page("/about")).not.toContain("Our team");
  expect((await as.visitor.get("/events")).status()).toBe(404);

  const publish = async (address: string, data: object) => as.editor.post(`${API}/${address}`, { data: { ...data, _status: "published" } });
  const photos: number[] = [];
  for (const n of [1, 2, 3, 4]) {
    const made = await as.editor.post(`${API}/media`, { multipart: { file: await photoFile(`album-${n}.jpg`, 900, 1600), _payload: JSON.stringify({ alt: `Album photo ${n}`, identifiableChild: "no", _status: "published" }) } });
    expect(made.status()).toBe(201);
    photos.push((await made.json()).doc.id);
  }
  const hidden = (await (await upload("editor", { alt: "Unpublished photo", identifiableChild: "yes" })).json()).doc.id;
  const person = { name: "Test Teacher", role: "Nursery teacher", experience: "6 years with young children", about: "Loves stories and songs.", photo: photos[0], order: 10 };
  expect((await publish("team", person)).status(), "no agreement ticked").toBe(400);
  expect((await publish("team", { ...person, permissionOnFile: true })).status()).toBe(201);
  expect((await publish("team", { ...person, name: "Second Teacher", photo: undefined, about: undefined, permissionOnFile: true, order: 20 })).status()).toBe(201);
  const video = { title: "Our dance", link: "https://youtu.be/abcDEF12_-3" };
  const event = { title: "Test Annual Day", date: "2025-03-08T06:30:00.000Z", text: "Songs and dances.\n\n- One\n- Two", photo: photos[1], photos: [photos[1], photos[2], photos[3], hidden] };
  expect((await publish("events", { ...event, videos: [video] })).status(), "no video permission").toBe(400);
  const made = await publish("events", { ...event, videos: [{ ...video, permissionOnFile: true }] });
  expect(made.status()).toBe(201);
  const id = (await made.json()).doc.id;
  expect((await publish("events", { title: "Test open day", date: "2090-01-10T06:30:00.000Z", time: "10 AM to 12 noon", text: "Come and see us." })).status()).toBe(201);
  expect((await publish("awards", { title: "Test award", givenBy: "Test organisation", year: 2024, text: "For tests only", photo: photos[0] })).status()).toBe(201);
  expect(await page("/sitemap.xml")).toContain("/events<");
  expect(await page("/events")).not.toContain("Unpublished photo");

  const context = await browser.newContext({ storageState: { cookies: [], origins: [{ origin: "http://127.0.0.1:3101", localStorage: [{ name: "statistics", value: "no" }] }] } });
  const visitor = await context.newPage();
  const outside: string[] = [];
  await visitor.route(/youtube/, (r) => { outside.push(r.request().url()); return r.fulfill({ contentType: "text/html", body: "<p>Player</p>" }); });
  for (const width of [360, 1200, 1280]) {
    await visitor.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/about", "/events"]) {
      await visitor.goto(path);
      const name = `${path} at ${width}`;
      expect(await visitor.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), name).toBeLessThanOrEqual(0);
      expect(await visitor.evaluate(() => {
        const boxes = [...document.querySelectorAll(".bar > *")].map((e) => e.getBoundingClientRect()).filter((r) => r.width).sort((a, b) => a.left - b.left);
        return boxes.some((r, i) => i > 0 && r.left < boxes[i - 1]!.right) || document.querySelector(".bar")!.getBoundingClientRect().height > 80;
      }), `header ${name}`).toBe(false);
      const { violations } = await new AxeBuilder({ page: visitor }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`), name).toEqual([]);
    }
  }
  // Tall phone photos keep the shape of the place they are in, at every width.
  const home = await (await as.editor.get(`${API}/globals/home?depth=0`)).json();
  const shown = { hero: { ...home.hero, photo: photos[0], secondPhoto: photos[1] }, daycare: { ...home.daycare, photo: photos[2] }, spaces: { ...home.spaces, photos: [photos[0], photos[1], photos[2]].map((photo) => ({ photo })) } };
  expect((await as.editor.post(`${API}/globals/home`, { data: { ...shown, _status: "published" } })).status()).toBe(200);
  for (const width of [360, 1280]) {
    await visitor.setViewportSize({ width, height: 900 });
    const shape = async (path: string, selector: string) => {
      await visitor.goto(path);
      const box = (await visitor.locator(selector).first().boundingBox())!;
      return Math.round((box.width / box.height) * 100) / 100;
    };
    expect(await shape("/", ".scene img.big"), `main photo at ${width}`).toBe(1);
    expect(await shape("/", ".scene img.small"), `small photo at ${width}`).toBe(1);
    expect(await shape("/about", ".team img"), `team photo at ${width}`).toBe(1);
    expect(await shape("/", ".care img"), `daycare photo at ${width}`).toBe(1.33);
    expect(await shape("/events", ".album img"), `event photo at ${width}`).toBe(1.33);
    expect(await shape("/", ".posts img"), `event card at ${width}`).toBeGreaterThan(1.5);
  }
  await visitor.goto("/");
  await expect(visitor.getByRole("heading", { name: "Awards and recognition" })).toBeVisible();
  await visitor.getByRole("link", { name: "Test Annual Day" }).click();
  await expect(visitor).toHaveURL(`/events#event-${id}`);
  await expect(visitor.locator(".event h3")).toHaveText(["Test open day", "Test Annual Day"]);
  // The main photo was also chosen for the album, so it shows once.
  await expect(visitor.locator(`#event-${id} .album img`)).toHaveCount(3);
  expect(outside).toEqual([]);
  await visitor.getByRole("button", { name: "Play on YouTube: Our dance" }).click();
  await expect(visitor.frameLocator("iframe").getByText("Player")).toBeVisible();
  expect(outside).toHaveLength(1);
  await context.close();
});

test("the admin screens work for an editor, and hide publishing from a contributor", async ({ browser }) => {
  test.slow();
  // Separate pages, because a page being edited is locked for everyone else for a few minutes.
  for (const [who, address, row] of [["editor", "campus", "Learning corners"], ["contributor", "admissions", "Visit the school"]] as const) {
    const context = await browser.newContext();
    const screen = await context.newPage();
    const problems: string[] = [];
    const outside: string[] = [];
    screen.on("pageerror", (e) => problems.push(e.message));
    screen.on("console", (m) => /Content.Security.Policy/i.test(m.text()) && problems.push(m.text()));
    screen.on("request", (r) => !r.url().startsWith("http://127.0.0.1") && /^https?:/.test(r.url()) && outside.push(r.url()));
    await screen.goto("/admin");
    await screen.getByLabel("Email").fill(people[who]);
    await screen.getByLabel("Password").fill(PASSWORD);
    await screen.getByRole("button", { name: "Login" }).click();
    await expect(screen.getByRole("link", { name: "Homepage" }).first()).toBeVisible();
    await screen.goto(`/admin/globals/${address}`);
    const title = screen.locator("#field-hero__title");
    await expect(title).toBeVisible();
    // Rows are named by their content, so editors can find them.
    await expect(screen.getByText(row, { exact: true }).first()).toBeVisible();
    await title.fill(`Changed by ${who}`);
    if (who === "editor") {
      await screen.getByRole("button", { name: "Publish changes" }).click();
      await expect.poll(() => page("/campus")).toContain("Changed by editor");
    } else {
      await expect(screen.getByRole("button", { name: /Publish/ })).toHaveCount(0);
      await screen.getByRole("button", { name: "Save Draft" }).click();
      await expect(screen.getByText("Draft saved successfully").first()).toBeVisible();
      expect(await page("/admissions")).not.toContain("Changed by contributor");
    }
    expect(problems).toEqual([]);
    expect(outside, "nothing is shared with other companies").toEqual([]);
    await context.close();
  }
});

test("five wrong passwords lock an account", async ({ playwright, baseURL }) => {
  const guesser = await playwright.request.newContext({ baseURL });
  for (let i = 0; i < 5; i++) expect((await guesser.post(`${API}/users/login`, { data: { email: people.contributor, password: "wrong-password" } })).status()).toBe(401);
  expect((await guesser.post(`${API}/users/login`, { data: { email: people.contributor, password: PASSWORD } })).status()).not.toBe(200);
  await guesser.dispose();
});

test("an Instagram video shows on the homepage with permission, and loads only when played", async ({ page: visitor }) => {
  const entry = { title: "Test video", link: "https://www.instagram.com/reel/Ctest12345/?igsh=x", order: 10, _status: "published" };
  expect((await as.editor.post(`${API}/videos`, { data: entry })).status(), "no permission ticked").toBe(400);
  expect((await as.editor.post(`${API}/videos`, { data: { ...entry, permissionOnFile: true, link: "https://example.com/reel/Ctest12345/" } })).status()).toBe(400);
  expect(await page("/")).not.toContain("See us on Instagram");
  const made = await as.editor.post(`${API}/videos`, { data: { ...entry, permissionOnFile: true } });
  expect(made.status()).toBe(201);

  const outside: string[] = [];
  const problems: string[] = [];
  visitor.on("console", (m) => /Content.Security.Policy/i.test(m.text()) && problems.push(m.text()));
  await visitor.route(/instagram\.com/, (r) => { outside.push(r.request().url()); return r.fulfill({ contentType: "text/html", body: "<p>Player</p>" }); });
  await visitor.goto("/");
  const play = visitor.getByRole("button", { name: "Play on Instagram: Test video" });
  await play.scrollIntoViewIfNeeded();
  await visitor.waitForTimeout(500);
  expect(outside).toEqual([]);
  await play.click();
  await expect(visitor.frameLocator("iframe").getByText("Player")).toBeVisible();
  expect(outside).toEqual(["https://www.instagram.com/reel/Ctest12345/embed/"]);
  expect(problems).toEqual([]);
  expect((await as.editor.delete(`${API}/videos/${(await made.json()).doc.id}`)).status()).toBe(200);
  expect(await page("/")).not.toContain("See us on Instagram");
});
