"use client";

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "@/lib/navigation";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";
import { loadActiveSession } from "@/features/photobooth/services/sessionPersistence";

/**
 * Memulihkan sesi photobooth yang tersimpan di IndexedDB setelah halaman
 * di-refresh (hanya jika pengguna membuka "/" atau rute sesi itu sendiri).
 */
function SessionRestore() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialPath = useRef(location.pathname);
  const restoreStarted = useRef(false);
  const [restoreError, setRestoreError] = useState("");

  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;

    let cancelled = false;
    void loadActiveSession()
      .then((session) => {
        if (
          cancelled ||
          !session ||
          (initialPath.current !== "/" &&
            initialPath.current !== session.route)
        ) {
          return;
        }
        navigate(session.route, { state: session.state, replace: true });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setRestoreError(
            error instanceof Error
              ? error.message
              : "Sesi sebelumnya gagal dipulihkan."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (!restoreError) return null;
  return (
    <LocalizedContent>
      <p
        role="alert"
        className="fixed bottom-4 left-1/2 z-[100] w-[min(90%,32rem)] -translate-x-1/2 rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700 shadow-lg"
      >
        {restoreError}
      </p>
    </LocalizedContent>
  );
}

export default SessionRestore;
