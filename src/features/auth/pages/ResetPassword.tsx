"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "@/lib/navigation";
import { routes } from "@/config/routes";
import AuthPageLayout from "@/features/auth/components/AuthPageLayout";
import AuthField, {
  authErrorClass,
  authSubmitClass,
} from "@/features/auth/components/AuthField";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { validatePassword } from "@/features/auth/utils/validators";

function ResetPassword() {
  const { status, error, updatePassword, clearMessages } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    setValidationError(null);

    const passwordError = validatePassword(password);
    if (passwordError) return setValidationError(passwordError);
    if (password !== confirmation) {
      return setValidationError("Konfirmasi password tidak cocok.");
    }
    if (await updatePassword(password)) navigate(routes.home, { replace: true });
  };

  // Halaman ini hanya bisa dipakai setelah membuka tautan dari email
  // (tautan itu membuat sesi sementara lewat /auth/callback).
  if (status === "unauthenticated") {
    return (
      <AuthPageLayout
        eyebrow="Tautan bermasalah"
        title="Tautan tidak valid"
        description="Tautan reset password sudah kedaluwarsa atau sudah dipakai."
      >
        <Link
          className="font-bold text-[#C92F3B] underline decoration-[#E53946]/40 underline-offset-4"
          to={routes.forgotPassword}
        >
          Minta tautan baru
        </Link>
      </AuthPageLayout>
    );
  }

  return (
    <AuthPageLayout
      eyebrow="Hampir selesai"
      title="Buat password baru"
      description="Pilih password baru untuk akun Fotoskuy-mu."
    >
      {(validationError || error) && (
        <p role="alert" className={authErrorClass}>
          {validationError ?? error}
        </p>
      )}
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <AuthField
          label="Password baru"
          icon={LockKeyhole}
          revealable
          autoComplete="new-password"
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Minimal 8 karakter"
          required
          type="password"
          value={password}
        />
        <AuthField
          label="Konfirmasi password"
          icon={LockKeyhole}
          revealable
          autoComplete="new-password"
          minLength={8}
          onChange={(event) => setConfirmation(event.target.value)}
          placeholder="Ulangi password"
          required
          type="password"
          value={confirmation}
        />
        <button className={authSubmitClass} disabled={status === "loading"} type="submit">
          <span>{status === "loading" ? "Menyimpan..." : "Simpan password"}</span>
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </button>
      </form>
    </AuthPageLayout>
  );
}

export default ResetPassword;
