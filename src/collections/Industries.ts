import type { CollectionConfig } from "payload";
import { hiddenFromRecruiters, isAdmin, isStaff, publicRead } from "../access";
import { auditChange, auditDelete } from "./audit";
import { revalidateSite, revalidateSiteAfterDelete } from "./revalidate";

export const Industries: CollectionConfig = {
  slug: "industries",
  admin: {
    hidden: hiddenFromRecruiters,
    useAsTitle: "name",
    description: "Industry names in the menus. Changes here only affect the header and footer menus. The pages themselves (/industries/...) are not read from here, so a new entry links to a missing page and a changed name or slug does not change the page. Only an administrator can add entries.",
  },
  defaultSort: "createdAt",
  access: { read: publicRead, create: isAdmin, update: isStaff, delete: isAdmin },
  versions: { maxPerDoc: 25 },
  hooks: { afterChange: [revalidateSite, auditChange], afterDelete: [revalidateSiteAfterDelete, auditDelete] },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "slug", type: "text", required: true, unique: true, index: true },
  ],
};
