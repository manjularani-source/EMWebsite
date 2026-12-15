// A pretend CRM for tests and local trials. It follows the proposed endpoint in docs/phase-0/05-database-api-mapping.md,
// keeps everything in memory and has no connection to the real CRM.
//
// Put one of these in the form's message to choose how it behaves:
//   [down]        always fails             [busy-once]   fails once, then works
//   [lost-reply]  saves, but the first reply never arrives
//   [refuse]      rejects the details      [not-ok]      replies 200 without confirming
import { createServer } from "node:http";

const port = Number(process.env.STAND_IN_PORT ?? 3102);
const key = process.env.CRM_ENQUIRY_KEY;
if (!key) throw new Error("Set CRM_ENQUIRY_KEY first.");

const saved = new Map(); // submissionId -> enquiry
const tries = new Map(); // submissionId -> number of requests

createServer(async (req, res) => {
  const reply = (status, body) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  if (req.method === "GET" && req.url === "/health") return reply(200, { ok: true });
  // Test helper: what was received for one parent name.
  if (req.method === "GET" && req.url.startsWith("/received?parent=")) {
    const parent = decodeURIComponent(req.url.split("=")[1]);
    return reply(200, [...saved.values()].filter((e) => e.parentName === parent).map((e) => ({ ...e, requests: tries.get(e.submissionId) })));
  }
  if (req.method !== "POST" || req.url !== "/api/integrations/website/enquiries") return reply(404, { ok: false });
  if (req.headers.authorization !== `Bearer ${key}`) return reply(401, { ok: false });

  let text = "";
  for await (const chunk of req) text += chunk;
  const enquiry = JSON.parse(text);
  const attempt = (tries.get(enquiry.submissionId) ?? 0) + 1;
  tries.set(enquiry.submissionId, attempt);
  const asked = (word) => enquiry.message?.includes(`[${word}]`);

  if (asked("down") || (asked("busy-once") && attempt === 1)) return reply(503, { ok: false });
  if (asked("refuse")) return reply(400, { ok: false });
  if (asked("not-ok")) return reply(200, { ok: false });
  const repeat = saved.has(enquiry.submissionId);
  if (!repeat) saved.set(enquiry.submissionId, enquiry);
  if (asked("lost-reply") && attempt === 1) return req.socket.destroy();
  return reply(repeat ? 200 : 201, { ok: true });
}).listen(port, "127.0.0.1", () => console.log(`Stand-in CRM on http://127.0.0.1:${port}`));
