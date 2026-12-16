"use client";

import type { ReactNode } from "react";
import { Camera, Heart, Sparkles } from "lucide-react";
import { Link } from "@/lib/navigation";
import { routes } from "@/config/routes";
const fotoskuyLogo = "/assets/logo/fotoskuy.png";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";

type AuthPageLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

function AuthPageLayout({
  eyebrow,
  title,
  description,
  children,
}: AuthPageLayoutProps) {
  return (
    <LocalizedContent>
    <main className="relative min-h-screen overflow-hidden px-4 pb-14 pt-28 text-[#171717] sm:px-6 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-28 h-80 w-80 rounded-full bg-[#E53946]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-8 h-96 w-96 rounded-full bg-[#D8C8B8]/45 blur-3xl"
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-10rem)] max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="hidden lg:block">
          <Link
            to={routes.home}
            className="inline-flex items-center gap-3"
            aria-label="Fotoskuy, kembali ke beranda"
          >
            <img
              src={fotoskuyLogo}
              alt=""
              className="h-12 w-12 object-contain"
            />
            <span className="retro-brand text-xl">fotoskuy</span>
          </Link>

          <p className="mt-12 inline-flex items-center gap-2 rounded-full border border-[#171717]/10 bg-white/75 px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-[#9D3039]">
            <Sparkles size={14} />
            RUANG KECIL BUAT KENANGAN BESAR
          </p>
          <h2 className="mt-6 max-w-xl text-5xl font-black leading-[1.08] tracking-tight xl:text-6xl">
            Momenmu
            <br />
            punya tempat
            <br />
            <span className="text-[#E53946]">di sini.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-[#242424]/65">
            Masuk, pilih bingkai favorit, lalu abadikan cerita kecilmu dalam
            foto yang bisa disimpan dan dikenang.
          </p>

          <div className="relative mt-10 h-64 max-w-lg">
            <div className="absolute inset-x-8 top-6 h-52 rotate-[-4deg] rounded-[28px] border-2 border-[#171717] bg-[#F8DDE0] shadow-[6px_6px_0_#171717]" />
            <div className="absolute left-12 top-0 w-48 rotate-[-7deg] rounded-[22px] border-2 border-[#171717] bg-[#fffdf9] p-3 shadow-[5px_5px_0_#171717]">
              <div className="grid aspect-[4/3] place-items-center rounded-[14px] bg-[#E8D8CB]">
                <Camera size={42} strokeWidth={1.5} className="text-[#9D7B5F]" />
              </div>
              <p className="mt-3 text-center text-[10px] font-bold tracking-[0.16em]">
                SATU FRAME, BANYAK CERITA
              </p>
            </div>
            <div className="absolute right-10 top-12 w-48 rotate-[7deg] rounded-[22px] border-2 border-[#171717] bg-[#171717] p-4 text-white shadow-[5px_5px_0_#E53946]">
              <div className="flex h-28 items-center justify-center rounded-[14px] bg-[#E53946]">
                <Heart size={38} fill="white" strokeWidth={1.5} />
              </div>
              <p className="mt-3 text-center text-xs font-semibold">
                Dibuat bareng Fotoskuy
              </p>
            </div>
            <span className="absolute bottom-1 left-4 rotate-[-8deg] rounded-full border-2 border-[#171717] bg-[#fffdf9] px-4 py-2 text-xs font-bold shadow-[3px_3px_0_#171717]">
              klik · jepret · kenang
            </span>
          </div>
        </aside>

        <section className="mx-auto w-full max-w-[510px] rounded-[30px] border-2 border-[#171717] bg-[#fffdf9]/95 p-6 shadow-[7px_7px_0_#171717] backdrop-blur sm:p-9">
          <div className="mb-7 flex items-center justify-between lg:hidden">
            <Link
              to={routes.home}
              className="inline-flex items-center gap-2"
              aria-label="Fotoskuy, kembali ke beranda"
            >
              <img
                src={fotoskuyLogo}
                alt=""
                className="h-10 w-10 object-contain"
              />
              <span className="retro-brand text-base">fotoskuy</span>
            </Link>
            <span className="rounded-full bg-[#F8DDE0] px-3 py-1.5 text-[9px] font-bold tracking-[0.16em] text-[#9D3039]">
              AKUN FOTOSKUY
            </span>
          </div>

          <div className="mb-6 hidden lg:block">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F8DDE0] px-3 py-1.5 text-[9px] font-bold tracking-[0.16em] text-[#9D3039]">
              <Heart size={12} />
              AKUN FOTOSKUY
            </span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9D7B5F]">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#242424]/60">
            {description}
          </p>

          <div className="mt-7">{children}</div>
        </section>
      </div>
    </main>
    </LocalizedContent>
  );
}

export default AuthPageLayout;
