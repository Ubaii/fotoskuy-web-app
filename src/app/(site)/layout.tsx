import type { ReactNode } from "react";
import { toAppUser } from "@/features/auth/utils/toAppUser";
import AppLayout from "@/components/layout/AppLayout";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/** Layout situs (Navbar + AuthProvider). Server membaca sesi dari cookie. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  let initialUser = null;

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    initialUser = toAppUser(user);
  }

  return <AppLayout initialUser={initialUser}>{children}</AppLayout>;
}
