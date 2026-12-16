export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

/** false jika .env belum diisi — UI akan menampilkan status "unconfigured". */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
