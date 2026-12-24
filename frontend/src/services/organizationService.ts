import api from "./api";
import type {
  Organization,
  OrganizationDetail,
  OrganizationRole,
  OrganizationWithRole,
  Project,
  ProjectInput,
} from "../types/api";

export const getOrganizations = async (): Promise<OrganizationWithRole[]> => {
  const { data } = await api.get<{ organizations: OrganizationWithRole[] }>(
    "/api/organizations"
  );
  return data.organizations;
};

export const createOrganization = async (name: string): Promise<Organization> => {
  const { data } = await api.post<{ organization: Organization }>(
    "/api/organizations",
    { name }
  );
  return data.organization;
};

export const getOrganization = async (
  organizationId: string
): Promise<{ organization: OrganizationDetail; role: OrganizationRole }> => {
  const { data } = await api.get<{
    organization: OrganizationDetail;
    role: OrganizationRole;
  }>(`/api/organizations/${organizationId}`);
  return { organization: data.organization, role: data.role };
};

export const createProject = async (
  organizationId: string,
  input: { name: string; description?: string }
): Promise<Project> => {
  const { data } = await api.post<{ project: Project }>(
    `/api/organizations/${organizationId}/projects`,
    input
  );
  return data.project;
};

export const updateProject = async (
  organizationId: string,
  projectId: string,
  input: ProjectInput
): Promise<Project> => {
  const { data } = await api.patch<{ project: Project }>(
    `/api/organizations/${organizationId}/projects/${projectId}`,
    input
  );
  return data.project;
};

export const deleteProject = async (
  organizationId: string,
  projectId: string
): Promise<void> => {
  await api.delete(`/api/organizations/${organizationId}/projects/${projectId}`);
};

export const updateOrganization = async (
  organizationId: string,
  name: string
): Promise<void> => {
  await api.patch(`/api/organizations/${organizationId}`, { name });
};

export const deleteOrganization = async (organizationId: string): Promise<void> => {
  await api.delete(`/api/organizations/${organizationId}`);
};
