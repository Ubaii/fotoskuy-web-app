"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { PreferencesContext } from "./preferencesContext";
import type {
  AppLanguage,
  AppTheme,
  TranslationKey,
} from "./preferencesContext";
import { localizeTree } from "../data/localization";

const translations: Record<TranslationKey, { id: string; en: string }> = {
  "nav.home": { id: "Home", en: "Home" },
  "nav.about": { id: "About", en: "About" },
  "nav.features": { id: "How to Use", en: "How to Use" },
  "nav.booth": { id: "Photobooth", en: "Photobooth" },
  "nav.solo": { id: "Foto", en: "Photo" },
  "nav.ldr": { id: "LDR Room", en: "LDR Room" },
  "nav.login": { id: "Masuk", en: "Log in" },
  "nav.register": { id: "Daftar", en: "Sign up" },
  "nav.profile": { id: "Profil", en: "Profile" },
  "nav.logout": { id: "Keluar", en: "Log out" },
  "nav.main": { id: "Navigasi utama", en: "Main navigation" },
  "nav.mobile": { id: "Navigasi utama mobile", en: "Mobile navigation" },
  "nav.account": { id: "Masuk atau daftar", en: "Log in or sign up" },
  "nav.homeLabel": { id: "Fotoskuy Beranda", en: "Fotoskuy Home" },
  "home.studioTag": {
    id: "STUDIO FOTOBOX VIRTUALMU",
    en: "YOUR VIRTUAL PHOTOBOOTH STUDIO",
  },
  "home.titleStart": { id: "Bikin setiap", en: "Make every" },
  "home.titleMoment": { id: "momenmu", en: "moment" },
  "home.titleEnd": { id: "jadi foto bersama", en: "a photo with" },
  "home.description": {
    id: "Abadikan momen favoritmu jadi strip foto yang kece. Gampang, seru, dan estetik—semuanya ada di satu tempat.",
    en: "Turn your favorite moments into a photo strip. Easy, fun, and stylish—all in one place.",
  },
  "home.startSession": { id: "Mulai Sesi Foto", en: "Start a Photo Session" },
  "home.disclaimer": {
    id: "Nggak perlu pasang apa-apa. Jepret aja dan nikmati hasilnya.",
    en: "No app to install. Just take photos and enjoy the results.",
  },
  "profile.eyebrow": { id: "FOTOSKUY / AKUN", en: "FOTOSKUY / ACCOUNT" },
  "profile.title": { id: "Profil", en: "Profile" },
  "profile.account": { id: "Akun", en: "Account" },
  "profile.loading": { id: "MEMERIKSA AKUN", en: "CHECKING ACCOUNT" },
  "profile.notLoggedIn": { id: "BELUM LOGIN", en: "NOT SIGNED IN" },
  "profile.loginDescription": {
    id: "Masuk untuk menghubungkan dan melihat informasi profil.",
    en: "Log in to link and view your profile information.",
  },
  "profile.loginRequired": {
    id: "Masuk untuk melihat profil",
    en: "Log in to view your profile",
  },
  "profile.showAccount": {
    id: "Lihat informasi akun yang terhubung dengan Fotoskuy.",
    en: "View the account information linked to Fotoskuy.",
  },
  "profile.name": { id: "Nama", en: "Name" },
  "profile.email": { id: "Email", en: "Email" },
  "profile.profilePhoto": { id: "Foto profil", en: "Profile photo" },
  "profile.editProfile": { id: "Edit profil", en: "Edit profile" },
  "profile.changePhoto": { id: "Pilih dari galeri", en: "Choose from gallery" },
  "profile.removePhoto": { id: "Hapus foto", en: "Remove photo" },
  "profile.photoStoredLocally": {
    id: "Foto disimpan lokal di browser ini.",
    en: "Photo is stored locally in this browser.",
  },
  "profile.photoTooLarge": {
    id: "Ukuran foto maksimal 1 MB.",
    en: "The photo must be 1 MB or smaller.",
  },
  "profile.photoReadError": {
    id: "Foto tidak dapat dibaca. Coba pilih gambar lain.",
    en: "The photo could not be read. Try another image.",
  },
  "profile.photoStorageError": {
    id: "Foto tidak dapat disimpan di browser ini.",
    en: "The photo could not be saved in this browser.",
  },
  "profile.settings": { id: "Pengaturan akun", en: "Account settings" },
  "profile.passwordSecurity": {
    id: "Kata sandi & keamanan",
    en: "Password & security",
  },
  "profile.passwordDescription": {
    id: "Atur keamanan akunmu",
    en: "Manage your account security",
  },
  "profile.language": { id: "Bahasa", en: "Language" },
  "profile.languageDescription": {
    id: "Bahasa tampilan aplikasi",
    en: "App display language",
  },
  "profile.preferences": { id: "Preferensi", en: "Preferences" },
  "profile.about": { id: "Tentang Fotoskuy", en: "About Fotoskuy" },
  "profile.aboutDescription": {
    id: "Kenali cerita di balik Fotoskuy",
    en: "Discover the story behind Fotoskuy",
  },
  "profile.theme": { id: "Tema", en: "Theme" },
  "profile.themeDescription": {
    id: "Pilih tampilan yang nyaman untukmu",
    en: "Choose the look that works for you",
  },
  "profile.howTo": { id: "Panduan penggunaan", en: "How to use" },
  "profile.howToDescription": {
    id: "Pelajari mode foto, kamera, dan LDR",
    en: "Learn about photo modes, camera, and LDR",
  },
  "profile.support": { id: "Bantuan", en: "Support" },
  "profile.startPhoto": { id: "Mulai sesi foto", en: "Start a photo session" },
  "profile.startPhotoDescription": {
    id: "Pilih photobooth atau foto sendiri",
    en: "Choose Photobooth or Solo Photo",
  },
  "profile.help": { id: "Pusat bantuan", en: "Help center" },
  "profile.helpDescription": {
    id: "Lihat panduan penggunaan Fotoskuy",
    en: "Read the Fotoskuy user guide",
  },
  "profile.themeDefault": { id: "Default", en: "Default" },
  "profile.themeLight": { id: "Terang", en: "Light" },
  "profile.themeDark": { id: "Gelap", en: "Dark" },
  "profile.languageIndonesian": { id: "Indonesia", en: "Indonesian" },
  "profile.languageEnglish": { id: "Inggris", en: "English" },
  "profile.accountActive": { id: "AKUN AKTIF", en: "ACTIVE ACCOUNT" },
  "profile.accountDetails": {
    id: "Informasi profil ditampilkan dari akun yang sedang masuk.",
    en: "Profile information is shown from the signed-in account.",
  },
  "profile.unconfigured": {
    id: "Login belum aktif karena backend belum dikonfigurasi.",
    en: "Log in is unavailable until the backend is configured.",
  },
  "profile.backHome": { id: "Kembali ke beranda", en: "Back to home" },
  "preferences.readError": {
    id: "Preferensi tidak dapat dibaca dari penyimpanan browser.",
    en: "Preferences could not be read from browser storage.",
  },
  "preferences.languageSaveError": {
    id: "Bahasa tidak dapat disimpan di browser ini.",
    en: "The language could not be saved in this browser.",
  },
  "preferences.themeSaveError": {
    id: "Tema tidak dapat disimpan di browser ini.",
    en: "The theme could not be saved in this browser.",
  },
};

