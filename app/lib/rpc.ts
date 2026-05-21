import { supabase } from "./supabase";

export async function callRpc<T>(name: string, params?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, params ?? {});

  if (error) {
    throw error;
  }

  return data as T;
}
