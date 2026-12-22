import { useRef } from "react";
import { Link } from "react-router";
import { Field } from "../components/AuthForm";
import { RoleBadge } from "../components/RoleBadge";
import { useAuth } from "../context/AuthContext";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useCreateOrganization, useOrganizations } from "../hooks/useOrganizations";
import { getErrorMessage } from "../services/api";

function CreateOrganizationForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const create = useCreateOrganization();

  const form = useFormSubmit(async (data) => {
    await create.mutateAsync(String(data.get("name")).trim());
    formRef.current?.reset();
  });

  return (
    <form
      ref={formRef}
      onSubmit={form.onSubmit}
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <h2 className="font-semibold">New organization</h2>
      <Field label="Name" name="name" type="text" maxLength={100} pattern=".*\\S.*" title="Enter at least one non-space character." required />
      {form.error && (
        <p role="alert" className="text-sm text-red-400">{form.error}</p>
      )}
      <button
        type="submit"
        disabled={form.pending}
        className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {form.pending ? "Creating…" : "Create organization"}
      </button>
    </form>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const { data: organizations, isPending, isError, error, refetch } = useOrganizations();

  return (
    <>
      <div>
        <p className="text-sm text-indigo-400">Welcome back, {user?.name}</p>
        <h1 className="mt-1 text-2xl font-bold">Your organizations</h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section aria-live="polite">
          {isPending && <p className="text-slate-400">Loading organizations…</p>}

          {isError && (
            <div role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-5">
              <p className="text-red-300">{getErrorMessage(error)}</p>
              <button
                onClick={() => void refetch()}
                className="mt-3 rounded-lg border border-red-800 px-3 py-1.5 text-sm hover:bg-red-950"
              >
                Try again
              </button>
            </div>
          )}

          {organizations?.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
              You aren't in any organization yet. Create your first one.
            </p>
          )}

          {organizations && organizations.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {organizations.map((org) => (
                <li
                  key={org.id}
                  className="relative rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-600"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold">
                      <Link
                        to={`/orgs/${org.id}`}
                        className="after:absolute after:inset-0 hover:text-indigo-300"
                      >
                        {org.name}
                      </Link>
                    </h2>
                    <RoleBadge role={org.role} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{org.slug}</p>
                  <p className="mt-4 text-xs text-slate-500">
                    Created {new Date(org.createdAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside>
          <CreateOrganizationForm />
        </aside>
      </div>
    </>
  );
}