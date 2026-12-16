import { ValidationError, type CollectionBeforeChangeHook } from "payload";

/** Publishing rules that need the whole entry. They run on every save, including bulk edits and restored versions. */
export const publishProblem = (collection: string, entry: Record<string, unknown>) => {
  if (entry._status !== "published") return null;
  if (collection === "media" && entry.identifiableChild !== "no" && !(entry.identifiableChild === "yes" && entry.parentPermission === true)) {
    return { path: "parentPermission", message: "This photo cannot be published until the parents' written permission is on file." };
  }
  if (collection === "testimonials" && entry.permissionOnFile !== true) {
    return { path: "permissionOnFile", message: "This testimonial cannot be published until the parent has agreed." };
  }
  if (collection === "videos" && entry.permissionOnFile !== true) {
    return { path: "permissionOnFile", message: "This video cannot be published until this is confirmed." };
  }
  if (collection === "team" && entry.permissionOnFile !== true) {
    return { path: "permissionOnFile", message: "This person cannot be published until they have agreed." };
  }
  if (collection === "events") {
    const missing = ((entry.videos ?? []) as { permissionOnFile?: boolean | null }[]).findIndex((v) => v.permissionOnFile !== true);
    if (missing >= 0) return { path: `videos.${missing}.permissionOnFile`, message: "This video cannot be published until this is confirmed." };
  }
  return null;
};

export const checkPublishing: CollectionBeforeChangeHook = ({ collection, data, originalDoc, req }) => {
  const problem = publishProblem(collection.slug, { ...originalDoc, ...data });
  if (problem) throw new ValidationError({ collection: collection.slug, errors: [problem], req }, req.t);
  return data;
};
