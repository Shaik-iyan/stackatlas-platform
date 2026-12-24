import { useState } from "react";
import { RoleBadge } from "./RoleBadge";
import { useRemoveMember, useUpdateMemberRole } from "../hooks/useMembers";
import { getErrorMessage } from "../services/api";
import {
  ASSIGNABLE_ROLES,
  type AssignableRole,
  type OrganizationMember,
} from "../types/api";

type Props = {
  organizationId: string;
  member: OrganizationMember;
  isSelf: boolean;
  canModify: boolean;
};

export function MemberRow({ organizationId, member, isSelf, canModify }: Props) {
  const [confirming, setConfirming] = useState(false);
  const update = useUpdateMemberRole(organizationId);
  const remove = useRemoveMember(organizationId);
  const busy = update.isPending || remove.isPending;
  const error = update.error ?? remove.error;

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="truncate font-medium">
          {member.name}
          {isSelf && <span className="ml-2 text-xs text-slate-500">(you)</span>}
        </p>
        <p className="truncate text-sm text-slate-500">{member.email}</p>
      </div>

      {!canModify ? (
        <RoleBadge role={member.role} />
      ) : confirming ? (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-300">Remove {member.name}?</span>
          <button
            type="button"
            disabled={busy}
            onClick={() => remove.mutate(member.id)}
            className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold hover:bg-red-500 disabled:opacity-50"
          >
            {remove.isPending ? "Removing…" : "Yes, remove"}
          </button>
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={() => {
              remove.reset();
              setConfirming(false);
            }}
            className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <select
            aria-label={`Role for ${member.name}`}
            value={update.isPending ? update.variables.role : member.role}
            disabled={busy}
            onChange={(event) => {
              remove.reset();
              update.mutate({
                memberId: member.id,
                role: event.target.value as AssignableRole,
              });
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-50"
          >
            {ASSIGNABLE_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              update.reset();
              setConfirming(true);
            }}
            aria-label={`Remove ${member.name}`}
            className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="w-full text-sm text-red-400">{getErrorMessage(error)}</p>
      )}
    </li>
  );
}