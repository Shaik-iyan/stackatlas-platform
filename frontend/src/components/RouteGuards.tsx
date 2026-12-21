import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  const { pathname } = useLocation();

  if (isLoading) return <p className="p-8 text-slate-300">Loading…</p>;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: pathname }} />;
  }

  return <Outlet />;
}

export function GuestOnly() {
  const { isAuthenticated, isLoading } = useAuth();
  const state = useLocation().state as { from?: string } | null;

  if (isLoading) return <p className="p-8 text-slate-300">Loading…</p>;
  if (isAuthenticated) {
    return <Navigate to={state?.from ?? "/dashboard"} replace />;
  }

  return <Outlet />;
}
