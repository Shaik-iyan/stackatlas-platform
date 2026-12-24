import { AddMemberForm } from "./AddMemberForm";
import { MemberRow } from "./MemberRow";
import { useAuth } from "../context/AuthContext";
import { useMembers } from "../hooks/useMembers";
import { canManageOrganization } from "../lib/permissions";
import { getErrorMessage } from "../services/api";
import type { OrganizationRole } from "../types/api";

type Props = {
  organizationId: string;
  role: OrganizationRole;
};

export function MembersSection({ organizationId, role }: Props) {
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch } = useMembers(organizationId);
  const canManage = canManageOrganization(role);

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">
        Members{data ? ` (${data.length})` : ""}
      </h2>

      {canManage && <AddMemberForm organizationId={organizationId} />}

      {isPending && <p className="text-slate-400">Loading members…</p>}

      {isError && (
        <div role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-5">
          <p className="text-red-300">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 rounded-lg border border-red-800 px-3 py-1.5 text-sm hover:bg-red-950"
          >
            Try again
          </button>
        </div>
      )}

      {data && (
        <ul className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/60">
          {data.map((member) => (
            <MemberRow
              key={member.id}
              organizationId={organizationId}
              member={member}
              isSelf={member.userId === user?.id}
              // Mirrors the backend rules: the OWNER is protected, and an
              // ADMIN cannot change or remove another ADMIN.
              canModify={
                canManage &&
                member.role !== "OWNER" &&
                !(role === "ADMIN" && member.role === "ADMIN")
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}