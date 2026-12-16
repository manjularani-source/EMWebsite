import config from "@payload-config";
import { draftMode } from "next/headers";
import { getPayload } from "payload";

/** Opened by the Preview button in /admin. Works only for signed-in staff, and only leads to this website's pages. */
export async function GET(request: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (!user) return new Response("Please sign in at /admin first.", { status: 401 });
  const path = new URL(request.url).searchParams.get("path") ?? "/";
  (await draftMode()).enable();
  return new Response(null, { status: 307, headers: { Location: /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/.test(path) ? path : "/" } });
}
