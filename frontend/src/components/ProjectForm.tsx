import { useRef } from "react";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import type { Project, ProjectInput } from "../types/api";

type Props = {
  project?: Project;
  onSave: (input: ProjectInput) => Promise<void>;
  onCancel?: () => void;
};

export function ProjectForm({ project, onSave, onCancel }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const form = useFormSubmit(async (data) => {
    await onSave({
      name: String(data.get("name") ?? "").trim(),
      description: String(data.get("description") ?? "").trim() || null,
    });
    formRef.current?.reset();
  });

  return (
    <form ref={formRef} onSubmit={form.onSubmit} className="space-y-3">
      <Field
        label="Project name"
        name="name"
        type="text"
        maxLength={100}
        defaultValue={project?.name ?? ""}
        required
      />
      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea
          name="description"
          rows={3}
          maxLength={1000}
          defaultValue={project?.description ?? ""}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
        />
      </label>
      {form.error && (
        <p role="alert" className="text-sm text-red-400">{form.error}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={form.pending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {form.pending ? "Saving…" : project ? "Save changes" : "Create project"}
        </button>
        {onCancel && (
          <button
            type="button"
            disabled={form.pending}
            onClick={onCancel}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}