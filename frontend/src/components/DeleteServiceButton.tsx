import { useState } from "react";
import { useDeleteService } from "../hooks/useServices";
import { getErrorMessage } from "../services/api";
import type { Service } from "../types/api";

type Props = {
  organizationId: string;
  projectId: string;
  service: Service;
  onDeleted?: () => void;
};

export function DeleteServiceButton({ organizationId, projectId, service, onDeleted }: Props) {
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteService(organizationId, projectId);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${service.name}`}
        className="mt-4 text-sm text-red-400 hover:text-red-300"
      >
        Delete
      </button>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
      <span className="text-slate-300">Delete {service.name}? This cannot be undone.</span>
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() => remove.mutate(service.id, { onSuccess: onDeleted })}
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
          setConfirming(false);
        }}
        className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-50"
      >
        Cancel
      </button>
      {remove.isError && (
        <p role="alert" className="w-full text-red-400">{getErrorMessage(remove.error)}</p>
      )}
    </div>
  );
}