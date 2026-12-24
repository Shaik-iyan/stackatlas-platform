import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "../context/useAuth";
import { createService, getService, getServices, deleteService, updateService } from "../services/projectService";
import type { ServiceQuery, ServiceType } from "../types/api";

const KEY = "services";
// Keep detail data separate from the paginated service list.
const DETAIL_KEY = "service";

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

export function useService(organizationId: string, projectId: string, serviceId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [DETAIL_KEY, user?.id, organizationId, projectId, serviceId],
    queryFn: () => getService(organizationId, projectId, serviceId),
    enabled: user !== null && organizationId !== "" && projectId !== "" && serviceId !== "",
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

export function useUpdateService(organizationId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      serviceId,
      ...input
    }: {
      serviceId: string;
      name: string;
      type: ServiceType;
      description: string;
    }) => updateService(organizationId, projectId, serviceId, input),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [KEY] }),
        queryClient.invalidateQueries({ queryKey: [DETAIL_KEY] }),
      ]),
  });
}