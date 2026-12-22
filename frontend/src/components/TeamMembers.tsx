import { useRef } from "react";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useMembers } from "../hooks/useMembers";
import {
  useAddTeamMember,
  useRemoveTeamMember,
  useTeam,
  useUpdateTeamMemberRole,
} from "../hooks/useTeams";
import { getErrorMessage } from "../services/api";
import { TEAM_ROLES, type TeamRole } from "../types/api";

type Props = { organizationId: string; teamId: string; canManage: boolean };

const selectClass =
  "rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-50";

const roleOptions = TEAM_ROLES.map((role) => (
  <option key={role} value={role}>{role}</option>
));

export function TeamMembers({ organizationId, teamId, canManage }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const team = useTeam(organizationId, teamId);
  const orgMembers = useMembers(organizationId);
  const add = useAddTeamMember(organizationId, teamId);
  const update = useUpdateTeamMemberRole(organizationId, teamId);
  const remove = useRemoveTeamMember(organizationId, teamId);

  const form = useFormSubmit(async (data) => {
    update.reset();
    remove.reset();
    await add.mutateAsync({
      userId: String(data.get("userId")),
      role: String(data.get("role")) as TeamRole,
    });
    formRef.current?.reset();
  });

  if (team.isPending) return <p className="text-sm text-slate-400">Loading members…</p>;
  if (team.isError) {
    return <p role="alert" className="text-sm text-red-400">{getErrorMessage(team.error)}</p>;
  }

  const { members } = team.data;
  const inTeam = new Set(members.map((member) => member.userId));
  const available = orgMembers.data?.filter((m) => !inTeam.has(m.userId)) ?? [];
  const busy = update.isPending || remove.isPending;
  const error = update.error ?? remove.error ?? orgMembers.error;

  return (
    <div className="space-y-3">
      {members.length === 0 && <p className="text-sm text-slate-400">No members yet.</p>}

      <ul className="divide-y divide-slate-800">
        {members.map((member) => (
          <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{member.user.name}</p>
              <p className="truncate text-xs text-slate-500">{member.user.email}</p>
            </div>
            {canManage ? (
              <div className="flex items-center gap-3">
                <select
                  aria-label={`Team role for ${member.user.name}`}
                  value={member.role}
                  disabled={busy}
                  className={selectClass}
                  onChange={(event) => {
                    remove.reset();
                    update.mutate({ memberId: member.id, role: event.target.value as TeamRole });
                  }}
                >
                  {roleOptions}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`Remove ${member.user.name} from team`}
                  onClick={() => {
                    update.reset();
                    remove.mutate(member.id);
                  }}
                  className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-400">{member.role}</span>
            )}
          </li>
        ))}
      </ul>

      {canManage && available.length > 0 && (
        <form ref={formRef} onSubmit={form.onSubmit} className="flex flex-wrap items-center gap-2">
          <select name="userId" aria-label="Person to add" required className={`${selectClass} min-w-0 flex-1`}>
            {available.map((m) => (
              <option key={m.userId} value={m.userId}>{m.name} ({m.email})</option>
            ))}
          </select>
          <select name="role" aria-label="Team role" defaultValue="MEMBER" className={selectClass}>
            {roleOptions}
          </select>
          <button
            type="submit"
            disabled={form.pending}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
          >
            {form.pending ? "Adding…" : "Add"}
          </button>
        </form>
      )}

      {(form.error || error) && (
        <p role="alert" className="text-sm text-red-400">{form.error || getErrorMessage(error)}</p>
      )}
    </div>
  );
}