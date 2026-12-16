"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { ComponentType, InputHTMLAttributes } from "react";

type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  icon: ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  /** Tampilkan tombol lihat/sembunyikan untuk input password. */
  revealable?: boolean;
};

/** Field form bergaya Fotoskuy (label + ikon + input) yang dipakai halaman auth. */
export default function AuthField({
  label,
  icon: Icon,
  revealable = false,
  type = "text",
  ...inputProps
}: AuthFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const inputType = revealable && revealed ? "text" : type;

  return (
    <label className="block">
      <span className="text-xs font-bold tracking-wide text-[#242424]/75">
        {label}
      </span>
      <span className="relative mt-2 block">
        <Icon
          aria-hidden="true"
          size={17}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9D7B5F]"
        />
        <input
          {...inputProps}
          type={inputType}
          className={`block w-full rounded-2xl border-2 border-[#171717]/15 bg-white py-3.5 pl-11 text-sm outline-none transition focus:border-[#E53946] focus:ring-4 focus:ring-[#E53946]/10 disabled:bg-[#F3EEE8] ${
            revealable ? "pr-12" : "pr-4"
          }`}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setRevealed((current) => !current)}
            aria-label={revealed ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={revealed}
            tabIndex={-1}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#9D7B5F] transition hover:bg-[#F8DDE0] hover:text-[#9D3039] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53946]"
          >
            {revealed ? (
              <EyeOff size={17} aria-hidden="true" />
            ) : (
              <Eye size={17} aria-hidden="true" />
            )}
          </button>
        )}
      </span>
    </label>
  );
}

export const authSubmitClass =
  "group mt-2 flex w-full items-center justify-between rounded-2xl border-2 border-[#171717] bg-[#E53946] px-5 py-4 font-bold text-white shadow-[4px_4px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#C92F3B] disabled:cursor-not-allowed disabled:opacity-50";

export const authErrorClass =
  "mb-4 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] px-4 py-3 text-sm text-[#8F242D]";

export const authNoticeClass =
  "mb-4 rounded-2xl border border-[#A8D8B9] bg-[#ECF8F0] px-4 py-3 text-sm text-[#23633A]";
