"use client";

import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "@/lib/navigation";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AuthPageLayout from "@/features/auth/components/AuthPageLayout";
import AuthField, {
  authErrorClass,
  authSubmitClass,
} from "@/features/auth/components/AuthField";
import {
  isValidEmail,
  validatePassword,
} from "@/features/auth/utils/validators";

/** Hanya izinkan tujuan internal setelah login (cegah open-redirect). */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return routes.home;
  }
  return value;
}

function Login() {
  const { status: authStatus, error, login, refreshSession } = useAuth();
  const navigate = useNavigate();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const callbackError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    if (!isValidEmail(email)) {
      setValidationError("Masukkan alamat email yang valid.");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setValidationError(passwordError);
      return;
    }

    // Setelah login berhasil, kembali ke halaman yang tadinya diminta.
    if (await login({ email: email.trim(), password })) {
      navigate(next, { replace: true });
    }
  };

  const disabled = authStatus === "unconfigured" || authStatus === "loading";

  return (
    <AuthPageLayout
      eyebrow="Senang melihatmu lagi"
      title="Masuk ke akunmu"
      description="Lanjutkan cerita dan sesi foto serumu di Fotoskuy."
    >
      {authStatus === "unconfigured" && (
        <p
          role="status"
          className="mb-5 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] p-4 text-sm leading-6 text-[#8F242D]"
        >
          Login belum aktif karena Supabase belum dikonfigurasi. Fitur
          photobooth tetap bisa dipakai.
        </p>
      )}

      {authStatus === "unavailable" && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] p-4 text-sm leading-6 text-[#8F242D]"
        >
          <p>{error ?? "Layanan autentikasi sedang tidak tersedia."}</p>
          <button
            type="button"
            onClick={() => void refreshSession()}
            className="mt-2 rounded-full bg-white px-3 py-1.5 font-semibold text-[#8F242D]"
          >
            Coba lagi
          </button>
        </div>
      )}

      {(validationError ||
        callbackError ||
        (authStatus !== "unavailable" && error)) && (
        <p role="alert" className={authErrorClass}>
          {validationError ?? callbackError ?? error}
        </p>
      )}

      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <AuthField
          label="Email"
          icon={Mail}
          autoComplete="email"
          disabled={disabled}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          required
          type="email"
          value={email}
        />
        <AuthField
          label="Password"
          icon={LockKeyhole}
          revealable
          autoComplete="current-password"
          disabled={disabled}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Masukkan password"
          required
          type="password"
          value={password}
        />
        <div className="-mt-1 text-right">
          <Link
            className="text-xs font-semibold text-[#C92F3B] underline decoration-[#E53946]/40 underline-offset-4"
            to={routes.forgotPassword}
          >
            Lupa password?
          </Link>
        </div>
        <button className={authSubmitClass} disabled={disabled} type="submit">
          <span>{authStatus === "loading" ? "Memeriksa..." : "Masuk"}</span>
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#242424]/65">
        Belum punya akun?{" "}
        <Link
          className="font-bold text-[#C92F3B] underline decoration-[#E53946]/40 underline-offset-4"
          to={routes.register}
        >
          Daftar di sini
        </Link>
      </p>
      <Link
        className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#242424]/50 transition hover:text-[#C92F3B]"
        to={routes.home}
      >
        <ArrowLeft size={14} />
        Kembali ke beranda
      </Link>
    </AuthPageLayout>
  );
}

export default Login;

