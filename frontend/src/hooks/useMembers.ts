import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import {
  addMember,
  getMembers,
  removeMember,
  updateMemberRole,
} from "../services/memberService";
import type { AssignableRole } from "../types/api";

const KEY = "members";

export function useMembers(organizationId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId],
    queryFn: () => getMembers(organizationId),
    enabled: user !== null,
  });
}

function useRefreshMembers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: [KEY] });
}

export function useAddMember(organizationId: string) {
  const refresh = useRefreshMembers();

  return useMutation({
    mutationFn: (input: { email: string; role: AssignableRole }) =>
      addMember(organizationId, input),
    onSettled: refresh,
  });
}

export function useUpdateMemberRole(organizationId: string) {
  const refresh = useRefreshMembers();

  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: AssignableRole }) =>
      updateMemberRole(organizationId, memberId, role),
    onSettled: refresh,
  });
}

export function useRemoveMember(organizationId: string) {
  const refresh = useRefreshMembers();

  return useMutation({
    mutationFn: (memberId: string) => removeMember(organizationId, memberId),
    onSettled: refresh,
  });
}