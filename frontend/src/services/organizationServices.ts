import api from "./api";
import type { Organization, OrganizationWithRole } from "../types/api";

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