import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { env } from "~/lib/env";
import { supabase } from "~/lib/supabase";

export type AppRole = "admin" | "owner" | "customer";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AppProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: AppRole | null;
};

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  profile: AppProfile | null;
  role: AppRole | null;
  isConfigured: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type UserRoleRow = {
  id: string;
  full_name: string | null;
  roles: { name: AppRole } | { name: AppRole }[] | null;
};

function readRole(row: UserRoleRow | null): AppRole | null {
  if (!row?.roles) {
    return null;
  }

  return Array.isArray(row.roles) ? (row.roles[0]?.name ?? null) : row.roles.name;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppProfile | null>(null);

  const loadProfile = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setProfile(null);
      setStatus("unauthenticated");
      return;
    }

    const { data, error } = await supabase
      .from("users")
      .select("id,full_name,roles(name)")
      .eq("id", authUser.id)
      .maybeSingle<UserRoleRow>();

    if (error) {
      setProfile({
        id: authUser.id,
        email: authUser.email ?? null,
        fullName: null,
        role: null,
      });
      setStatus("authenticated");
      return;
    }

    setProfile({
      id: data?.id ?? authUser.id,
      email: authUser.email ?? null,
      fullName: data?.full_name ?? null,
      role: readRole(data),
    });
    setStatus("authenticated");
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
  }, [loadProfile, user]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadSession() {
      if (!env.isSupabaseConfigured) {
        setStatus("unauthenticated");
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!isMounted) {
        return;
      }

      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      await loadProfile(sessionUser);
    }

    void loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      void loadProfile(sessionUser);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      profile,
      role: profile?.role ?? null,
      isConfigured: env.isSupabaseConfigured,
      refreshProfile,
      signOut,
    }),
    [profile, refreshProfile, signOut, status, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
