import api from "./api";
import type { Repository,RepositoryInput } from "../types/api";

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
export const createRepository = async (
  organizationId: string,
  projectId: string,
  input: RepositoryInput
): Promise<Repository> => {
  const { data } = await api.post<{ repository: Repository }>(
    base(organizationId, projectId),
    input
  );
  return data.repository;
};
export const updateRepository = async (
  organizationId: string,
  projectId: string,
  repositoryId: string,
  input: Partial<RepositoryInput>
): Promise<Repository> => {
  const { data } = await api.patch<{ repository: Repository }>(
    `${base(organizationId, projectId)}/${repositoryId}`,
    input
  );
  return data.repository;
};

export const deleteRepository = async (
  organizationId: string,
  projectId: string,
  repositoryId: string
): Promise<void> => {
  await api.delete(`${base(organizationId, projectId)}/${repositoryId}`);
};