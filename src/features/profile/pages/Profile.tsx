"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronRight,
  CircleHelp,
  LockKeyhole,
  LogIn,
  PencilLine,
  Trash2,
  UserRound,
} from "lucide-react";
import { Link } from "@/lib/navigation";
import { routes } from "@/config/routes";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePreferences } from "@/features/preferences/hooks/usePreferences";
import type {
  AppLanguage,
  AppTheme,
  TranslationKey,
} from "@/features/preferences/context/preferencesContext";

type ProfileMenuItem = {
  title: TranslationKey;
  description: TranslationKey;
  icon: LucideIcon;
  value?: TranslationKey;
  href?: string;
};

const profileSections: {
  id: "account" | "preferences" | "support";
  title: TranslationKey;
  items: ProfileMenuItem[];
}[] = [
  {
    id: "account",
    title: "profile.account",
    items: [
      {
        title: "profile.passwordSecurity",
        description: "profile.passwordDescription",
        icon: LockKeyhole,
        href: routes.security,
      },
    ],
  },
  {
    id: "preferences",
    title: "profile.preferences",
    items: [
      {
        title: "profile.about",
        description: "profile.aboutDescription",
        icon: CircleHelp,
        href: routes.about,
      },
      {
        title: "profile.howTo",
        description: "profile.howToDescription",
        icon: BookOpen,
        href: routes.features,
      },
    ],
  },
  {
    id: "support",
    title: "profile.support",
    items: [
      {
        title: "profile.startPhoto",
        description: "profile.startPhotoDescription",
        icon: Camera,
        href: routes.features,
      },
      {
        title: "profile.help",
        description: "profile.helpDescription",
        icon: CircleHelp,
        href: routes.features,
      },
    ],
  },
];

const avatarStorageKey = "fotoskuy.profile.avatar";
const maxAvatarSize = 1024 * 1024;

function readAvatar(): { avatar: string | null; error: TranslationKey | null } {
  try {
    const savedAvatar = localStorage.getItem(avatarStorageKey);
    return {
      avatar: savedAvatar?.startsWith("data:image/") ? savedAvatar : null,
      error: null,
    };
  } catch {
    return { avatar: null, error: "profile.photoStorageError" };
  }
}

function ProfileMenuRow({ item }: { item: ProfileMenuItem }) {
  const { t } = usePreferences();
  const { title, description, icon: Icon, href, value } = item;
  const content = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#171717]/10 bg-[#F8DDE0] text-[#9D3039]">
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{t(title)}</span>
        <span className="mt-0.5 block text-xs leading-5 text-[#242424]/55">
          {t(description)}
        </span>
      </span>
      {value ? (
        <span className="shrink-0 text-[10px] font-semibold text-[#9D3039]/75 sm:text-xs">
          {t(value)}
        </span>
      ) : (
        <ChevronRight size={17} className="shrink-0 text-[#9D3039]" />
      )}
    </>
  );

  if (href) {
    return (
      <Link
        to={href}
        className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-[#F8DDE0]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53946]"
      >
        {content}
      </Link>
    );
  }

  return (
    <div
      aria-disabled="true"
      className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 opacity-75"
    >
      {content}
    </div>
  );
}

