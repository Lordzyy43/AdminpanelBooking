const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const env = {
  supabaseUrl: supabaseUrl || "http://localhost:54321",
  supabaseAnonKey: supabaseAnonKey || "missing-anon-key",
  isSupabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
};