const languageStorageKey = "fotoskuy.language";
const themeStorageKey = "fotoskuy.theme";

interface PreferencesState {
  language: AppLanguage;
  theme: AppTheme;
  errorKey: TranslationKey | null;
  /** false selama render server / sebelum localStorage dibaca di browser. */
  loaded: boolean;
}

const defaultPreferences: PreferencesState = {
  language: "id",
  theme: "default",
  errorKey: null,
  loaded: false,
};

function readPreferences(): PreferencesState {
  try {
    const storedLanguage = localStorage.getItem(languageStorageKey);
    const storedTheme = localStorage.getItem(themeStorageKey);
    return {
      language:
        storedLanguage === "id" || storedLanguage === "en"
          ? storedLanguage
          : "id",
      theme:
        storedTheme === "default" ||
        storedTheme === "light" ||
        storedTheme === "dark"
          ? storedTheme
          : "default",
      errorKey: null,
      loaded: true,
    };
  } catch {
    return {
      language: "id",
      theme: "default",
      errorKey: "preferences.readError",
      loaded: true,
    };
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  // Render pertama (server & hydration) selalu memakai default; preferensi
  // tersimpan dibaca setelah mount supaya HTML server cocok dengan client.
  const [preferences, setPreferences] = useState(defaultPreferences);
  const { language, theme, errorKey, loaded } = preferences;

  useEffect(() => {
    setPreferences(readPreferences());
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.lang = language;
    if (theme === "default") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = theme;
    }
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [language, theme, loaded]);

  const setLanguage = useCallback(
    (nextLanguage: AppLanguage) => {
      try {
        localStorage.setItem(languageStorageKey, nextLanguage);
        setPreferences((current) => ({
          ...current,
          language: nextLanguage,
          errorKey: null,
        }));
      } catch {
        setPreferences((current) => ({
          ...current,
          errorKey: "preferences.languageSaveError",
        }));
      }
    },
    []
  );

  const setTheme = useCallback(
    (nextTheme: AppTheme) => {
      try {
        localStorage.setItem(themeStorageKey, nextTheme);
        setPreferences((current) => ({
          ...current,
          theme: nextTheme,
          errorKey: null,
        }));
      } catch {
        setPreferences((current) => ({
          ...current,
          errorKey: "preferences.themeSaveError",
        }));
      }
    },
    []
  );

  const t = useCallback(
    (key: TranslationKey) => translations[key][language],
    [language]
  );
  const localize = useCallback(
    (node: ReactNode) => localizeTree(node, language),
    [language]
  );
  const error = errorKey ? translations[errorKey][language] : null;

  return (
    <PreferencesContext.Provider
      value={{ language, theme, error, setLanguage, setTheme, t, localize }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}
