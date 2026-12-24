import { useState } from "react";
import { Link } from "react-router";
import { DeleteServiceButton } from "./DeleteServiceButton";
import { EditServiceForm } from "./EditServiceForm";
import type { Service } from "../types/api";

type Props = {
  organizationId: string;
  projectId: string;
  service: Service;
  canManage: boolean;
};

export function ServiceCard({ organizationId, projectId, service, canManage }: Props) {
  const [editing, setEditing] = useState(false);

  return (
    <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      {editing && canManage ? (
        <EditServiceForm
          organizationId={organizationId}
          projectId={projectId}
          service={service}
          onClose={() => setEditing(false)}
        />
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold">
              <Link
                to={`/orgs/${organizationId}/projects/${projectId}/services/${service.id}`}
                className="hover:text-indigo-300"
              >
                {service.name}
              </Link>
            </h3>
            <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-xs font-medium capitalize text-slate-300">
              {service.type.replace("_", " ").toLowerCase()}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">{service.slug}</p>
          {service.description && (
            <p className="mt-3 text-sm text-slate-400">{service.description}</p>
          )}
          {canManage && (
            <div className="flex flex-wrap items-start gap-4">
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label={`Edit ${service.name}`}
                className="mt-4 text-sm text-indigo-400 hover:text-indigo-300"
              >
                Edit
              </button>
              <DeleteServiceButton
                organizationId={organizationId}
                projectId={projectId}
                service={service}
              />
            </div>
          )}
        </>
      )}
    </li>
  );
}