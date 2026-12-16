import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { User } from "../types";

/** Ubah user Supabase menjadi bentuk User yang dipakai UI (aman dipakai di server). */
export function toAppUser(user: SupabaseUser | null | undefined): User | null {
  if (!user) return null;
  const metaName =
    typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name.trim()
      : "";
  const email = user.email ?? "";

  return {
    id: user.id,
    name: metaName || email.split("@")[0] || "Pengguna",
    email,
  };
}
