import "server-only";
import { sendMail, type Mail } from "./mail";

export type Failure = { reference: string; reason: string; at: Date };

const WINDOW_MS = 30 * 60_000;
const MAX_WAITING = 200;
const REASONS: Record<string, string> = {
  not_connected: "the website is not connected to the CRM",
  refused: "the CRM refused it",
  unavailable: "the CRM did not confirm it",
};
const clock = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

/** Holds references and times only. Family details must never be emailed. */
export function alertMail(failures: Failure[]): Mail {
  const many = failures.length > 1;
  return {
    subject: many ? `Website: ${failures.length} enquiries may not have reached the CRM` : "Website: an enquiry may not have reached the CRM",
    text: [
      many ? "These website enquiries were not confirmed by the CRM:" : "A website enquiry was not confirmed by the CRM:",
      "",
      ...failures.map((f) => `- ${f.reference}, ${clock.format(f.at)}: ${REASONS[f.reason] ?? "not confirmed"}`),
      "",
      "What to do:",
      "1. Check that the CRM is working.",
      "2. Open My Day and look for a new website enquiry from about that time. Its timeline shows this reference if it arrived after all.",
      "3. If it is not there, the website has no copy. The parent was asked to try again or call, so watch for calls.",
      "",
      "Names and phone numbers are left out of this email to protect families.",
    ].join("\n"),
  };
}

/**
 * The first failure is emailed at once. Later ones wait and go together, at most one email per window,
 * so a long outage cannot flood the inbox. If sending fails, they are tried again in the next window.
 */
export function createAlerter(send: (mail: Mail) => Promise<boolean> = sendMail, report: (result: string) => void = () => {}) {
  let waiting: Failure[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function flush(): Promise<void> {
    timer = undefined;
    if (!waiting.length) return;
    const batch = waiting;
    waiting = [];
    timer = setTimeout(() => void flush(), WINDOW_MS);
    timer.unref?.();
    try {
      report((await send(alertMail(batch))) ? "sent" : "not_set_up");
    } catch {
      // The mail server's own message may contain addresses, so it is not logged.
      report("failed");
      waiting = [...batch, ...waiting].slice(-MAX_WAITING);
    }
  }

  return (failure: Failure) => {
    waiting = [...waiting, failure].slice(-MAX_WAITING);
    if (!timer) void flush();
  };
}
