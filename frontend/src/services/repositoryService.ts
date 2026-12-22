import api from "./api";
import type { Repository } from "../types/api";

const base = (organizationId: string, projectId: string) =>
  `/api/organizations/${organizationId}/projects/${projectId}/repositories`;

export const getRepositories = async (
  organizationId: string,
  projectId: string
): Promise<Repository[]> => {
  const { data } = await api.get<{ repositories: Repository[] }>(
    base(organizationId, projectId)
  );
  return data.repositories;
};