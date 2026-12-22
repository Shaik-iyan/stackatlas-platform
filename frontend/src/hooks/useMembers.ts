import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { getMembers } from "../services/memberService";

const KEY = "members";

export function useMembers(organizationId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: [KEY, user?.id, organizationId],
    queryFn: () => getMembers(organizationId),
    enabled: user !== null,
  });
}