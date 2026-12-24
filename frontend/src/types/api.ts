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

export type OrganizationDetail = Organization & { projects: Project[] };\n\nexport type ProjectInput = { name: string; description: string | null };

export const SERVICE_TYPES = [
  "API",
  "WEB_APP",
  "WORKER",
  "DATABASE",
  "MICROSERVICE",
  "OTHER",
] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export type Service = {
  id: string;
  name: string;
  slug: string;
  type: ServiceType;
  description: string | null;
  projectId: string;
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  currentPage: number;
  limit: number;
  totalServices: number;
  totalPages: number;
};

export type ServicesPage = { services: Service[]; pagination: Pagination };

export type ServiceQuery = {
  page: number;
  limit: number;
  search?: string;
  type?: ServiceType;
  sortBy: "name" | "createdAt" | "updatedAt";
  order: "asc" | "desc";
};

export type RepositoryProvider = "GITHUB" | "GITLAB" | "BITBUCKET" | "OTHER";

export type Repository = {
  id: string;
  name: string;
  fullName: string;
  url: string;
  provider: RepositoryProvider;
  description: string | null;
  defaultBranch: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
};

export type OrganizationMember = {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: OrganizationRole;
  joinedAt: string;
};

export const ASSIGNABLE_ROLES = ["ADMIN", "DEVELOPER", "VIEWER"] as const;
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

export const TEAM_ROLES = ["LEAD", "MEMBER"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export type Team = {
  id: string;
  name: string;
  description: string | null;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
};

export type TeamSummary = Team & { _count: { members: number } };

export type TeamMember = {
  id: string;
  userId: string;
  role: TeamRole;
  joinedAt: string;
  user: { id: string; name: string; email: string };
};

export type TeamDetail = TeamSummary & { members: TeamMember[] };

export type TeamInput = { name: string; description: string | null };

export type RepositoryInput = Pick<
  Repository,
  "name" | "fullName" | "url" | "provider" | "defaultBranch" | "description"
>;