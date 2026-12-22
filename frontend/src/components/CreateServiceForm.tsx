import { useRef } from "react";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useCreateService } from "../hooks/useServices";
import { SERVICE_TYPES, type ServiceType } from "../types/api";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500";

export function CreateServiceForm({
  organizationId,
  projectId,
}: {
  organizationId: string;
  projectId: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const create = useCreateService(organizationId, projectId);

  const form = useFormSubmit(async (data) => {
    const description = String(data.get("description") ?? "").trim();
    await create.mutateAsync({
      name: String(data.get("name")).trim(),
      type: String(data.get("type")) as ServiceType,
      description: description || undefined,
    });
    formRef.current?.reset();
  });

  return (
    <form
      ref={formRef}
      onSubmit={form.onSubmit}
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <h2 className="font-semibold">New service</h2>
      <Field label="Name" name="name" type="text" maxLength={100} pattern=".*\\S.*" title="Enter at least one non-space character." required />
      <label className="block text-sm text-slate-300">
        Type
        <select name="type" defaultValue="MICROSERVICE" className={inputClass}>
          {SERVICE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.replace("_", " ").toLowerCase()}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea name="description" rows={3} maxLength={1000} className={inputClass} />
      </label>
      {form.error && (
        <p role="alert" className="text-sm text-red-400">{form.error}</p>
      )}
      <button
        type="submit"
        disabled={form.pending}
        className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {form.pending ? "Creating…" : "Create service"}
      </button>
    </form>
  );
}