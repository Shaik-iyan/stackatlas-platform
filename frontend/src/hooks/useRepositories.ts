import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { getRepositories } from "../services/repositoryService";

const KEY = "repositories";

export function useRepositories(organizationId: string, projectId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId, projectId],
    queryFn: () => getRepositories(organizationId, projectId),
    enabled: user !== null,
  });
}