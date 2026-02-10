import { createClient } from "@supabase/supabase-js";

// Supabase client skeleton. Real keys should be provided via environment variables.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // In dev/mock mode we just export a dummy client or undefined.
  console.warn(
    "Supabase URL / anon key are not set. API handlers should use mock data until configured."
  );
}

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : undefined;
