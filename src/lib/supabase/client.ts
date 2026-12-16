import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./env";

let browserClient: SupabaseClient | null = null;

/** Singleton Supabase client untuk komponen client (browser). */
export function createClient(): SupabaseClient {
  browserClient ??= createBrowserClient(supabaseUrl, supabasePublishableKey);
  return browserClient;
}
