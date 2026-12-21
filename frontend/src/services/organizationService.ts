import api from "./api";
import type { Organization,  OrganizationDetail,
  OrganizationRole,OrganizationWithRole,
  Project, } from "../types/api";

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