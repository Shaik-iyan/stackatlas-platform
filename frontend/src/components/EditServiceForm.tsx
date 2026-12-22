import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useUpdateService } from "../hooks/useServices";
import { SERVICE_TYPES, type Service, type ServiceType } from "../types/api";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500";

type Props = {
  organizationId: string;
  projectId: string;
  service: Service;
  onClose: () => void;
};

export function EditServiceForm({ organizationId, projectId, service, onClose }: Props) {
  const update = useUpdateService(organizationId, projectId);

  const form = useFormSubmit(async (data) => {
    await update.mutateAsync({
      serviceId: service.id,
      name: String(data.get("name")).trim(),
      type: String(data.get("type")) as ServiceType,
      description: String(data.get("description") ?? "").trim(),
    });
    onClose();
  });

  return (
    <form onSubmit={form.onSubmit} aria-label={`Edit ${service.name}`} className="space-y-3">
      <Field
        label="Name"
        name="name"
        type="text"
        defaultValue={service.name}
        maxLength={100}
        required
        autoFocus
      />
      <label className="block text-sm text-slate-300">
        Type
        <select name="type" defaultValue={service.type} className={inputClass}>
          {SERVICE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.replace("_", " ").toLowerCase()}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea
          name="description"
          rows={3}
          maxLength={1000}
          defaultValue={service.description ?? ""}
          className={inputClass}
        />
      </label>
      {form.error && (
        <p role="alert" className="text-sm text-red-400">{form.error}</p>
      )}
      <div className="flex gap-3 text-sm">
        <button
          type="submit"
          disabled={form.pending}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold hover:bg-indigo-500 disabled:opacity-50"
        >
          {form.pending ? "Saving…" : "Save changes"}
        </button>
        <button
          type="button"
          disabled={form.pending}
          onClick={onClose}
          className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}