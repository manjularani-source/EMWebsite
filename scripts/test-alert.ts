// Sends one test email to the alert addresses: `npm run alert:test`
import { sendMail } from "../src/server/mail";

try {
  const sent = await sendMail({ subject: "Website: test alert", text: "This is a test. Alerts about website enquiries that do not reach the CRM will arrive like this." });
  console.log(sent ? "Test email sent. Check both inboxes, including spam." : "Email is not set up yet. Fill in ALERT_EMAIL_TO and the SMTP lines in .env.local.");
  process.exit(sent ? 0 : 1);
} catch (error) {
  const code = (error as { code?: string }).code;
  console.log(code === "EAUTH" ? "The email account refused the password. Gmail needs an app password, not the normal one." : `The email could not be sent (${code ?? "unknown reason"}).`);
  process.exit(1);
}
