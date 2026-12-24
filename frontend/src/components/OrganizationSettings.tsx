import { useState } from "react";
import { useNavigate } from "react-router";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useDeleteOrganization, useUpdateOrganization } from "../hooks/useOrganizations";
import { canDeleteOrganization } from "../lib/permissions";
import type { OrganizationRole } from "../types/api";

type Props = { organizationId: string; name: string; role: OrganizationRole };
type Mode = "view" | "rename" | "delete";

const cancelClass =
  "rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50";

export function OrganizationSettings({ organizationId, name, role }: Props) {
  const [mode, setMode] = useState<Mode>("view");
  const [confirmation, setConfirmation] = useState("");
  const navigate = useNavigate();
  const update = useUpdateOrganization(organizationId);
  const remove = useDeleteOrganization(organizationId);

  const rename = useFormSubmit(async (data) => {
    const nextName = String(data.get("name") ?? "").trim();
    if (!nextName) throw new Error("Organization name is required.");
    await update.mutateAsync(nextName);
    setMode("view");
  });

  const destroy = useFormSubmit(async () => {
    await remove.mutateAsync();
    navigate("/dashboard", { replace: true });
  });

  const close = () => {
    setConfirmation("");
    setMode("view");
  };

  if (mode === "view") {
    return (
      <div className="mt-3 flex gap-4 text-sm">
        <button type="button" onClick={() => setMode("rename")} className="text-slate-300 hover:text-white">
          Rename
        </button>
        {canDeleteOrganization(role) && (
          <button type="button" onClick={() => setMode("delete")} className="text-red-400 hover:text-red-300">
            Delete organization
          </button>
        )}
      </div>
    );
  }

  const form = mode === "rename" ? rename : destroy;

  return (
    <form
      key={mode}
      onSubmit={form.onSubmit}
      className="mt-4 max-w-md space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
    >
      {mode === "rename" ? (
        <Field label="Organization name" name="name" type="text" maxLength={100} defaultValue={name} required />
      ) : (
        <>
          <p className="text-sm text-slate-300">
            This permanently deletes the organization with all its projects,
            services, teams and memberships.
          </p>
          <Field
            label={`Type "${name}" to confirm`}
            type="text"
            autoComplete="off"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </>
      )}

      {form.error && <p role="alert" className="text-sm text-red-400">{form.error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={form.pending || (mode === "delete" && confirmation !== name)}
          className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
            mode === "delete" ? "bg-red-600 hover:bg-red-500" : "bg-indigo-600 hover:bg-indigo-500"
          }`}
        >
          {mode === "rename"
            ? form.pending ? "Saving…" : "Save name"
            : form.pending ? "Deleting…" : "Delete organization"}
        </button>
        <button type="button" disabled={form.pending} onClick={close} className={cancelClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
