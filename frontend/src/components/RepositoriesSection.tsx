import { AddRepositoryForm } from "./AddRepositoryForm";
import { useRepositories } from "../hooks/useRepositories";
import { getErrorMessage } from "../services/api";

type Props = {
  organizationId: string;
  projectId: string;
  canManage: boolean;
};

export function RepositoriesSection({
  organizationId,
  projectId,
  canManage,
}: Props) {
  const { data, isPending, isError, error, refetch } = useRepositories(
    organizationId,
    projectId
  );

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">Repositories</h2>

      {canManage && (
        <AddRepositoryForm
          organizationId={organizationId}
          projectId={projectId}
        />
      )}

      {isPending && <p className="text-slate-400">Loading repositories…</p>}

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

      {data &&
        (data.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
            No repositories yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {data.map((repository) => (
              <li
                key={repository.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">
                    <a
                      href={repository.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-indigo-300"
                    >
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
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}
