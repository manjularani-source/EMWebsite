import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { mobileDigits, validate, type Enquiry, type Errors } from "@/lib/enquiry";
import type { CrmEnquiry } from "./crm";

const MAX_BYTES = 16_384;
/** Nobody fills in both steps this quickly. */
const MIN_FILL_MS = 3_000;

const text = z.string().max(1_000);
const shape = z.object({
  submissionId: z.uuid(),
  parentName: text, phone: text, email: text, childFirstName: text, childLastName: text, dateOfBirth: text,
  program: text, academicYear: text, visitDate: text, message: text,
  consent: z.boolean(),
  trap: text,
  elapsedMs: z.number(),
});

export type Reading =
  | { kind: "ok"; enquiry: CrmEnquiry }
  | { kind: "invalid"; fields: Errors }
  | { kind: "spam" }
  | { kind: "unreadable" };

/** Today's date at the school, wherever the server runs. */
export const schoolToday = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);

/** Always the same reference for the same submission, so a retry shows the one the CRM already holds. */
export function referenceFor(submissionId: string) {
  const letters = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // no I, L, O or U, which are easy to misread
  const hash = createHash("sha256").update(submissionId.toLowerCase()).digest();
  return `WEB-${Array.from(hash.subarray(0, 8), (b) => letters[b % 32]).join("")}`;
}

/** Only our own pages may post: blocks other sites from submitting through a visitor's browser. */
export function isSameOrigin(headers: Headers) {
  const origin = headers.get("origin");
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  return !!origin && URL.canParse(origin) && new URL(origin).host === headers.get("host");
}

async function readLimited(request: Request) {
  if (!request.body) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function readEnquiry(request: Request): Promise<Reading> {
  let data: unknown;
  try {
    data = JSON.parse((await readLimited(request)) ?? "");
  } catch {
    return { kind: "unreadable" };
  }
  const parsed = shape.safeParse(data);
  if (!parsed.success) return { kind: "unreadable" };
  const { submissionId, trap, elapsedMs, ...rest } = parsed.data;
  if (trap || elapsedMs < MIN_FILL_MS) return { kind: "spam" };

  const values: Enquiry = rest;
  const fields = validate(values, schoolToday());
  if (Object.keys(fields).length) return { kind: "invalid", fields };

  const id = submissionId.toLowerCase();
  return {
    kind: "ok",
    enquiry: {
      submissionId: id,
      reference: referenceFor(id),
      branchCode: "NLG",
      programme: values.program,
      parentName: values.parentName.trim(),
      parentPhone: `+91${mobileDigits(values.phone)}`,
      parentEmail: values.email.trim() || null,
      childFirstName: values.childFirstName.trim(),
      childLastName: values.childLastName.trim(),
      childDateOfBirth: values.dateOfBirth,
      preferredAcademicYear: values.academicYear,
      preferredVisitDate: values.visitDate || null,
      message: values.message.trim() || null,
      consent: true,
    },
  };
}
