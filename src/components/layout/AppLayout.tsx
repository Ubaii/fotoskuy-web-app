"use client";

import type { ReactNode } from "react";
import MainLayout from "@/components/layout/MainLayout";
import SessionRestore from "@/components/shared/SessionRestore";
import { AuthProvider } from "@/features/auth/context/AuthProvider";
import type { User } from "@/features/auth/types";

interface AppLayoutProps {
  children: ReactNode;
  initialUser: User | null;
}

/** Layout persisten: tidak di-mount ulang saat pindah halaman. */
function AppLayout({ children, initialUser }: AppLayoutProps) {
  return (
    <AuthProvider initialUser={initialUser}>
      <SessionRestore />
      <MainLayout>{children}</MainLayout>
    </AuthProvider>
  );
}

export default AppLayout;
