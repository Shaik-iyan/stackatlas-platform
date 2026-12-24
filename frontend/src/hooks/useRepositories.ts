import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import {
  createRepository,
  getRepositories,
  updateRepository,
  deleteRepository
} from "../services/repositoryService";
import type { RepositoryInput } from "../types/api";

const KEY = "repositories";

export function useRepositories(organizationId: string, projectId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId, projectId],
    queryFn: () => getRepositories(organizationId, projectId),
    enabled: user !== null && organizationId !== "" && projectId !== "",
  });
}

export function useCreateRepository(organizationId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RepositoryInput) =>
      createRepository(organizationId, projectId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}


export function useUpdateRepository(organizationId: string, projectId: string, repositoryId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<RepositoryInput>) =>
      updateRepository(organizationId, projectId, repositoryId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteRepository(organizationId: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (repositoryId: string) =>
      deleteRepository(organizationId, projectId, repositoryId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}