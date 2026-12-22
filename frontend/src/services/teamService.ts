import api from "./api";
import type { TeamDetail, TeamInput, TeamRole, TeamSummary } from "../types/api";

const base = (organizationId: string) =>
  `/api/organizations/${organizationId}/teams`;

export const getTeams = async (organizationId: string): Promise<TeamSummary[]> => {
  const { data } = await api.get<{ teams: TeamSummary[] }>(base(organizationId));
  return data.teams;
};

export const getTeam = async (
  organizationId: string,
  teamId: string
): Promise<TeamDetail> => {
  const { data } = await api.get<{ team: TeamDetail }>(
    `${base(organizationId)}/${teamId}`
  );
  return data.team;
};

export const createTeam = async (
  organizationId: string,
  input: TeamInput
): Promise<void> => {
  await api.post(base(organizationId), input);
};

export const updateTeam = async (
  organizationId: string,
  teamId: string,
  input: TeamInput
): Promise<void> => {
  await api.patch(`${base(organizationId)}/${teamId}`, input);
};

export const deleteTeam = async (
  organizationId: string,
  teamId: string
): Promise<void> => {
  await api.delete(`${base(organizationId)}/${teamId}`);
};

export const addTeamMember = async (
  organizationId: string,
  teamId: string,
  input: { userId: string; role: TeamRole }
): Promise<void> => {
  await api.post(`${base(organizationId)}/${teamId}/members`, input);
};

export const updateTeamMemberRole = async (
  organizationId: string,
  teamId: string,
  memberId: string,
  role: TeamRole
): Promise<void> => {
  await api.patch(`${base(organizationId)}/${teamId}/members/${memberId}`, { role });
};

export const removeTeamMember = async (
  organizationId: string,
  teamId: string,
  memberId: string
): Promise<void> => {
  await api.delete(`${base(organizationId)}/${teamId}/members/${memberId}`);
};