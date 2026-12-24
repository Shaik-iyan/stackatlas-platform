import { RepositoryCard } from "./RepositoryCard";
import { RepositoryForm } from "./RepositoryForm";
import { useCreateRepository, useRepositories } from "../hooks/useRepositories";
import { getErrorMessage } from "../services/api";
import type { RepositoryInput } from "../types/api";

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
  const create = useCreateRepository(organizationId, projectId);

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">Repositories</h2>

      {canManage && (
        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <RepositoryForm onSave={(input) => create.mutateAsync(input as RepositoryInput)} />
        </div>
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
              <RepositoryCard
                key={repository.id}
                organizationId={organizationId}
                projectId={projectId}
                repository={repository}
                canManage={canManage}
              />
            ))}
          </ul>
        ))}
    </section>
  );
}
