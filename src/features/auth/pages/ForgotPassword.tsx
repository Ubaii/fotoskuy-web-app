"use client";

import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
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
import { isValidEmail } from "@/features/auth/utils/validators";

function ForgotPassword() {
  const { status, error, notice, sendPasswordReset, clearMessages } = useAuth();
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    setValidationError(null);
    if (!isValidEmail(email)) {
      setValidationError("Masukkan alamat email yang valid.");
      return;
    }
    await sendPasswordReset(email.trim());
  };

  return (
    <AuthPageLayout
      eyebrow="Tenang, ini bisa diatasi"
      title="Lupa password?"
      description="Masukkan emailmu dan kami kirim tautan untuk membuat password baru."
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
          label="Email"
          icon={Mail}
          autoComplete="email"
          disabled={status === "unconfigured" || status === "loading"}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          required
          type="email"
          value={email}
        />
        <button
          className={authSubmitClass}
          disabled={status === "unconfigured" || status === "loading"}
          type="submit"
        >
          <span>{status === "loading" ? "Mengirim..." : "Kirim tautan reset"}</span>
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </button>
      </form>
      <Link
        className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#242424]/50 transition hover:text-[#C92F3B]"
        to={routes.login}
      >
        <ArrowLeft size={14} />
        Kembali ke halaman masuk
      </Link>
    </AuthPageLayout>
  );
}

export default ForgotPassword;
