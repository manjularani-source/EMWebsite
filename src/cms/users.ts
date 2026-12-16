import { APIError, type CollectionConfig, type PayloadRequest } from "payload";
import { isOwner, ownerField, ownerOnly, ROLES } from "./access";

const MIN_PASSWORD = 12;

const otherOwners = async (req: PayloadRequest, id: number | string) =>
  (await req.payload.count({ collection: "users", where: { and: [{ role: { equals: "owner" } }, { id: { not_equals: id } }] }, req })).totalDocs;

/** Website content accounts. Separate from CRM accounts: neither opens the other. */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Person", plural: "People" },
  auth: {
    tokenExpiration: 8 * 60 * 60,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: { sameSite: "Lax", secure: process.env.SITE_URL?.startsWith("https://") ?? false },
  },
  admin: { hideAPIURL: true, useAsTitle: "name", defaultColumns: ["name", "email", "role"], group: "Settings" },
  access: {
    create: ownerOnly,
    delete: ownerOnly,
    unlock: ownerOnly,
    read: ({ req }) => isOwner(req.user) || (req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) => isOwner(req.user) || (req.user ? { id: { equals: req.user.id } } : false),
  },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 100 },
    {
      name: "role", type: "select", required: true, options: ROLES, saveToJWT: true,
      // Nobody is signed in when the first account is made, and that account is always the owner.
      defaultValue: ({ user }: { user?: unknown }) => (user ? "contributor" : "owner"),
      access: { create: ownerField, update: ownerField },
    },
  ],
  hooks: {
    beforeOperation: [({ args, operation }) => {
      // No email service is connected, and the reset link would otherwise be written to the server log.
      if (operation === "forgotPassword") throw new APIError("Please ask the website owner to set a new password for you.", 400, null, true);
      const password = (args as { data?: { password?: unknown } }).data?.password;
      if (["create", "update", "updateByID", "resetPassword"].includes(operation) && typeof password === "string" && password && password.length < MIN_PASSWORD) {
        throw new APIError(`Please use a password of at least ${MIN_PASSWORD} characters.`, 400, null, true);
      }
      return args;
    }],
    beforeChange: [async ({ data, operation, originalDoc, req }) => {
      if (operation === "create") {
        if ((await req.payload.count({ collection: "users", req })).totalDocs > 0) return data;
        // Whoever creates the first account owns the site, so on a live server this must be switched on on purpose.
        if (process.env.NODE_ENV === "production" && process.env.ALLOW_FIRST_OWNER !== "true") {
          throw new APIError("Creating the first account is switched off on this server.", 403, null, true);
        }
        return { ...data, role: "owner" };
      }
      if (originalDoc?.role === "owner" && data.role && data.role !== "owner" && !(await otherOwners(req, originalDoc.id))) {
        throw new APIError("The website needs at least one owner.", 400, null, true);
      }
      return data;
    }],
    beforeDelete: [async ({ id, req }) => {
      if (!(await otherOwners(req, id))) throw new APIError("The website needs at least one owner.", 400, null, true);
    }],
  },
};
