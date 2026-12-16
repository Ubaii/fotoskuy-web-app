"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { mapAuthError } from "../utils/mapAuthError";
import { toAppUser } from "../utils/toAppUser";
import { AuthContext } from "./authContext";
import type { AuthStatus, User } from "../types";

interface AuthProviderProps {
  children: ReactNode;
  /** User hasil pembacaan server (cookie) supaya tidak ada kedipan "belum login". */
  initialUser: User | null;
}

/**
 * Status login berasal dari Supabase Auth (cookie sesi). Server membaca sesi
 * lebih dulu (initialUser), lalu browser menjaganya tetap sinkron lewat
 * onAuthStateChange.
 */
export function AuthProvider({ children, initialUser }: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(initialUser);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toAppUser(session?.user));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const status: AuthStatus = !isSupabaseConfigured
    ? "unconfigured"
    : user
      ? "authenticated"
      : pending
        ? "loading"
        : "unauthenticated";

  /** Jalankan aksi auth dengan penanganan pending/error yang seragam. */
  const run = useCallback(
    async (action: () => Promise<string | null | void>): Promise<boolean> => {
      if (!isSupabaseConfigured) {
        setError("Autentikasi belum dikonfigurasi.");
        return false;
      }
      setError(null);
      setNotice(null);
      setPending(true);
      try {
        const message = await action();
        if (typeof message === "string") setNotice(message);
        return true;
      } catch (reason) {
        setError(
          mapAuthError(reason instanceof Error ? reason : new Error(String(reason)))
        );
        return false;
      } finally {
        setPending(false);
      }
    },
    []
  );

  const value = useMemo(() => {
    const supabase = () => createClient();
    const origin = () => window.location.origin;

    return {
      status,
      user,
      error,
      notice,

      login: ({ email, password }: { email: string; password: string }) =>
        run(async () => {
          const { error: authError } = await supabase().auth.signInWithPassword(
            { email, password }
          );
          if (authError) throw authError;
          router.refresh();
        }),

      register: async ({
        name,
        email,
        password,
      }: {
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
      }) => {
        let outcome: "signed-in" | "confirm" = "signed-in";
        const ok = await run(async () => {
          const { data, error: authError } = await supabase().auth.signUp({
            email,
            password,
            options: {
              data: { name },
              emailRedirectTo: `${origin()}/auth/callback?next=/`,
            },
          });
          if (authError) throw authError;
          // Supabase menyamarkan email yang sudah terdaftar (tanpa error).
          if (data.user && data.user.identities?.length === 0) {
            const duplicate = new Error("exists") as Error & { code: string };
            duplicate.code = "user_already_exists";
            throw duplicate;
          }
          if (!data.session) {
            outcome = "confirm";
            return "Akun dibuat! Cek emailmu untuk konfirmasi, lalu masuk.";
          }
          router.refresh();
        });
        return ok ? outcome : false;
      },

      logout: () =>
        run(async () => {
          const { error: authError } = await supabase().auth.signOut();
          if (authError) throw authError;
          setUser(null);
          router.push("/");
          router.refresh();
        }),

      refreshSession: async () => {
        setError(null);
        if (!isSupabaseConfigured) return;
        const { data } = await supabase().auth.getUser();
        setUser(toAppUser(data.user));
      },

      sendPasswordReset: (email: string) =>
        run(async () => {
          const { error: authError } =
            await supabase().auth.resetPasswordForEmail(email, {
              redirectTo: `${origin()}/auth/callback?next=/reset-password`,
            });
          if (authError) throw authError;
          return "Jika email terdaftar, tautan reset password sudah dikirim.";
        }),

      updatePassword: (password: string) =>
        run(async () => {
          const { error: authError } = await supabase().auth.updateUser({
            password,
          });
          if (authError) throw authError;
          return "Password berhasil diperbarui.";
        }),

      updateName: (name: string) =>
        run(async () => {
          const { data, error: authError } = await supabase().auth.updateUser({
            data: { name },
          });
          if (authError) throw authError;
          setUser(toAppUser(data.user));
          return "Profil berhasil diperbarui.";
        }),

      clearMessages: () => {
        setError(null);
        setNotice(null);
      },
    };
  }, [status, user, error, notice, run, router]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
