import { useRef } from "react";
import { Link, useParams } from "react-router";
import { Field } from "../components/AuthForm";
import { RoleBadge } from "../components/RoleBadge";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useCreateProject, useOrganization } from "../hooks/useOrganizations";
import { canManageOrganization } from "../lib/permissions";
import { getErrorMessage } from "../services/api";
import { MembersSection } from "../components/MembersSection";
import { TeamsSection } from "../components/TeamsSection";

function CreateProjectForm({ organizationId }: { organizationId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const create = useCreateProject(organizationId);

  const form = useFormSubmit(async (data) => {
    const description = String(data.get("description") ?? "").trim();
    await create.mutateAsync({
      name: String(data.get("name")).trim(),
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
      <h2 className="font-semibold">New project</h2>
      <Field label="Name" name="name" type="text" maxLength={100} required />
      <label className="block text-sm text-slate-300">
        Description (optional)
        <textarea
          name="description"
          rows={3}
          maxLength={1000}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
        />
      </label>
      {form.error && (
        <p role="alert" className="text-sm text-red-400">{form.error}</p>
      )}
      <button
        type="submit"
        disabled={form.pending}
        className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {form.pending ? "Creating…" : "Create project"}
      </button>
    </form>
  );
}

export function OrganizationPage() {
  const { organizationId = "" } = useParams();
  const { data, isPending, isError, error } = useOrganization(organizationId);

  if (isPending) return <p className="text-slate-400">Loading organization…</p>;

  if (isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-5">
        <p className="text-red-300">{getErrorMessage(error)}</p>
        <Link to="/dashboard" className="mt-3 inline-block text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to organizations
        </Link>
      </div>
    );
  }

  const { organization, role } = data;
  const canManage = canManageOrganization(role);

  return (
    <>
      <Link to="/dashboard" className="text-sm text-slate-400 hover:text-white">
        ← Organizations
      </Link>

      <div className="mt-3 flex items-center gap-3">
        <h1 className="text-2xl font-bold">{organization.name}</h1>
        <RoleBadge role={role} />
      </div>
      <p className="mt-1 text-sm text-slate-500">{organization.slug}</p>

      <div className={`mt-8 grid gap-8 ${canManage ? "lg:grid-cols-[1fr_20rem]" : ""}`}>
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Projects ({organization.projects.length})
          </h2>

          {organization.projects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
              No projects yet.{canManage ? " Create the first one." : ""}
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {organization.projects.map((project) => (
                <li
  key={project.id}
  className="relative rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-600"
>
  <h3 className="font-semibold">
    <Link
      to={`/orgs/${organization.id}/projects/${project.id}`}
      className="after:absolute after:inset-0 hover:text-indigo-300"
    >
      {project.name}
    </Link>
  </h3>
  <p className="mt-1 text-sm text-slate-500">{project.slug}</p>
  {project.description && (
    <p className="mt-3 text-sm text-slate-400">{project.description}</p>
  )}
  <p className="mt-4 text-xs text-slate-500">
    Created {new Date(project.createdAt).toLocaleDateString()}
  </p>
</li>
              ))}
            </ul>
          )}
        </section>

        {canManage && (
          <aside>
            <CreateProjectForm organizationId={organization.id} />
             <MembersSection organizationId={organization.id} role={role} />
             <TeamsSection organizationId={organization.id} role={role} />
          </aside>
        )}
      </div>
    </>
  );
}