import "server-only";

/** Body of POST /api/integrations/website/enquiries. See docs/phase-0/05-database-api-mapping.md. */
export type CrmEnquiry = {
  submissionId: string;
  reference: string;
  branchCode: "NLG";
  programme: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string | null;
  childFirstName: string;
  childLastName: string;
  childDateOfBirth: string;
  preferredAcademicYear: string;
  preferredVisitDate: string | null;
  message: string | null;
  consent: true;
};

export type CrmResult =
  | { accepted: true; attempts: number }
  | { accepted: false; attempts: number; reason: "not_connected" | "refused" | "unavailable"; status?: number };

const TIMEOUT_MS = 4_000;
const PAUSES_MS = [500, 1_500];
const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** The address and key, or null when the CRM is not set up or the address would send details unencrypted. */
function connection() {
  const { CRM_ENQUIRY_URL: address, CRM_ENQUIRY_KEY: key } = process.env;
  if (!address || !key || !URL.canParse(address)) return null;
  const url = new URL(address);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  return url.protocol === "https:" || (url.protocol === "http:" && local) ? { url, key } : null;
}

/**
 * Sends one enquiry. Temporary failures are tried up to three times with the same submissionId, which the
 * CRM uses to avoid a duplicate. Only a 200 or 201 whose body says {"ok": true} counts as accepted.
 */
export async function sendToCrm(enquiry: CrmEnquiry, pause = sleep): Promise<CrmResult> {
  const crm = connection();
  if (!crm) return { accepted: false, attempts: 0, reason: "not_connected" };

  let status: number | undefined;
  for (let attempts = 1; ; attempts++) {
    status = undefined;
    try {
      const reply = await fetch(crm.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${crm.key}`, "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: "error", // never pass the key or a family's details on to another address
        cache: "no-store",
      });
      status = reply.status;
      if (status === 200 || status === 201) {
        const body: unknown = await reply.json();
        if (typeof body === "object" && body !== null && "ok" in body && body.ok === true) return { accepted: true, attempts };
      } else if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
        return { accepted: false, attempts, reason: "refused", status };
      }
    } catch {
      // No connection, a timeout or an unreadable reply. The CRM may have saved it, so trying again is safe and useful.
    }
    const wait = PAUSES_MS[attempts - 1];
    if (wait === undefined) return { accepted: false, attempts, reason: "unavailable", status };
    await pause(wait);
  }
}
