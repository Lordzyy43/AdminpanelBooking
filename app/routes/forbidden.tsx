import { Link } from "react-router";

import { useAuth } from "~/features/auth/auth-provider";

export function meta() {
  return [{ title: "Forbidden | Aerobook Admin Owner Panel" }];
}

export default function Forbidden() {
  const { role, signOut } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <section className="w-full max-w-md">
        <p className="font-semibold text-sky-300 text-sm">Access denied</p>
        <h1 className="mt-3 font-semibold text-3xl tracking-normal">
          This account cannot use the web panel.
        </h1>
        <p className="mt-3 text-slate-300 text-sm">
          Current role: {role ?? "unknown"}. Only admin and owner accounts are allowed here.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            className="rounded-md bg-sky-300 px-4 py-2 font-semibold text-slate-950 text-sm hover:bg-sky-200"
            to="/login"
          >
            Back to login
          </Link>
          <button
            className="rounded-md border border-slate-700 px-4 py-2 font-semibold text-sm hover:bg-slate-900"
            onClick={() => void signOut()}
            type="button"
          >
            Sign out
          </button>
        </div>
      </section>
    </main>
  );
}
