import type { AuthError } from "@supabase/supabase-js";

/** Terjemahkan error Supabase Auth ke pesan Indonesia yang ramah. */
export function mapAuthError(error: AuthError | Error): string {
  const code = "code" in error ? (error.code as string | undefined) : undefined;
  const status = "status" in error ? (error.status as number | undefined) : undefined;

  switch (code) {
    case "invalid_credentials":
      return "Email atau password salah.";
    case "email_not_confirmed":
      return "Email belum dikonfirmasi. Cek kotak masuk emailmu.";
    case "user_already_exists":
    case "email_exists":
      return "Email ini sudah terdaftar. Coba masuk saja.";
    case "weak_password":
      return "Password terlalu lemah. Gunakan minimal 8 karakter.";
    case "same_password":
      return "Password baru harus berbeda dari password lama.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
    case "signup_disabled":
      return "Pendaftaran sedang dinonaktifkan.";
    case "session_not_found":
    case "refresh_token_not_found":
      return "Sesi berakhir. Silakan masuk lagi.";
  }

  if (status === 429) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  if (error.message.toLowerCase().includes("fetch")) {
    return "Tidak bisa terhubung ke layanan autentikasi. Periksa koneksimu.";
  }
  return "Terjadi kesalahan autentikasi. Coba lagi.";
}
