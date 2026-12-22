import api from "./api";
import type { OrganizationMember } from "../types/api";

export const getMembers = async (
  organizationId: string
): Promise<OrganizationMember[]> => {
  const { data } = await api.get<{ members: OrganizationMember[] }>(
    `/api/organizations/${organizationId}/members`
  );
  return data.members;
};