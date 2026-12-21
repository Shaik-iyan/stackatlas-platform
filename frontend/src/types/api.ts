export type OrganizationRole = "OWNER" | "ADMIN" | "DEVELOPER" | "VIEWER";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
};

export type OrganizationWithRole = Organization & { role: OrganizationRole };