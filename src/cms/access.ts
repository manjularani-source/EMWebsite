import { APIError, type Access, type CollectionConfig, type FieldAccess, type GlobalConfig } from "payload";
import { refreshSite } from "./refresh";
import { checkPublishing } from "./rules";

/** Owner: everything. Editor: all content. Contributor: drafts and uploads only. */
export const ROLES = [
  { label: "Owner: everything, including people", value: "owner" },
  { label: "Editor: creates and publishes content", value: "editor" },
  { label: "Contributor: drafts and uploads, cannot publish", value: "contributor" },
];

type MaybeUser = { role?: string | null } | null | undefined;
export const isOwner = (user: unknown) => (user as MaybeUser)?.role === "owner";
export const canPublish = (user: unknown) => ["owner", "editor"].includes((user as MaybeUser)?.role ?? "");
const isContributor = (user: unknown) => (user as MaybeUser)?.role === "contributor";

export const ownerOnly: Access = ({ req }) => isOwner(req.user);
export const ownerField: FieldAccess = ({ req }) => isOwner(req.user);
const staff: Access = ({ req }) => Boolean(req.user);
const publisher: Access = ({ req }) => canPublish(req.user);
/** Visitors only ever see published content. */
const published: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });
/** Also hides the Publish button from contributors. */
const save: Access = ({ req, data }) => canPublish(req.user) || (isContributor(req.user) && data?._status !== "published");

/**
 * Payload lets a save without the draft flag overwrite the live version, even when its status says "draft".
 * So contributors may only make saves that are flagged as drafts, and may not restore old versions.
 */
function contributorsDraftOnly({ args, operation, req }: { args: any; operation: string; req: { user?: unknown } }) {
  if (!isContributor(req.user)) return args;
  const writes = ["create", "update", "updateByID", "restoreVersion"].includes(operation);
  const isDraft = args.draft === true && args.data?._status !== "published" && !args.publishAllLocales && !args.unpublishAllLocales;
  if (writes && (operation === "restoreVersion" || !isDraft)) {
    throw new APIError("Contributors can save drafts only. Please ask an editor to publish this.", 403, null, true);
  }
  return args;
}

const versions = { drafts: true, maxPerDoc: 25 } as const;

export const publishable = (c: CollectionConfig): CollectionConfig => ({
  ...c,
  admin: { ...c.admin, hideAPIURL: true },
  access: { read: published, readVersions: staff, create: save, update: save, delete: publisher },
  versions,
  hooks: { beforeOperation: [contributorsDraftOnly as never], beforeChange: [checkPublishing], afterChange: [refreshSite], afterDelete: [refreshSite] },
});

export const publishableGlobal = (g: GlobalConfig): GlobalConfig => ({
  ...g,
  admin: { ...g.admin, hideAPIURL: true },
  access: { read: published, readVersions: staff, update: save },
  versions: { drafts: true, max: 25 },
  hooks: { beforeOperation: [contributorsDraftOnly as never], afterChange: [refreshSite] },
});
