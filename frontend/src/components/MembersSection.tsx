import { RoleBadge } from "./RoleBadge";
import { useAuth } from "../context/AuthContext";
import { useMembers } from "../hooks/useMembers";
import { getErrorMessage } from "../services/api";

export function MembersSection({ organizationId }: { organizationId: string }) {
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch } = useMembers(organizationId);

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">
        Members{data ? ` (${data.length})` : ""}
      </h2>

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
            <li key={member.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {member.name}
                  {member.userId === user?.id && (
                    <span className="ml-2 text-xs text-slate-500">(you)</span>
                  )}
                </p>
                <p className="truncate text-sm text-slate-500">{member.email}</p>
              </div>
              <RoleBadge role={member.role} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}