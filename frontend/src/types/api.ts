export type OrganizationRole = "OWNER" | "ADMIN" | "DEVELOPER" | "VIEWER";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
};

export type OrganizationWithRole = Organization & { role: OrganizationRole };

export type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
};

export type OrganizationDetail = Organization & { projects: Project[] };