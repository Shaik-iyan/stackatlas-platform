import { useQuery,useQueryClient,useMutation } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { getRepositories } from "../services/repositoryService";
import {type RepositoryInput} from "../types/api";
import { createRepository } from "../services/repositoryService";

const KEY = "repositories";

export function useRepositories(organizationId: string, projectId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId, projectId],
    queryFn: () => getRepositories(organizationId, projectId),
    enabled: user !== null,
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