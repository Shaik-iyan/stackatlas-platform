import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../services/api";

export function LogoutAllButton() {
  const { logoutAll } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setError("");
    setPending(true);
    try {
      // On success the route guard redirects and this component unmounts.
      await logoutAll();
    } catch (err) {
      setError(getErrorMessage(err));
      setPending(false);
    }
  };

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="text-sm text-slate-400 hover:text-white">
        Log out everywhere
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {error ? (
        <span role="alert" className="text-red-400">{error}</span>
      ) : (
        <span className="text-slate-300">Sign out all devices?</span>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => void confirm()}
        className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? "Signing out…" : "Yes"}
      </button>
      <button
        type="button"
        autoFocus
        disabled={pending}
        onClick={() => {
          setError("");
          setConfirming(false);
        }}
        className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-50"
      >
        Cancel
      </button>
    </div>
  );
}
