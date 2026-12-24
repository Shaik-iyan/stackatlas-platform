import { useRef } from "react";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import type { Team, TeamInput } from "../types/api";

type Props = {
  team?: Team;
  onSave: (input: TeamInput) => Promise<void>;
  onCancel?: () => void;
};

export function TeamForm({ team, onSave, onCancel }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const form = useFormSubmit(async (data) => {
    await onSave({
      name: String(data.get("name")).trim(),
      description: String(data.get("description")).trim() || null,
    });
    formRef.current?.reset();
  });

  return (
    <form ref={formRef} onSubmit={form.onSubmit} className="space-y-3">
      <Field label="Team name" name="name" type="text" maxLength={100} defaultValue={team?.name} required />
      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea
          name="description"
          rows={2}
          maxLength={1000}
          defaultValue={team?.description ?? ""}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
        />
      </label>
      {form.error && <p role="alert" className="text-sm text-red-400">{form.error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={form.pending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
        >
          {form.pending ? "Saving…" : team ? "Save changes" : "Create team"}
        </button>
        {onCancel && (
          <button
            type="button"
            disabled={form.pending}
            onClick={onCancel}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}