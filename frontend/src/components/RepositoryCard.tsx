import { useState } from "react";
import { RepositoryForm } from "./RepositoryForm";
import { useDeleteRepository, useUpdateRepository } from "../hooks/useRepositories";
import { getErrorMessage } from "../services/api";
import type { Repository } from "../types/api";

type Props = {
  organizationId: string;
  projectId: string;
  repository: Repository;
  canManage: boolean;
};
type Mode = "view" | "edit" | "delete";

export function RepositoryCard({ organizationId, projectId, repository, canManage }: Props) {
  const [mode, setMode] = useState<Mode>("view");
  const update = useUpdateRepository(organizationId, projectId, repository.id);
  const remove = useDeleteRepository(organizationId, projectId);

  if (mode === "edit") {
    return (
      <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <RepositoryForm
          repository={repository}
          onSave={async (input) => {
            await update.mutateAsync(input);
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      </li>
    );
  }

  return (
    <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold">
          <a href={repository.url} target="_blank" rel="noreferrer" className="hover:text-indigo-300">
            {repository.name}
          </a>
        </h3>
        <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-xs font-medium capitalize text-slate-300">
          {repository.provider.toLowerCase()}
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        {repository.fullName} · {repository.defaultBranch}
      </p>
      {repository.description && (
        <p className="mt-3 text-sm text-slate-400">{repository.description}</p>
      )}

      {canManage && mode === "view" && (
        <div className="mt-3 flex gap-4 text-sm">
          <button type="button" onClick={() => setMode("edit")} className="text-slate-300 hover:text-white">
            Edit
          </button>
          <button type="button" onClick={() => setMode("delete")} className="text-red-400 hover:text-red-300">
            Delete
          </button>
        </div>
      )}

      {canManage && mode === "delete" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-slate-300">Remove {repository.name} from this project?</span>
          <button
            type="button"
            disabled={remove.isPending}
            onClick={() => remove.mutate(repository.id)}
            className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold hover:bg-red-500 disabled:opacity-50"
          >
            {remove.isPending ? "Removing…" : "Yes, remove"}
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
    </li>
  );
}
