import { useRef, useState } from "react";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { parseRepositoryUrl } from "../lib/repositoryUrl";
import type { Repository, RepositoryInput } from "../types/api";

type Props = {
  repository?: Repository;
  onSave: (input: Partial<RepositoryInput>) => Promise<unknown>;
  onCancel?: () => void;
};

export function RepositoryForm({ repository, onSave, onCancel }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [urlError, setUrlError] = useState("");

  const form = useFormSubmit(async (data) => {
    const url = String(data.get("url") ?? "").trim();
    // An unchanged URL is left alone, so saved names are never overwritten.
    const urlChanged = url !== repository?.url;
    const parsed = urlChanged ? parseRepositoryUrl(url) : null;

    if (urlChanged && !parsed) {
      setUrlError("Enter a valid repository URL, such as https://github.com/owner/repo");
      return;
    }

    setUrlError("");
    await onSave({
      ...parsed,
      defaultBranch: String(data.get("defaultBranch") ?? "").trim() || "main",
      description: String(data.get("description") ?? "").trim() || null,
    });
    formRef.current?.reset();
  });

  return (
    <form
      ref={formRef}
      onSubmit={form.onSubmit}
      className="space-y-3"
    >
      <h3 className="font-semibold">{repository ? "Edit repository" : "Add repository"}</h3>

      <Field
        label="Repository URL"
        name="url"
        type="url"
        placeholder="https://github.com/owner/repo"
        defaultValue={repository?.url}
        required
      />
      {urlError && (
        <p role="alert" className="text-sm text-red-400">
          {urlError}
        </p>
      )}

      <Field
        label="Default branch"
        name="defaultBranch"
        type="text"
        defaultValue={repository?.defaultBranch ?? "main"}
        maxLength={255}
      />

      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea
          name="description"
          rows={2}
          maxLength={1000}
          defaultValue={repository?.description ?? ""}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
        />
      </label>

      {form.error && (
        <p role="alert" className="text-sm text-red-400">
          {form.error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={form.pending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {form.pending ? "Saving…" : repository ? "Save changes" : "Add repository"}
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
