"use client";

import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "@/lib/navigation";
import { routes } from "@/config/routes";
import AuthPageLayout from "@/features/auth/components/AuthPageLayout";
import AuthField, {
  authErrorClass,
  authNoticeClass,
  authSubmitClass,
} from "@/features/auth/components/AuthField";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { validatePassword } from "@/features/auth/utils/validators";

function SettingsSecurity() {
  const { status, error, notice, updatePassword, clearMessages } = useAuth();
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
    if (await updatePassword(password)) {
      setPassword("");
      setConfirmation("");
    }
  };

  return (
    <AuthPageLayout
      eyebrow="Keamanan"
      title="Ganti password"
      description="Gunakan password yang kuat dan belum dipakai di tempat lain."
    >
      {notice && (
        <p role="status" className={authNoticeClass}>
          {notice}
        </p>
      )}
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
          <span>{status === "loading" ? "Menyimpan..." : "Perbarui password"}</span>
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </button>
      </form>
      <Link
        className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#242424]/50 transition hover:text-[#C92F3B]"
        to={routes.profile}
      >
        <ArrowLeft size={14} />
        Kembali ke profil
      </Link>
    </AuthPageLayout>
  );
}

export default SettingsSecurity;
