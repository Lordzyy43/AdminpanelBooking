import { Navigate } from "react-router";

import { useAuth } from "~/features/auth/auth-provider";

export function meta() {
  return [
    { title: "Aerobook Admin Owner Panel" },
    {
      name: "description",
      content: "Operational dashboard for Aerobook administrators and owners.",
    },
  ];
}

export default function Home() {
  const { role, status } = useAuth();

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-sm text-slate-300">Loading Aerobook panel...</p>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate replace to="/login" />;
  }

  if (role === "admin") {
    return <Navigate replace to="/admin" />;
  }

  if (role === "owner") {
    return <Navigate replace to="/owner" />;
  }

  return <Navigate replace to="/forbidden" />;
}
