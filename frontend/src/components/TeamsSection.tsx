import { TeamCard } from "./TeamCard";
import { TeamForm } from "./TeamForm";
import { useCreateTeam, useTeams } from "../hooks/useTeams";
import { canManageOrganization } from "../lib/permissions";
import { getErrorMessage } from "../services/api";
import type { OrganizationRole } from "../types/api";

type Props = { organizationId: string; role: OrganizationRole };

export function TeamsSection({ organizationId, role }: Props) {
  const { data, isPending, isError, error, refetch } = useTeams(organizationId);
  const create = useCreateTeam(organizationId);
  const canManage = canManageOrganization(role);

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">Teams{data ? ` (${data.length})` : ""}</h2>

      {canManage && (
        <div className="mb-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <TeamForm onSave={(input) => create.mutateAsync(input)} />
        </div>
      )}

      {isPending && <p className="text-slate-400">Loading teams…</p>}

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

      {data?.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
          No teams yet.
        </p>
      )}

      {data && data.length > 0 && (
        <ul className="grid items-start gap-4 sm:grid-cols-2">
          {data.map((team) => (
            <TeamCard key={team.id} organizationId={organizationId} team={team} canManage={canManage} />
          ))}
        </ul>
      )}
    </section>
  );
}
