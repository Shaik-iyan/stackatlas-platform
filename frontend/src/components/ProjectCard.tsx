import { useState } from "react";
import { Link } from "react-router";
import { ProjectForm } from "./ProjectForm";
import { useDeleteProject, useUpdateProject } from "../hooks/useOrganizations";
import { getErrorMessage } from "../services/api";
import type { Project, ProjectInput } from "../types/api";

type Props = {
  organizationId: string;
  project: Project;
  canManage: boolean;
};

type Mode = "view" | "edit" | "delete";

export function ProjectCard({ organizationId, project, canManage }: Props) {
  const [mode, setMode] = useState<Mode>("view");
  const update = useUpdateProject(organizationId, project.id);
  const remove = useDeleteProject(organizationId);

  const save = async (input: ProjectInput) => {
    await update.mutateAsync(input);
    setMode("view");
  };

  return (
    <li className="relative rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-600">
      {mode === "edit" ? (
        <ProjectForm
          project={project}
          onSave={save}
          onCancel={() => {
            update.reset();
            setMode("view");
          }}
        />
      ) : (
        <>
          <h3 className="font-semibold">
            <Link
              to={`/orgs/${organizationId}/projects/${project.id}`}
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
        </>
      )}

      {canManage && mode === "view" && (
        <div className="relative z-10 mt-4 flex gap-3 text-sm">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className="text-slate-300 hover:text-white"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMode("delete")}
            className="text-red-400 hover:text-red-300"
          >
            Delete
          </button>
        </div>
      )}

      {mode === "delete" && (
        <div className="relative z-10 mt-4 space-y-3 rounded-lg border border-red-900/70 bg-red-950/30 p-3">
          <p className="text-sm text-slate-200">
            Delete <strong>{project.name}</strong>? Its services, repositories and
            other project-owned records may also be deleted. This cannot be undone.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => remove.mutate(project.id)}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold hover:bg-red-500 disabled:opacity-50"
            >
              {remove.isPending ? "Deleting…" : "Yes, delete project"}
            </button>
            <button
              type="button"
              autoFocus
              disabled={remove.isPending}
              onClick={() => {
                remove.reset();
                setMode("view");
              }}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
          {remove.isError && (
            <p role="alert" className="text-sm text-red-400">
              {getErrorMessage(remove.error)}
            </p>
          )}
        </div>
      )}
    </li>
  );
}