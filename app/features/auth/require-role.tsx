import { Navigate, Outlet, useLocation } from "react-router";

import { type AppRole, useAuth } from "./auth-provider";

type RequireRoleProps = {
  allowedRoles: AppRole[];
  children?: React.ReactNode;
};

export function RequireRole({ allowedRoles, children }: RequireRoleProps) {
  const { role, status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6">
          <p className="text-sm text-slate-300">Loading secure workspace...</p>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate replace to="/login" state={{ from: location.pathname }} />;
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate replace to="/forbidden" />;
  }

  return children ?? <Outlet />;
}
