import { createTransport } from "nodemailer";

// No "server-only" import here, so that `npm run alert:test` can use it. Only server code may import this file.

export type Mail = { subject: string; text: string };

/** Sends to the addresses in ALERT_EMAIL_TO. Returns false when email is not set up. Throws when sending fails. */
export async function sendMail(mail: Mail): Promise<boolean> {
  const { ALERT_EMAIL_TO: to, SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!to || !host || !user || !pass) return false;
  const port = Number(SMTP_PORT || 465);
  const local = host === "127.0.0.1";
  const transport = createTransport({
    host, port, auth: { user, pass },
    secure: port === 465, requireTLS: !local, // the password never travels unencrypted
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
  });
  try {
    const { rejected } = await transport.sendMail({ from: { name: "ExtraMile website", address: user }, to, ...mail });
    if (rejected.length) throw new Error("An address was refused");
    return true;
  } finally {
    transport.close();
  }
}
