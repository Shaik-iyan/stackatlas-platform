import type { OrganizationRole } from "../types/api";

const STYLES: Record<OrganizationRole, string> = {
  OWNER: "bg-indigo-500/15 text-indigo-300",
  ADMIN: "bg-sky-500/15 text-sky-300",
  DEVELOPER: "bg-emerald-500/15 text-emerald-300",
  VIEWER: "bg-slate-500/20 text-slate-300",
};

export function RoleBadge({ role }: { role: OrganizationRole }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[role]}`}>
      {role}
    </span>
  );
}