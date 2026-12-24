import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/useAuth";
import {
  createOrganization,
  createProject,
  deleteOrganization,
  deleteProject,
  getOrganization,
  getOrganizations,
  updateOrganization,
  updateProject,
} from "../services/organizationService";
import type { OrganizationWithRole, ProjectInput } from "../types/api";

const KEY = "organizations";

export function useOrganizations() {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id],
    queryFn: getOrganizations,
    enabled: user !== null,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useOrganization(organizationId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId],
    queryFn: () => getOrganization(organizationId),
    enabled: user !== null && organizationId !== "",
  });
}

export function useCreateProject(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string; description?: string }) =>
      createProject(organizationId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateProject(organizationId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProjectInput) =>
      updateProject(organizationId, projectId, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteProject(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => deleteProject(organizationId, projectId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateOrganization(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => updateOrganization(organizationId, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteOrganization(organizationId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: () => deleteOrganization(organizationId),
    onSuccess: () =>
      queryClient.setQueryData<OrganizationWithRole[]>([KEY, user?.id], (list) =>
        list?.filter((org) => org.id !== organizationId)
      ),
  });
}
