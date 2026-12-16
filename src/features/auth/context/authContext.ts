"use client";

import { createContext } from "react";
import type {
  AuthStatus,
  LoginCredentials,
  RegisterCredentials,
  User,
} from "../types";

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  /** Pesan error terakhir dari aksi auth (sudah dalam bahasa Indonesia). */
  error: string | null;
  /** Pesan informasi (mis. "cek email untuk konfirmasi"). */
  notice: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  /** "signed-in" = sesi aktif; "confirm" = perlu konfirmasi email; false = gagal. */
  register: (
    credentials: RegisterCredentials
  ) => Promise<"signed-in" | "confirm" | false>;
  logout: () => Promise<boolean>;
  refreshSession: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  updateName: (name: string) => Promise<boolean>;
  clearMessages: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
