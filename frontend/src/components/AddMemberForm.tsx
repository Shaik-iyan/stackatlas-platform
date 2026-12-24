import { useRef } from "react";
import { Field } from "./AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useAddMember } from "../hooks/useMembers";
import { ASSIGNABLE_ROLES, type AssignableRole } from "../types/api";

export function AddMemberForm({ organizationId }: { organizationId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const add = useAddMember(organizationId);

  const form = useFormSubmit(async (data) => {
    await add.mutateAsync({
      email: String(data.get("email")).trim(),
      role: String(data.get("role")) as AssignableRole,
    });
    formRef.current?.reset();
  });

  return (
    <form
      ref={formRef}
      onSubmit={form.onSubmit}
      className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
    >
      <div className="min-w-56 flex-1">
        <Field label="Email of a registered user" name="email" type="email" required />
      </div>
      <label className="block text-sm text-slate-300">
        Role
        <select
          name="role"
          defaultValue="DEVELOPER"
          className="mt-1 block rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
        >
          {ASSIGNABLE_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={form.pending}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
      >
        {form.pending ? "Adding…" : "Add member"}
      </button>
      {form.error && (
        <p role="alert" className="w-full text-sm text-red-400">{form.error}</p>
      )}
    </form>
  );
}