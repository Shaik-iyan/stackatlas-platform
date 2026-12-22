import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { createService, getServices, deleteService, } from "../services/projectService";
import type { ServiceQuery, ServiceType } from "../types/api";

const KEY = "services";

export function useServices(    
  organizationId: string,
  projectId: string,
  query: ServiceQuery
) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId, projectId, query],
    queryFn: () => getServices(organizationId, projectId, query),
    enabled: user !== null,
    placeholderData: keepPreviousData,
  });
}

export function useCreateService(organizationId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string; type: ServiceType; description?: string }) =>
      createService(organizationId, projectId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}
export function useDeleteService(organizationId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (serviceId: string) =>
      deleteService(organizationId, projectId, serviceId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}