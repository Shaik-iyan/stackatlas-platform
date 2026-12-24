import { Link, useParams } from "react-router";
import { RoleBadge } from "../components/RoleBadge";
import { OrganizationSettings } from "../components/OrganizationSettings";
import { useCreateProject, useOrganization } from "../hooks/useOrganizations";
import { canManageOrganization } from "../lib/permissions";
import { getErrorMessage } from "../services/api";
import { MembersSection } from "../components/MembersSection";
import { TeamsSection } from "../components/TeamsSection";
import { ProjectForm } from "../components/ProjectForm";
import { ProjectCard } from "../components/ProjectCard";

function CreateProjectForm({ organizationId }: { organizationId: string }) {
  const create = useCreateProject(organizationId);

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h2 className="font-semibold">New project</h2>
      <ProjectForm
        onSave={async (input) => {
          await create.mutateAsync(input);
        }}
      />
    </div>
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

      {canManage && (
        <OrganizationSettings
          key={organization.id}
          organizationId={organization.id}
          name={organization.name}
          role={role}
        />
      )}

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
                <ProjectCard
                  key={project.id}
                  organizationId={organization.id}
                  project={project}
                  canManage={canManage}
                />
              ))}
            </ul>
          )}
        </section>

        {canManage && (
          <aside>
            <CreateProjectForm organizationId={organization.id} />
          </aside>
        )}
      </div>

      <MembersSection organizationId={organization.id} role={role} />
      <TeamsSection organizationId={organization.id} role={role} />
    </>
  );
}