import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { CreateServiceForm } from "../components/CreateServiceForm";
import { Pagination } from "../components/Pagination";
import { useOrganization } from "../hooks/useOrganizations";
import { useServices } from "../hooks/useServices";
import { canManageOrganization } from "../lib/permissions";
import { readServiceFilters, SORT_OPTIONS } from "../lib/serviceQuery";
import { getErrorMessage } from "../services/api";
import { SERVICE_TYPES } from "../types/api";

const controlClass =
  "rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500";

type SectionProps = {
  organizationId: string;
  projectId: string;
  canManage: boolean;
};

function ServicesSection({ organizationId, projectId, canManage }: SectionProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { query, sort } = readServiceFilters(searchParams);
  const [searchInput, setSearchInput] = useState(query.search ?? "");
  const timer = useRef<number | undefined>(undefined);
  const { data, isPending, isError, error, isPlaceholderData, refetch } = useServices(
    organizationId,
    projectId,
    query
  );

  // Keep the input synchronized with URL changes, including browser back/forward.
  // Cancel an old debounce too, otherwise it could overwrite the URL the user returned to.
  useEffect(() => {
    window.clearTimeout(timer.current);
    setSearchInput(query.search ?? "");
  }, [query.search]);

  // Changing any filter returns to page 1, otherwise you could end up on
  // "page 5" of a result set that now only has 2 pages.
  const updateParams = (changes: Record<string, string | null>, keepPage = false) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!keepPage) next.delete("page");
      return next;
    });
  };

  // Wait 300ms after the last keystroke before touching the URL, so typing
  // "payments" makes one request instead of eight.
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onSearchChange = (value: string) => {
    setSearchInput(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => updateParams({ search: value.trim() || null }),
      300
    );
  };

  return (
    <div className={`mt-8 grid gap-8 ${canManage ? "lg:grid-cols-[1fr_20rem]" : ""}`}>
      <section>
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="search"
            aria-label="Search services"
            placeholder="Search services…"
            value={searchInput}
            onChange={(event) => onSearchChange(event.target.value)}
            className={`${controlClass} min-w-48 flex-1`}
          />
          <select
            aria-label="Filter by type"
            value={query.type ?? ""}
            onChange={(event) => updateParams({ type: event.target.value || null })}
            className={controlClass}
          >
            <option value="">All types</option>
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.replace("_", " ").toLowerCase()}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort services"
            value={sort}
            onChange={(event) => updateParams({ sort: event.target.value })}
            className={controlClass}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {isPending && <p className="text-slate-400">Loading services…</p>}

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

        {data && (
          <div className={isPlaceholderData ? "opacity-60 transition-opacity" : ""}>
            <p className="mb-3 text-sm text-slate-500">
              {data.pagination.totalServices} service
              {data.pagination.totalServices === 1 ? "" : "s"}
            </p>

            {data.services.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
                {query.page > 1 ? (
                  <button
                    onClick={() => updateParams({ page: null })}
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    Nothing on this page. Go to page 1
                  </button>
                ) : query.search || query.type ? (
                  "No services match these filters."
                ) : (
                  `No services yet.${canManage ? " Create the first one." : ""}`
                )}
              </div>
            ) : (
              <ul className="space-y-3">
                {data.services.map((service) => (
                  <li
                    key={service.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold">{service.name}</h3>
                      <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-xs font-medium capitalize text-slate-300">
                        {service.type.replace("_", " ").toLowerCase()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{service.slug}</p>
                    {service.description && (
                      <p className="mt-3 text-sm text-slate-400">{service.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <Pagination
              page={data.pagination.currentPage}
              totalPages={data.pagination.totalPages}
              disabled={isPlaceholderData}
              onChange={(page) => updateParams({ page: String(page) }, true)}
            />
          </div>
        )}
      </section>

      {canManage && (
        <aside>
          <CreateServiceForm organizationId={organizationId} projectId={projectId} />
        </aside>
      )}
    </div>
  );
}

export function ProjectPage() {
  const { organizationId = "", projectId = "" } = useParams();
  const organization = useOrganization(organizationId);

  if (organization.isPending) return <p className="text-slate-400">Loading project…</p>;

  if (organization.isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-5">
        <p className="text-red-300">{getErrorMessage(organization.error)}</p>
        <Link to="/dashboard" className="mt-3 inline-block text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to organizations
        </Link>
      </div>
    );
  }

  const { organization: org, role } = organization.data;
  const project = org.projects.find((candidate) => candidate.id === projectId);

  if (!project) {
    return (
      <div role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-5">
        <p className="text-red-300">Project not found in this organization.</p>
        <Link to={`/orgs/${org.id}`} className="mt-3 inline-block text-sm text-indigo-400 hover:text-indigo-300">
          ← Back to {org.name}
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link to={`/orgs/${org.id}`} className="text-sm text-slate-400 hover:text-white">
        ← {org.name}
      </Link>
      <h1 className="mt-3 text-2xl font-bold">{project.name}</h1>
      <p className="mt-1 text-sm text-slate-500">{project.slug}</p>
      {project.description && (
        <p className="mt-3 max-w-2xl text-slate-400">{project.description}</p>
      )}

      <ServicesSection
        organizationId={org.id}
        projectId={project.id}
        canManage={canManageOrganization(role)}
      />
    </>
  );
}
