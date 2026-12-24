import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import * as teams from "../services/teamService";
import type { TeamInput, TeamRole } from "../types/api";

export const TEAMS_KEY = "teams";

export function useTeams(organizationId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [TEAMS_KEY, user?.id, organizationId],
    queryFn: () => teams.getTeams(organizationId),
    enabled: user !== null,
  });
}

export function useTeam(organizationId: string, teamId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [TEAMS_KEY, user?.id, organizationId, teamId],
    queryFn: () => teams.getTeam(organizationId, teamId),
    enabled: user !== null,
  });
}

// Every team write refreshes the list (counts) and any open team.
function useTeamMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: [TEAMS_KEY] }),
  });
}

export const useCreateTeam = (organizationId: string) =>
  useTeamMutation((input: TeamInput) => teams.createTeam(organizationId, input));

export const useUpdateTeam = (organizationId: string, teamId: string) =>
  useTeamMutation((input: TeamInput) =>
    teams.updateTeam(organizationId, teamId, input)
  );

export const useDeleteTeam = (organizationId: string) =>
  useTeamMutation((teamId: string) => teams.deleteTeam(organizationId, teamId));

export const useAddTeamMember = (organizationId: string, teamId: string) =>
  useTeamMutation((input: { userId: string; role: TeamRole }) =>
    teams.addTeamMember(organizationId, teamId, input)
  );

export const useUpdateTeamMemberRole = (organizationId: string, teamId: string) =>
  useTeamMutation(({ memberId, role }: { memberId: string; role: TeamRole }) =>
    teams.updateTeamMemberRole(organizationId, teamId, memberId, role)
  );

export const useRemoveTeamMember = (organizationId: string, teamId: string) =>
  useTeamMutation((memberId: string) =>
    teams.removeTeamMember(organizationId, teamId, memberId)
  );