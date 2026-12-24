import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { DeleteServiceButton } from "../components/DeleteServiceButton";
import { EditServiceForm } from "../components/EditServiceForm";
import { useOrganization } from "../hooks/useOrganizations";
import { useService } from "../hooks/useServices";
import { canManageOrganization } from "../lib/permissions";
import { getErrorMessage } from "../services/api";

export function ServicePage() {
  const { organizationId = "", projectId = "", serviceId = "" } = useParams();
  const organization = useOrganization(organizationId);
  const { data: service, isPending, isError, error } = useService(
    organizationId,
    projectId,
    serviceId
  );
  const [editing, setEditing] = useState(false);
  const navigate = useNavigate();

  const projectPath = `/orgs/${organizationId}/projects/${projectId}`;
  const canManage = canManageOrganization(organization.data?.role);
  const backLink = (
    <Link to={projectPath} className="text-sm text-slate-400 hover:text-white">
      ← Back to project
    </Link>
  );

  if (isPending) return <p className="text-slate-400">Loading service…</p>;

  if (isError) {
    return (
      <>
        {backLink}
        <p role="alert" className="mt-3 text-red-300">{getErrorMessage(error)}</p>
      </>
    );
  }

  return (
    <>
      {backLink}
      <div className="mt-3 max-w-2xl rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        {editing && canManage ? (
          <EditServiceForm
            organizationId={organizationId}
            projectId={projectId}
            service={service}
            onClose={() => setEditing(false)}
          />
        ) : (
          <>
            <h1 className="text-2xl font-bold">{service.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{service.slug}</p>
            <p className="mt-3 text-slate-400">{service.description ?? "No description."}</p>
            <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
              <dt className="text-slate-500">Type</dt>
              <dd className="capitalize">{service.type.replace("_", " ").toLowerCase()}</dd>
              <dt className="text-slate-500">Created</dt>
              <dd>{new Date(service.createdAt).toLocaleDateString()}</dd>
              <dt className="text-slate-500">Last updated</dt>
              <dd>{new Date(service.updatedAt).toLocaleDateString()}</dd>
            </dl>
            {canManage && (
              <div className="flex flex-wrap items-start gap-4">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="mt-4 text-sm text-indigo-400 hover:text-indigo-300"
                >
                  Edit
                </button>
                <DeleteServiceButton
                  organizationId={organizationId}
                  projectId={projectId}
                  service={service}
                  onDeleted={() => navigate(projectPath, { replace: true })}
                />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}