import type { CollectionConfig } from "payload";
import { adminOnlyField, isAdmin, isAdminOrSelf, isPanelUser } from "../access";
import { auditChange, auditDelete } from "./audit";

const isProd = process.env.NODE_ENV === "production";

export const Users: CollectionConfig = {
  slug: "users",
  admin: { useAsTitle: "email", group: "Security" },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 2 * 60 * 60,
    cookies: { secure: isProd, sameSite: "Lax" },
  },
  access: {
    // Only staff (admins, editors, recruiters) may open the admin panel.
    admin: ({ req }) => isPanelUser(req.user),
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    unlock: isAdmin,
  },
  hooks: {
    beforeChange: [
      // The very first account created through /admin becomes the administrator.
      async ({ data, operation, req }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true, req });
          if (totalDocs === 0) data.roles = ["admin"];
        }
        return data;
      },
    ],
    afterChange: [auditChange],
    afterDelete: [auditDelete],
  },
  fields: [
    {
      name: "roles",
      type: "select",
      hasMany: true,
      required: true,
      defaultValue: ["editor"],
      saveToJWT: true,
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
        { label: "Recruiter (job postings only)", value: "recruiter" },
      ],
      admin: { description: "Admin: everything. Editor: all website content. Recruiter: only Jobs (Careers), for HR." },
      access: { create: adminOnlyField, update: adminOnlyField },
    },
  ],
};
