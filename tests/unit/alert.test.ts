import { createServer, type Server } from "node:net";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { alertMail, createAlerter } from "@/server/alert";
import { sendMail, type Mail } from "@/server/mail";

const failure = (reference: string) => ({ reference, reason: "unavailable", at: new Date("2026-12-16T05:00:00Z") });
const HALF_HOUR = 30 * 60_000;

describe("alert timing", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

  it("sends the first at once, then groups the rest", async () => {
    const send = vi.fn<(m: Mail) => Promise<boolean>>().mockResolvedValue(true);
    const alert = createAlerter(send);
    alert(failure("WEB-A"));
    await tick();
    expect(send).toHaveBeenCalledTimes(1);
    for (const r of ["WEB-B", "WEB-C"]) alert(failure(r));
    await tick(HALF_HOUR - 1000);
    expect(send).toHaveBeenCalledTimes(1);
    await tick(1000);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]![0].text).toMatch(/WEB-B[\s\S]*WEB-C/);
    await tick(HALF_HOUR * 3);
    expect(send).toHaveBeenCalledTimes(2);
    alert(failure("WEB-D"));
    await tick();
    expect(send).toHaveBeenCalledTimes(3);
  });

  it("keeps failures and tries again when the email cannot be sent", async () => {
    const send = vi.fn<(m: Mail) => Promise<boolean>>().mockRejectedValueOnce(new Error("down")).mockResolvedValue(true);
    const results: string[] = [];
    const alert = createAlerter(send, (r) => results.push(r));
    alert(failure("WEB-A"));
    await tick(HALF_HOUR);
    expect(results).toEqual(["failed", "sent"]);
    expect(send.mock.calls[1]![0].text).toContain("WEB-A");
  });
});

it("uses Indian time in the email", () => expect(alertMail([failure("WEB-A")]).text).toMatch(/10:30/));

describe("sending", () => {
  let server: Server;
  let received = "";
  beforeEach(async () => {
    received = "";
    // The smallest mail server that accepts a message. It keeps it in memory and delivers nothing.
    server = createServer((socket) => {
      let body = false;
      socket.write("220 test\r\n");
      socket.on("data", (data) => {
        const text = data.toString();
        received += text;
        if (body) { if (text.endsWith("\r\n.\r\n")) { body = false; socket.write("250 ok\r\n"); } return; }
        if (/^EHLO/i.test(text)) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
        else if (/^AUTH/i.test(text)) socket.write("235 ok\r\n");
        else if (/^DATA/i.test(text)) { body = true; socket.write("354 go\r\n"); }
        else if (/^QUIT/i.test(text)) socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      });
      socket.on("error", () => {});
    });
    await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
    vi.stubEnv("ALERT_EMAIL_TO", "one@example.test, two@example.test");
    vi.stubEnv("SMTP_HOST", "127.0.0.1");
    vi.stubEnv("SMTP_PORT", String((server.address() as AddressInfo).port));
    vi.stubEnv("SMTP_USER", "website@example.test");
    vi.stubEnv("SMTP_PASS", "not-a-real-password");
  });
  afterEach(async () => { vi.unstubAllEnvs(); await new Promise((done) => server.close(done)); });

  it("reaches every address", async () => {
    expect(await sendMail(alertMail([failure("WEB-TEST")]))).toBe(true);
    expect(received).toContain("RCPT TO:<one@example.test>");
    expect(received).toContain("RCPT TO:<two@example.test>");
    expect(received).toContain("WEB-TEST");
  });
  it("does nothing until it is set up", async () => {
    vi.stubEnv("SMTP_PASS", "");
    expect(await sendMail(alertMail([failure("WEB-TEST")]))).toBe(false);
    expect(received).toBe("");
  });
});
