import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router";
import { z } from "zod";

import { useAuth } from "~/features/auth/auth-provider";
import { env } from "~/lib/env";
import { supabase } from "~/lib/supabase";

const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const defaultLoginValues: LoginFormValues = import.meta.env.DEV
  ? {
      email: "admin1@example.com",
      password: "password123",
    }
  : {
      email: "",
      password: "",
    };

export function meta() {
  return [{ title: "Login | Aerobook Admin Owner Panel" }];
}

export default function Login() {
  const { role, status } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginFormValues>({
    defaultValues: defaultLoginValues,
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    if (role === "admin") {
      navigate("/admin", { replace: true });
      return;
    }

    if (role === "owner") {
      navigate("/owner", { replace: true });
      return;
    }

    navigate("/forbidden", { replace: true });
  }, [navigate, role, status]);

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);

    if (!env.isSupabaseConfigured) {
      setFormError(
        "Supabase env is not configured. Fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
      );
      return;
    }

    const { error } = await supabase.auth.signInWithPassword(values);

    if (error) {
      setFormError(error.message);
    }
  }

  if (status === "authenticated" && (role === "admin" || role === "owner")) {
    const fallback = role === "admin" ? "/admin" : "/owner";
    const from = typeof location.state === "object" && location.state ? location.state.from : null;
    return <Navigate replace to={typeof from === "string" ? from : fallback} />;
  }

  return (
    <main className="grid min-h-screen bg-slate-950 text-white lg:grid-cols-[1.1fr_0.9fr]">
      <section className="flex min-h-screen items-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md">
          <p className="font-semibold text-sky-300 text-sm">Aerobook Web Panel</p>
          <h1 className="mt-3 font-semibold text-3xl tracking-normal">Sign in to operations</h1>
          <p className="mt-3 text-slate-300 text-sm">
            Access is limited to admin and venue owner accounts registered in Aerobook roles.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="font-medium text-sm" htmlFor="email">
                Email
              </label>
              <input
                autoComplete="email"
                className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm outline-none ring-sky-400 transition focus:ring-2"
                id="email"
                type="email"
                {...register("email")}
              />
              {errors.email && <p className="mt-2 text-red-300 text-sm">{errors.email.message}</p>}
            </div>

            <div>
              <label className="font-medium text-sm" htmlFor="password">
                Password
              </label>
              <div className="mt-2 flex rounded-md border border-slate-700 bg-slate-900 focus-within:ring-2 focus-within:ring-sky-400">
                <input
                  autoComplete="current-password"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="grid w-11 place-items-center text-slate-300 hover:text-white"
                  onClick={() => setShowPassword((current) => !current)}
                  type="button"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-red-300 text-sm">{errors.password.message}</p>
              )}
            </div>

            {formError && (
              <div className="rounded-md border border-red-400/30 bg-red-500/10 p-3 text-red-100 text-sm">
                {formError}
              </div>
            )}

            <button
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-sky-300 px-4 py-2.5 font-semibold text-slate-950 text-sm hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
              type="submit"
            >
              <LogIn className="h-4 w-4" />
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </section>
      <section className="hidden bg-slate-900 lg:block">
        <div className="flex h-full flex-col justify-end p-16">
          <div className="max-w-lg">
            <p className="text-slate-400 text-sm">MVP order</p>
            <h2 className="mt-3 font-semibold text-2xl">Admin first, owner read-only after.</h2>
            <p className="mt-3 text-slate-300 text-sm">
              The panel is now prepared for role-based routing, RPC wrappers, and TanStack Query
              data screens.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
