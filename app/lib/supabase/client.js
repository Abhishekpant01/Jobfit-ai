import { createBrowserClient } from "@supabase/ssr";

let supabase;

export function getSupabaseBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase URL and publishable key must be configured.");
  }

  if (!supabase) {
    supabase = createBrowserClient(supabaseUrl, supabaseKey);
  }

  return supabase;
}
