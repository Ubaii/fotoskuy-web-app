"use client";

import { createContext } from "react";
import type { ReactNode } from "react";

export type AppLanguage = "id" | "en";
export type AppTheme = "default" | "light" | "dark";

export type TranslationKey =
  | "nav.home"
  | "nav.about"
  | "nav.features"
  | "nav.booth"
  | "nav.solo"
  | "nav.ldr"
  | "nav.login"
  | "nav.register"
  | "nav.profile"
  | "nav.logout"
  | "nav.main"
  | "nav.mobile"
  | "nav.account"
  | "nav.homeLabel"
  | "home.studioTag"
  | "home.titleStart"
  | "home.titleMoment"
  | "home.titleEnd"
  | "home.description"
  | "home.startSession"
  | "home.disclaimer"
  | "profile.eyebrow"
  | "profile.title"
  | "profile.account"
  | "profile.loading"
  | "profile.notLoggedIn"
  | "profile.loginDescription"
  | "profile.loginRequired"
  | "profile.showAccount"
  | "profile.name"
  | "profile.email"
  | "profile.profilePhoto"
  | "profile.editProfile"
  | "profile.changePhoto"
  | "profile.removePhoto"
  | "profile.photoStoredLocally"
  | "profile.photoTooLarge"
  | "profile.photoReadError"
  | "profile.photoStorageError"
  | "profile.settings"
  | "profile.passwordSecurity"
  | "profile.passwordDescription"
  | "profile.language"
  | "profile.languageDescription"
  | "profile.preferences"
  | "profile.about"
  | "profile.aboutDescription"
  | "profile.theme"
  | "profile.themeDescription"
  | "profile.howTo"
  | "profile.howToDescription"
  | "profile.support"
  | "profile.startPhoto"
  | "profile.startPhotoDescription"
  | "profile.help"
  | "profile.helpDescription"
  | "profile.themeDefault"
  | "profile.themeLight"
  | "profile.themeDark"
  | "profile.languageIndonesian"
  | "profile.languageEnglish"
  | "profile.accountActive"
  | "profile.accountDetails"
  | "profile.unconfigured"
  | "profile.backHome"
  | "preferences.readError"
  | "preferences.languageSaveError"
  | "preferences.themeSaveError";

export interface PreferencesContextValue {
  language: AppLanguage;
  theme: AppTheme;
  error: string | null;
  setLanguage: (language: AppLanguage) => void;
  setTheme: (theme: AppTheme) => void;
  t: (key: TranslationKey) => string;
  localize: (node: ReactNode) => ReactNode;
}

export const PreferencesContext =
  createContext<PreferencesContextValue | null>(null);
