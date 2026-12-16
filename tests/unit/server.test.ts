import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const alerts = vi.hoisted(() => [] as unknown[]);
vi.mock("@/server/alert", () => ({ createAlerter: () => (failure: unknown) => void alerts.push(failure) }));
import { POST } from "@/app/api/enquiries/route";
import { sendToCrm, type CrmEnquiry } from "@/server/crm";
import { referenceFor, schoolToday } from "@/server/enquiry-request";
import { createLimiter, visitorAddress } from "@/server/rate-limit";
import { academicYears } from "@/lib/enquiry";

const ID = "6b0c2f0e-6f0a-4a55-9f0e-0d4b7a3c1e11";
const KEY = "test-key-not-real";
const typed = {
  submissionId: ID, parentName: " Sample Parent ", phone: "+91 90000 00001", email: "", childFirstName: "Sample", childLastName: "", dateOfBirth: "2023-06-15",
  program: "NURSERY", academicYear: academicYears(schoolToday()).suggested, visitDate: "", message: "Private message", consent: true, trap: "", elapsedMs: 60_000,
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const crm = vi.fn<typeof fetch>();
const printed: string[] = [];
let visitor = 0;

function post(change: object = {}, headers: Record<string, string> = {}) {
  return POST(new Request("http://school.test/api/enquiries", {
    method: "POST",
    headers: { host: "school.test", origin: "http://school.test", "content-type": "application/json", "x-forwarded-for": `10.0.0.${visitor}`, ...headers },
    body: JSON.stringify({ ...typed, ...change }),
  }));
}

beforeEach(() => {
  visitor++;
  printed.length = 0;
  alerts.length = 0;
  crm.mockReset();
  vi.stubGlobal("fetch", crm);
  vi.stubEnv("CRM_ENQUIRY_URL", "https://crm.test/api/integrations/website/enquiries");
  vi.stubEnv("CRM_ENQUIRY_KEY", KEY);
  for (const level of ["info", "error"] as const) vi.spyOn(console, level).mockImplementation((line) => void printed.push(String(line)));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("accepting an enquiry", () => {
  it("sends the agreed fields and key, and returns the reference", async () => {
    crm.mockResolvedValue(json(201, { ok: true }));
    const reply = await post();
    expect(reply.status).toBe(201);
    expect(await reply.json()).toEqual({ ok: true, reference: referenceFor(ID) });
    const [url, init] = crm.mock.calls[0]!;
    expect(String(url)).toBe("https://crm.test/api/integrations/website/enquiries");
    expect(init).toMatchObject({ redirect: "error", headers: { Authorization: `Bearer ${KEY}` } });
    expect(JSON.parse(String(init!.body))).toEqual({
      submissionId: ID, reference: referenceFor(ID), branchCode: "NLG", programme: "NURSERY", parentName: "Sample Parent", parentPhone: "+919000000001", parentEmail: null,
      childFirstName: "Sample", childLastName: "", childDateOfBirth: "2023-06-15", preferredAcademicYear: typed.academicYear, preferredVisitDate: null, message: "Private message", consent: true,
    });
  });
  it("keeps names, numbers, messages and the key out of logs", async () => {
    crm.mockResolvedValue(json(201, { ok: true }));
    await post();
    crm.mockResolvedValue(json(401, { ok: false }));
    await post();
    expect(printed).toHaveLength(2);
    expect(printed.join()).not.toMatch(/Sample|9000000001|Private|2023-06-15|10\.0\.0|test-key/);
    expect(JSON.parse(printed[1]!)).toMatchObject({ result: "refused", status: 401, alert: true });
    // Staff are alerted about the failure only, with nothing about the family.
    expect(alerts).toEqual([{ reference: referenceFor(ID), reason: "refused", at: expect.any(Date) }]);
  });
  it("gives the same readable reference for the same submission", () => {
    expect(referenceFor(ID)).toMatch(/^WEB-[0-9A-HJKMNP-TV-Z]{8}$/);
    expect(referenceFor(ID.toUpperCase())).toBe(referenceFor(ID));
  });
});

describe("turning requests away without contacting the CRM", () => {
  it.each([
    ["wrong details", { phone: "123" }, {}, 400],
    ["no consent", { consent: false }, {}, 400],
    ["a filled trap", { trap: "x" }, {}, 400],
    ["an instant submission", { elapsedMs: 200 }, {}, 400],
    ["a missing submission id", { submissionId: "1" }, {}, 400],
    ["a huge body", { message: "x".repeat(20_000) }, {}, 400],
    ["another website", {}, { origin: "https://evil.test" }, 403],
    ["no origin", {}, { origin: "" }, 403],
    ["a cross-site request", {}, { "sec-fetch-site": "cross-site" }, 403],
    ["a plain form post", {}, { "content-type": "text/plain" }, 415],
  ])("%s", async (_name, change, headers, status) => {
    const reply = await post(change, headers);
    expect(reply.status).toBe(status);
    expect((await reply.json()).ok).toBe(false);
    expect(crm).not.toHaveBeenCalled();
  });
  it("names the fields to correct", async () => expect(await (await post({ phone: "123" })).json()).toMatchObject({ fields: { phone: expect.any(String) } }));
  it("stops a visitor after ten tries, but not other visitors", async () => {
    crm.mockImplementation(async () => json(201, { ok: true }));
    for (let i = 0; i < 10; i++) expect((await post()).status).toBe(201);
    expect((await post()).status).toBe(429);
    visitor++;
    expect((await post()).status).toBe(201);
  });
  it.each([["", KEY], ["https://crm.test/x", ""], ["http://crm.test/x", KEY], ["not a url", KEY]])("has no safe connection: %j", async (url, key) => {
    vi.stubEnv("CRM_ENQUIRY_URL", url);
    vi.stubEnv("CRM_ENQUIRY_KEY", key);
    expect((await post()).status).toBe(503);
    expect(crm).not.toHaveBeenCalled();
  });
});

describe("retrying", () => {
  const enquiry = { submissionId: ID } as CrmEnquiry;
  const pause = vi.fn(async () => {});
  beforeEach(() => pause.mockClear());

  it("tries a temporary failure again with the same details", async () => {
    crm.mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(json(503, {})).mockResolvedValueOnce(json(200, { ok: true }));
    expect(await sendToCrm(enquiry, pause)).toEqual({ accepted: true, attempts: 3 });
    expect(new Set(crm.mock.calls.map(([, init]) => init!.body)).size).toBe(1);
    expect(pause.mock.calls).toEqual([[500], [1500]]);
  });
  it("gives up after three tries", async () => {
    crm.mockImplementation(async () => json(502, {}));
    expect(await sendToCrm(enquiry, pause)).toMatchObject({ accepted: false, attempts: 3, reason: "unavailable" });
  });
  it.each([400, 401, 404, 409])("does not repeat a %i refusal", async (status) => {
    crm.mockResolvedValue(json(status, { ok: true }));
    expect(await sendToCrm(enquiry, pause)).toEqual({ accepted: false, attempts: 1, reason: "refused", status });
  });
  it.each([["ok: false", () => json(200, { ok: false })], ["ok as text", () => json(200, { ok: "true" })], ["a web page", () => new Response("<h1>Hi</h1>")], ["202", () => json(202, { ok: true })]])(
    "does not accept %s", async (_name, reply) => {
      crm.mockImplementation(async () => reply());
      expect((await sendToCrm(enquiry, pause)).accepted).toBe(false);
    });
});

it("forgets old tries, and trusts only the address our proxy added", () => {
  const allow = createLimiter(1, 1_000, 2);
  expect([allow("a", 0), allow("a", 500), allow("a", 1_500)]).toEqual([true, false, true]);
  expect(visitorAddress(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }))).toBe("2.2.2.2");
});
it("uses the date in India", () => expect(schoolToday(new Date("2026-12-16T19:00:00Z"))).toBe("2026-12-17"));