function PreferencePicker<T extends AppLanguage | AppTheme>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: { value: T; label: TranslationKey }[];
  onChange: (value: T) => void;
}) {
  const { t } = usePreferences();

  return (
    <div className="px-3 py-4">
      <p className="mb-3 text-xs font-bold">{label}</p>
      <div
        role="group"
        aria-label={label}
        className={`grid gap-2 ${choices.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}
      >
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            aria-pressed={value === choice.value}
            onClick={() => onChange(choice.value)}
            className={`min-h-10 rounded-xl border px-2 py-2 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53946] ${
              value === choice.value
                ? "border-[#171717] bg-[#E53946] text-white shadow-[2px_2px_0_#171717]"
                : "border-[#171717]/15 bg-[#fffdf9] text-[#242424]/70 hover:bg-[#F8DDE0]"
            }`}
          >
            {t(choice.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Profile() {
  const { status, user, error } = useAuth();
  const { language, theme, setLanguage, setTheme, error: preferencesError, t } =
    usePreferences();
  const isAuthenticated = status === "authenticated" && user !== null;
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarState, setAvatarState] = useState(readAvatar);
  const avatar = avatarState.avatar;
  const avatarError = avatarState.error ? t(avatarState.error) : null;
  const setAvatarError = (key: TranslationKey) =>
    setAvatarState((current) => ({ ...current, error: key }));

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
      setAvatarError("profile.photoReadError");
      return;
    }
    if (file.size > maxAvatarSize) {
      setAvatarError("profile.photoTooLarge");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setAvatarError("profile.photoReadError");
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setAvatarError("profile.photoReadError");
        return;
      }

      try {
        localStorage.setItem(avatarStorageKey, reader.result);
        setAvatarState({ avatar: reader.result, error: null });
      } catch {
        setAvatarError("profile.photoStorageError");
      }
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    try {
      localStorage.removeItem(avatarStorageKey);
      setAvatarState({ avatar: null, error: null });
    } catch {
      setAvatarError("profile.photoStorageError");
    }
  };

  return (
    <LocalizedContent>
    <main className="min-h-screen px-4 pb-28 pt-32 text-[#242424] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#171717]/10 bg-white/80 px-3 py-1.5 text-[10px] font-black tracking-[0.18em] text-[#9D3039]">
            {t("profile.eyebrow")}
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            {t("profile.title")}
          </h1>
        </header>

        <section
          aria-label={t("profile.account")}
          className="rounded-3xl border-2 border-[#171717] bg-[#fffdf9] p-4 shadow-[5px_5px_0_#171717] sm:p-6"
        >
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label={t("profile.changePhoto")}
              title={t("profile.changePhoto")}
              className="group relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#171717] bg-[#F8DDE0] p-0 text-[#9D3039] shadow-[3px_3px_0_#171717] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E53946]"
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt={t("profile.profilePhoto")}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={28} />
              )}
              <span className="absolute inset-0 grid place-items-center bg-[#171717]/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Camera size={19} aria-hidden="true" />
              </span>
            </button>
            <div className="min-w-0 flex-1">
              {isAuthenticated ? (
                <>
                  <h2 className="break-words text-lg font-black sm:text-xl">
                    {user.name}
                  </h2>
                  <p className="mt-1 break-all text-sm text-[#242424]/60">
                    {user.email}
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-flex rounded-full bg-[#F8DDE0] px-2.5 py-1 text-[9px] font-black tracking-[0.12em] text-[#9D3039]">
                    {status === "loading"
                      ? t("profile.loading")
                      : t("profile.notLoggedIn")}
                  </span>
                  <p className="mt-2 text-sm leading-5 text-[#242424]/60">
                    {status === "loading"
                      ? t("profile.loginDescription")
                      : t("profile.loginRequired")}
                  </p>
                </>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="sr-only"
                aria-label={t("profile.profilePhoto")}
              />
              {isAuthenticated && (
              <Link
                to={routes.settingsProfile}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#fffdf9] px-4 py-2.5 text-sm font-bold shadow-[2px_2px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#F8DDE0]"
              >
                <PencilLine size={16} />
                {t("profile.editProfile")}
              </Link>
              )}
              {avatar && (
                <button
                  type="button"
                  onClick={removeAvatar}
                  aria-label={t("profile.removePhoto")}
                  title={t("profile.removePhoto")}
                  className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#171717] bg-[#F8DDE0] text-[#9D3039] shadow-[2px_2px_0_#171717] transition hover:-translate-y-0.5"
                >
                  <Trash2 size={16} />
                </button>
              )}
              {!isAuthenticated && status !== "loading" && (
                <Link
                  to={routes.login}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#E53946] px-4 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#C92F3B]"
                >
                  <LogIn size={16} />
                  {t("nav.login")}
                </Link>
              )}
            </div>
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[#242424]/50">
            {t("profile.photoStoredLocally")}
          </p>
          {avatarError && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[#E8A6AA] bg-[#FCEAEC] px-3 py-2 text-xs text-[#8F242D]"
            >
              {avatarError}
            </p>
          )}
        </section>

        {preferencesError && (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] p-4 text-sm leading-6 text-[#8F242D]"
          >
            {preferencesError}
          </p>
        )}
        {status === "unconfigured" && (
          <p
            role="status"
            className="mt-4 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] p-4 text-sm leading-6 text-[#8F242D]"
          >
            {t("profile.unconfigured")}
          </p>
        )}
        {status === "unavailable" && error && (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] p-4 text-sm leading-6 text-[#8F242D]"
          >
            {error}
          </p>
        )}

        <div className="mt-7 space-y-5">
          {profileSections.map(({ id, title, items }) => (
            <section
              key={id}
              aria-labelledby={`profile-${id}`}
              className="rounded-3xl border-2 border-[#171717] bg-white/90 p-3 shadow-[4px_4px_0_#171717] sm:p-4"
            >
              <h2
                id={`profile-${id}`}
                className="px-3 pb-2 pt-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#9D3039]"
              >
                {t(title)}
              </h2>
              <div className="divide-y divide-[#171717]/10">
                {items
                  .filter(
                    (item) =>
                      item.title !== "profile.passwordSecurity" ||
                      isAuthenticated
                  )
                  .map((item) => (
                    <ProfileMenuRow key={item.title} item={item} />
                  ))}
                {id === "account" && (
                  <PreferencePicker
                    label={t("profile.languageDescription")}
                    value={language}
                    onChange={setLanguage}
                    choices={[
                      { value: "id", label: "profile.languageIndonesian" },
                      { value: "en", label: "profile.languageEnglish" },
                    ]}
                  />
                )}
                {id === "preferences" && (
                  <PreferencePicker
                    label={t("profile.themeDescription")}
                    value={theme}
                    onChange={setTheme}
                    choices={[
                      { value: "default", label: "profile.themeDefault" },
                      { value: "light", label: "profile.themeLight" },
                      { value: "dark", label: "profile.themeDark" },
                    ]}
                  />
                )}
              </div>
            </section>
          ))}
        </div>

        <Link
          to={routes.home}
          className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#9D3039] transition hover:gap-3"
        >
          {t("profile.backHome")}
          <ArrowRight size={16} />
        </Link>
      </div>
    </main>
    </LocalizedContent>
  );
}

export default Profile;
