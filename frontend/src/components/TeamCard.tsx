import { useState } from "react";
import { TeamForm } from "./TeamForm";
import { TeamMembers } from "./TeamMembers";
import { useDeleteTeam, useUpdateTeam } from "../hooks/useTeams";
import { getErrorMessage } from "../services/api";
import type { TeamSummary } from "../types/api";

type Props = { organizationId: string; team: TeamSummary; canManage: boolean };
type Mode = "view" | "edit" | "delete";

export function TeamCard({ organizationId, team, canManage }: Props) {
  const [mode, setMode] = useState<Mode>("view");
  const [open, setOpen] = useState(false);
  const update = useUpdateTeam(organizationId, team.id);
  const remove = useDeleteTeam(organizationId);
  const count = team._count.members;

  return (
    <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      {mode === "edit" ? (
        <TeamForm
          team={team}
          onSave={async (input) => {
            await update.mutateAsync(input);
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      ) : (
        <>
          <h3 className="font-semibold">{team.name}</h3>
          {team.description && <p className="mt-1 text-sm text-slate-400">{team.description}</p>}
        </>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="text-indigo-400 hover:text-indigo-300"
        >
          {open ? "Hide" : "Show"} members ({count})
        </button>

        {canManage && mode === "view" && (
          <>
            <button type="button" onClick={() => setMode("edit")} className="text-slate-300 hover:text-white">
              Edit
            </button>
            <button type="button" onClick={() => setMode("delete")} className="text-red-400 hover:text-red-300">
              Delete
            </button>
          </>
        )}
      </div>

      {mode === "delete" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-slate-300">Delete {team.name}? This cannot be undone.</span>
          <button
            type="button"
            disabled={remove.isPending}
            onClick={() => remove.mutate(team.id)}
            className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold hover:bg-red-500 disabled:opacity-50"
          >
            {remove.isPending ? "Deleting…" : "Yes, delete"}
          </button>
          <button
            type="button"
            autoFocus
            disabled={remove.isPending}
            onClick={() => {
              remove.reset();
              setMode("view");
            }}
            className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800"
          >
            Cancel
          </button>
          {remove.isError && (
            <p role="alert" className="w-full text-red-400">{getErrorMessage(remove.error)}</p>
          )}
        </div>
      )}

      {open && (
        <div className="mt-4 border-t border-slate-800 pt-4">
          <TeamMembers organizationId={organizationId} teamId={team.id} canManage={canManage} />
        </div>
      )}
    </li>
  );
}