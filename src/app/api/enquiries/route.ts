import { createAlerter } from "@/server/alert";
import { sendToCrm } from "@/server/crm";
import { isSameOrigin, readEnquiry } from "@/server/enquiry-request";
import { createLimiter, visitorAddress } from "@/server/rate-limit";

const allow = createLimiter(10, 10 * 60_000);

const refuse = (status: number, error: string, extra: object = {}) =>
  Response.json({ ok: false, error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

/** One line per result. Never log names, numbers, messages, addresses or the key. */
function log(result: string, details: object = {}, alert = false) {
  console[alert ? "error" : "info"](JSON.stringify({ at: new Date().toISOString(), event: "enquiry", result, alert, ...details }));
}

const alertStaff = createAlerter(undefined, (result) => console[result === "sent" ? "info" : "error"](JSON.stringify({ at: new Date().toISOString(), event: "alert_email", result })));

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return refuse(403, "not_allowed");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return refuse(415, "unreadable");
  if (!allow(visitorAddress(request.headers))) {
    log("rate_limited");
    return refuse(429, "too_many");
  }

  const reading = await readEnquiry(request);
  if (reading.kind === "invalid") return refuse(400, "invalid", { fields: reading.fields });
  if (reading.kind !== "ok") {
    // Say it failed rather than pretending it worked: a real parent caught by mistake can then call instead.
    log(reading.kind);
    return refuse(400, "not_accepted");
  }

  const { reference } = reading.enquiry;
  const started = Date.now();
  const result = await sendToCrm(reading.enquiry);
  const details = { reference, attempts: result.attempts, ms: Date.now() - started };
  if (!result.accepted) {
    log(result.reason, { ...details, status: result.status }, true);
    alertStaff({ reference, reason: result.reason, at: new Date() }); // not awaited: the parent should not wait for an email
    return refuse(503, "not_confirmed");
  }
  log("accepted", details);
  return Response.json({ ok: true, reference }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
