import type { Access, FieldAccess } from "payload";

/**
 * admin: everything, including users, security settings and deletions. editor: all website content.
 * recruiter: only the job postings (collection "jobs"), for HR; the rest of the admin panel is hidden from them.
 */
export type Role = "admin" | "editor" | "recruiter";

const hasRole = (user: unknown, role: Role): boolean => {
  const roles = (user as { roles?: unknown } | null)?.roles;
  return Array.isArray(roles) && roles.includes(role);
};

/** Admins manage users, security settings and deletions. */
export const isAdmin: Access = ({ req }) => hasRole(req.user, "admin");

/** Admins and editors may change content. */
export const isStaff: Access = ({ req }) => hasRole(req.user, "admin") || hasRole(req.user, "editor");

/** Admins, editors and recruiters may change job postings. */
export const canManageJobs: Access = ({ req }) => ["admin", "editor", "recruiter"].some((r) => hasRole(req.user, r as Role));

/** May open the admin panel at all. */
export const isPanelUser = (user: unknown): boolean => ["admin", "editor", "recruiter"].some((r) => hasRole(user, r as Role));

/**
 * For `admin.hidden`: hides a collection from a person who is only a recruiter. Its published content stays public as
 * before; this only keeps the admin panel to the job postings for them.
 */
export const hiddenFromRecruiters = ({ user }: { user: unknown }): boolean =>
  hasRole(user, "recruiter") && !hasRole(user, "admin") && !hasRole(user, "editor");

/** Admins see every user; everyone else only sees their own record. */
export const isAdminOrSelf: Access = ({ req }) => {
  if (hasRole(req.user, "admin")) return true;
  // People only: an MCP key is also a signed-in principal, and its id must not match a user's id.
  if (req.user?.collection === "users") return { id: { equals: req.user.id } };
  return false;
};

export const publicRead: Access = () => true;
/** Staff read everything; everyone else only what has been published (collections with drafts). */
export const publishedOrStaff: Access = ({ req }) =>
  hasRole(req.user, "admin") || hasRole(req.user, "editor") || { _status: { equals: "published" } };
/** Job postings: people who manage jobs read drafts too; everyone else only published ones. */
export const publishedOrJobStaff: Access = (args) => canManageJobs(args) || { _status: { equals: "published" } };
export const nobody: Access = () => false;

/** Field-level: only admins may set roles. */
export const adminOnlyField: FieldAccess = ({ req }) => hasRole(req.user, "admin");
