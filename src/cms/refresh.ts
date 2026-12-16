import { revalidatePath } from "next/cache";

/** Rebuilds the public pages on their next visit. Setup scripts run outside the website, so they skip it. */
export function refreshSite({ req }: { req: { context?: Record<string, unknown> } }) {
  if (req.context?.setup) return;
  revalidatePath("/(site)", "layout");
  revalidatePath("/sitemap.xml");
}
