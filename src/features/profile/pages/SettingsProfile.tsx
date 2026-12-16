"use client";

import { ArrowLeft, ArrowRight, Mail, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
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

function SettingsProfile() {
  const { status, user, error, notice, updateName, clearMessages } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    setValidationError(null);
    if (!name.trim()) return setValidationError("Nama wajib diisi.");
    await updateName(name.trim());
  };

  return (
    <AuthPageLayout
      eyebrow="Akunmu"
      title="Edit profil"
      description="Perbarui nama yang tampil di Fotoskuy dan di LDR Room."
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
          label="Nama"
          icon={UserRound}
          autoComplete="name"
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        <AuthField
          label="Email"
          icon={Mail}
          disabled
          readOnly
          type="email"
          value={user?.email ?? ""}
        />
        <button className={authSubmitClass} disabled={status === "loading"} type="submit">
          <span>{status === "loading" ? "Menyimpan..." : "Simpan perubahan"}</span>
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

export default SettingsProfile;
