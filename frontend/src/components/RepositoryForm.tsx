<<<<<<< HEAD
import { useRef, useState } from "react";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useCreateRepository } from "../hooks/useRepositories";
import { parseRepositoryUrl } from "../lib/repositoryUrl";

type Props = {
  organizationId: string;
  projectId: string;
};

export function AddRepositoryForm({ organizationId, projectId }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [urlError, setUrlError] = useState("");
  const create = useCreateRepository(organizationId, projectId);
  const urlChanged = url !== repository?.url;
const parsed = urlChanged ? parseRepositoryUrl(url) : null;
// show an error if a changed URL can't be parsed, then:
await onSave({ ...parsed, defaultBranch, description });

  const form = useFormSubmit(async (data) => {
    const repository = parseRepositoryUrl(String(data.get("url") ?? ""));

    if (!repository) {
      setUrlError("Enter a valid repository URL, such as https://github.com/owner/repo");
      return;
    }

    setUrlError("");
    await create.mutateAsync({
      ...repository,
      defaultBranch: String(data.get("defaultBranch") ?? "").trim() || "main",
      description: String(data.get("description") ?? "").trim() || null,
    });

    formRef.current?.reset();
  });

  return (
    <form
      ref={formRef}
      onSubmit={form.onSubmit}
      className="mb-6 space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <h3 className="font-semibold">Add repository</h3>

      <Field
        label="Repository URL"
        name="url"
        type="url"
        placeholder="https://github.com/owner/repo"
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
        defaultValue="main"
        maxLength={255}
      />

      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea
          name="description"
          rows={2}
          maxLength={1000}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
        />
      </label>

      {form.error && (
        <p role="alert" className="text-sm text-red-400">
          {form.error}
        </p>
      )}

      <button
        type="submit"
        disabled={form.pending}
        className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {form.pending ? "Adding…" : "Add repository"}
      </button>
    </form>
  );
}
=======
// Keep the legacy import path working while the implementation lives in AddRepositoryForm.
export { AddRepositoryForm } from "./AddRepositoryForm";
>>>>>>> a168f1f4edb61fbfe26f04682b4854d4bce7e95c
