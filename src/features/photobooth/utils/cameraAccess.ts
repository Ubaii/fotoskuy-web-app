export function cameraAccessError(error: unknown): string {
  if (error instanceof Error) {
    switch (error.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return window.isSecureContext
          ? "Izin kamera ditolak. Klik ikon pengaturan situs di samping alamat browser, izinkan Kamera, lalu coba lagi."
          : "Kamera perlu HTTPS atau localhost. Buka aplikasi melalui localhost atau alamat HTTPS.";
      case "NotFoundError":
        return "Kamera atau mikrofon tidak ditemukan. Pastikan perangkat terhubung dan tersedia.";
      case "NotReadableError":
      case "TrackStartError":
        return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi seperti Zoom atau Meet, lalu coba lagi.";
      case "OverconstrainedError":
        return "Pengaturan kamera tidak didukung perangkat ini. Coba kamera lain atau periksa pengaturan perangkat.";
      case "SecurityError":
        return "Browser memblokir kamera. Buka aplikasi melalui localhost atau HTTPS dan izinkan akses kamera.";
      case "AbortError":
        return "Akses kamera terhenti. Periksa perangkat kamera, lalu coba lagi.";
    }

    return error.message;
  }

  return "Kamera atau mikrofon tidak dapat diakses. Periksa izin browser dan perangkat.";
}
