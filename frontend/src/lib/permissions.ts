import type { OrganizationRole } from "../types/api";

export const canManageOrganization = (role: OrganizationRole | undefined) =>
  role === "OWNER" || role === "ADMIN";

export const canDeleteOrganization = (role: OrganizationRole | undefined) =>
  role === "OWNER";