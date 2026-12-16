"use client";

import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "@/lib/navigation";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AuthPageLayout from "@/features/auth/components/AuthPageLayout";
import AuthField, {
  authErrorClass,
  authNoticeClass,
  authSubmitClass,
} from "@/features/auth/components/AuthField";
import {
  isValidEmail,
  validatePassword,
} from "@/features/auth/utils/validators";

function Register() {
  const { status, error, notice, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError("Nama wajib diisi.");
      return;
    }
    if (!isValidEmail(email)) {
      setValidationError("Masukkan alamat email yang valid.");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setValidationError(passwordError);
      return;
    }
    if (password !== confirmation) {
      setValidationError("Konfirmasi password tidak cocok.");
      return;
    }

    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      password_confirmation: confirmation,
    });
    // Jika konfirmasi email dimatikan di Supabase, sesi langsung aktif.
    // Jika dinyalakan, `notice` berisi instruksi cek email dan kita tetap di sini.
    if (result === "signed-in") navigate(routes.home, { replace: true });
  };

  const disabled = status === "unconfigured" || status === "loading";

  return (
    <AuthPageLayout
      eyebrow="Mulai cerita barumu"
      title="Gabung ke Fotoskuy"
      description="Siapkan akunmu untuk fitur personal Fotoskuy yang akan datang."
    >
      {status === "unconfigured" && (
        <p
          role="status"
          className="mb-5 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] p-4 text-sm leading-6 text-[#8F242D]"
        >
          Pendaftaran belum aktif karena Supabase belum dikonfigurasi.
        </p>
      )}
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
          label="Nama"
          icon={UserRound}
          autoComplete="name"
          disabled={disabled}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nama lengkap"
          required
          value={name}
        />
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
          autoComplete="new-password"
          disabled={disabled}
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
          disabled={disabled}
          minLength={8}
          onChange={(event) => setConfirmation(event.target.value)}
          placeholder="Ulangi password"
          required
          type="password"
          value={confirmation}
        />
        <button className={authSubmitClass} disabled={disabled} type="submit">
          <span>{status === "loading" ? "Membuat akun..." : "Buat akun"}</span>
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#242424]/65">
        Sudah punya akun?{" "}
        <Link
          className="font-bold text-[#C92F3B] underline decoration-[#E53946]/40 underline-offset-4"
          to={routes.login}
        >
          Masuk di sini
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

export default Register;
