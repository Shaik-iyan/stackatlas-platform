import api from "./api";
import type { AssignableRole, OrganizationMember } from "../types/api";

const base = (organizationId: string) =>
  `/api/organizations/${organizationId}/members`;

export const getMembers = async (
  organizationId: string
): Promise<OrganizationMember[]> => {
  const { data } = await api.get<{ members: OrganizationMember[] }>(
    base(organizationId)
  );
  return data.members;
};

export const addMember = async (
  organizationId: string,
  input: { email: string; role: AssignableRole }
): Promise<void> => {
  await api.post(base(organizationId), input);
};

export const updateMemberRole = async (
  organizationId: string,
  memberId: string,
  role: AssignableRole
): Promise<void> => {
  await api.patch(`${base(organizationId)}/${memberId}`, { role });
};

export const removeMember = async (
  organizationId: string,
  memberId: string
): Promise<void> => {
  await api.delete(`${base(organizationId)}/${memberId}`);
};