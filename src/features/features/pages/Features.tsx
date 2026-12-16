"use client";

import type { LucideIcon } from "lucide-react";
import {
  Aperture,
  ArrowDown,
  ArrowRight,
  Camera,
  Download,
  HeartHandshake,
  Images,
  KeyRound,
  LayoutTemplate,
  SlidersHorizontal,
  Timer,
  UsersRound,
  Video,
  WandSparkles,
} from "lucide-react";
import { Link } from "@/lib/navigation";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";

type GuideStep = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const photoModes: {
  title: string;
  label: string;
  description: string;
  guideId: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Photobooth",
    label: "PAKAI BINGKAI",
    description:
      "Pilih jumlah foto dan bingkai, atur filter atau efek, lalu edit hasil dan unduh semuanya dalam satu file ZIP. Semua bingkai bisa dipakai gratis.",
    guideId: "booth-guide",
    icon: Camera,
  },
  {
    title: "Foto Sendiri",
    label: "TANPA BINGKAI",
    description:
      "Ambil foto satu per satu atau rekam video. Pilih kamera, aktifkan mirror, atur kontras, filter, dan efek. Hasil bisa disimpan satu per satu.",
    guideId: "solo-guide",
    icon: Aperture,
  },
  {
    title: "LDR Room",
    label: "LDR · ROOM PRIVAT",
    description:
      "Buat room privat untuk dua akun, bagikan kode undangan, dan lihat foto pasangan yang diunggah ke room.",
    guideId: "ldr-guide",
    icon: HeartHandshake,
  },
];

const steps: GuideStep[] = [
  {
    number: "01",
    title: "Pilih jumlah foto",
    description:
      "Tentukan berapa foto yang ingin kamu ambil. Setelah dipilih, halaman otomatis mengarah ke pilihan bingkai.",
    icon: Images,
  },
  {
    number: "02",
    title: "Pilih bingkai",
    description:
      "Pilih gaya bingkai favoritmu. Kalau bingkai punya jumlah foto khusus, jumlah sesi akan menyesuaikan otomatis.",
    icon: LayoutTemplate,
  },
  {
    number: "03",
    title: "Siapkan kamera",
    description:
      "Izinkan akses kamera, lalu pilih filter atau efek untuk pratinjau. Kamu juga bisa menyalakan Live Photo atau mengunggah foto, GIF, dan video dari galeri.",
    icon: SlidersHorizontal,
  },
  {
    number: "04",
    title: "Mulai dan berpose",
    description:
      "Tekan tombol kamera dan ikuti hitung mundur 3–2–1. Foto diambil berurutan sampai jumlahnya terpenuhi; kamu bisa mengulang foto jika perlu.",
    icon: Timer,
  },
  {
    number: "05",
    title: "Edit dan cek hasil",
    description:
      "Preview terbuka otomatis setelah jepretan terakhir. Edit tiap foto, ganti filter atau efek, sesuaikan warna bingkai Klasik, dan buat GIF slideshow untuk beberapa foto.",
    icon: WandSparkles,
  },
  {
    number: "06",
    title: "Unduh satu file ZIP",
    description:
      "Tekan Unduh Semua Foto (ZIP). Isinya foto editan dan asli, hasil berbingkai, GIF, serta video atau klip Live Photo jika tersedia.",
    icon: Download,
  },
];

const soloSteps: GuideStep[] = [
  {
    number: "01",
    title: "Buka kamera Foto Sendiri",
    description:
      "Masuk ke Foto Sendiri, izinkan akses kamera, lalu pilih kamera yang ingin digunakan dari pengaturan kamera.",
    icon: Camera,
  },
  {
    number: "02",
    title: "Atur tampilan kamera",
    description:
      "Di Pengaturan Kamera, nyalakan atau matikan mirror, sesuaikan kontras, dan pilih mode Foto atau Video. Buka Filter dan Efek untuk mengatur tampilan.",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    title: "Ambil foto atau rekam video",
    description:
      "Tekan tombol kamera untuk mengambil foto. Untuk video, pilih mode Video lalu mulai dan hentikan rekaman dari tombol yang sama.",
    icon: Video,
  },
  {
    number: "04",
    title: "Simpan hasil",
    description:
      "Hasil akan muncul di bagian Hasil Foto & Video. Simpan satu per satu; di HP/iPad, gunakan menu berbagi untuk memilih Simpan Gambar atau menyimpan video.",
    icon: Download,
  },
];

const ldrSteps: GuideStep[] = [
  {
    number: "01",
    title: "Buat room",
    description:
      "Semua pengguna dapat membuat sesi tanpa paket atau status berbayar.",
    icon: KeyRound,
  },
  {
    number: "02",
    title: "Bagikan kode room",
    description:
      "Setelah room dibuat, bagikan kode undangan kepada pasangan yang akan ikut sesi.",
    icon: HeartHandshake,
  },
  {
    number: "03",
    title: "Pasangan login dan bergabung",
    description:
      "Pasangan masuk ke akun Fotoskuy, lalu memasukkan nama panggilan dan kode room.",
    icon: UsersRound,
  },
  {
    number: "04",
    title: "Bagikan foto dari jarak jauh",
    description:
      "Unggah foto dari perangkat masing-masing. Foto baru muncul otomatis untuk anggota room.",
    icon: Camera,
  },
];

function GuideSteps({ steps }: { steps: GuideStep[] }) {
  return (
    <ol className="mt-5 grid gap-3 sm:grid-cols-2">
      {steps.map(({ number, title, description, icon: Icon }) => (
        <li
          key={number}
          className="rounded-2xl border-2 border-[#171717] bg-[#fffdf9]/90 p-4 shadow-[3px_3px_0_#171717] sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-[#171717] bg-[#F8DDE0] text-[#9D3039]">
              <Icon size={19} />
            </span>
            <span className="text-xs font-black tracking-[0.16em] text-[#E53946]">
              {number}
            </span>
          </div>
          <h3 className="mt-4 font-black">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-[#242424]/65 sm:text-sm sm:leading-6">
            {description}
          </p>
        </li>
      ))}
    </ol>
  );
}

function Features() {
  return (
    <LocalizedContent>
    <main className="min-h-screen px-5 pb-28 pt-32 text-[#242424] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#171717]/15 bg-white/75 px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-[#9D3039]">
              HOW TO USE <span className="text-[#E53946]">/</span> 6 STEPS
            </p>
            <h1 className="text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Dari pilih foto
              <span className="block text-[#E53946]">
                sampai siap disimpan.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-6 text-[#242424]/60 sm:text-base">
              Ikuti alur ini dari atas ke bawah. Setiap langkah membawa kamu
              lebih dekat ke hasil foto yang siap dibawa pulang.
            </p>
          </div>

          <div
            aria-hidden="true"
            className="hidden shrink-0 items-center gap-2 rounded-full border-2 border-[#171717] bg-white/75 px-4 py-3 text-[10px] font-black tracking-[0.14em] shadow-[3px_3px_0_#171717] sm:flex"
          >
            <span>SETUP</span>
            <ArrowRight size={14} className="text-[#E53946]" />
            <span>CAPTURE</span>
            <ArrowRight size={14} className="text-[#E53946]" />
            <span>SAVE</span>
          </div>
        </header>

        <section aria-labelledby="photo-modes-heading" className="mb-12">
          <div className="mb-5">
            <p className="text-[10px] font-black tracking-[0.2em] text-[#9D3039]">
              PILIH CARA FOTO
            </p>
            <h2
              id="photo-modes-heading"
              className="mt-2 text-2xl font-black tracking-tight sm:text-3xl"
            >
              Mau foto yang mana?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#242424]/60">
              Pakai bingkai, foto sendiri tanpa frame, atau lihat rencana sesi
              foto jarak jauh.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {photoModes.map(({ title, label, description, guideId, icon: Icon }) => (
              <a
                key={title}
                href={`#${guideId}`}
                className="group flex h-full flex-col rounded-2xl border-2 border-[#171717] bg-[#fffdf9]/90 p-5 shadow-[4px_4px_0_#171717] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E53946]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#171717] bg-[#F8DDE0] text-[#9D3039]">
                    <Icon size={21} />
                  </span>
                  <span className="rounded-full bg-[#F4F0EC] px-3 py-1.5 text-[9px] font-black tracking-[0.12em] text-[#9D3039]">
                    {label}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-black">{title}</h3>
                <p className="mt-2 flex-1 text-xs leading-5 text-[#242424]/65 sm:text-sm sm:leading-6">
                  {description}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#9D3039]">
                  Lihat cara
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section
          id="booth-guide"
          aria-labelledby="booth-guide-heading"
          className="mx-auto max-w-4xl scroll-mt-24"
        >
          <h2
            id="booth-guide-heading"
            className="mb-5 text-2xl font-black tracking-tight sm:text-3xl"
          >
            Cara menggunakan Photobooth
          </h2>
          <ol className="space-y-5">
            {steps.map(({ number, title, description, icon: Icon }, index) => (
              <li
                key={number}
                className="relative pl-[4.25rem] sm:pl-[5.25rem]"
              >
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-1.35rem] left-[1.05rem] top-[4.5rem] w-0.5 bg-[#171717]/15"
                  />
                )}
                <span className="absolute left-0 top-4 z-10 grid h-10 w-10 place-items-center rounded-xl border-2 border-[#171717] bg-[#E53946] text-white shadow-[3px_3px_0_#171717] sm:h-12 sm:w-12 sm:rounded-2xl">
                  <Icon size={20} strokeWidth={2.1} />
                </span>

                <div className="relative rounded-2xl border-2 border-[#171717] bg-[#fffdf9]/90 p-4 shadow-[4px_4px_0_#171717] transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-black tracking-[0.18em] text-[#9D3039]">
                      STEP {number} <span className="text-[#242424]/30">/ 06</span>
                    </span>
                    <span className="rounded-full bg-[#F8DDE0] px-3 py-1 text-[9px] font-bold tracking-[0.12em] text-[#9D3039]">
                      {index < 3
                        ? "SETUP"
                        : index === 3
                          ? "CAPTURE"
                          : index === 4
                            ? "REVIEW"
                            : "DOWNLOAD"}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-black leading-tight sm:text-xl">
                    {title}
                  </h2>
                  <p className="mt-2 max-w-3xl text-xs leading-5 text-[#242424]/65 sm:text-sm sm:leading-6">
                    {description}
                  </p>
                </div>

                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-1.65rem] left-[0.35rem] z-20 grid h-6 w-6 place-items-center rounded-full border border-[#171717] bg-[#fffdf9] text-[#E53946] sm:left-[0.45rem]"
                  >
                    <ArrowDown size={13} strokeWidth={2.5} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>

        <p className="mx-auto mt-8 max-w-4xl pl-[4.25rem] text-xs leading-5 text-[#242424]/50 sm:pl-[5.25rem]">
          Foto dan video yang diunggah tetap ikut masuk ke arsip ZIP bersama
          hasil sesi.
        </p>

        <section
          id="solo-guide"
          aria-labelledby="solo-guide-heading"
          className="mx-auto mt-16 max-w-4xl scroll-mt-24"
        >
          <p className="text-[10px] font-black tracking-[0.2em] text-[#9D3039]">
            TANPA BINGKAI
          </p>
          <h2
            id="solo-guide-heading"
            className="mt-2 text-2xl font-black tracking-tight sm:text-3xl"
          >
            Cara menggunakan Foto Sendiri
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#242424]/60">
            Ambil foto atau video biasa, atur kamera dan efeknya, lalu simpan
            hasil tanpa frame.
          </p>
          <GuideSteps steps={soloSteps} />
          <Link
            to="/quick-camera"
            className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#242424] px-5 py-3 text-sm font-bold text-white shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#E53946]"
          >
            Buka Foto Sendiri
            <ArrowRight size={16} />
          </Link>
        </section>

        <section
          id="ldr-guide"
          aria-labelledby="ldr-guide-heading"
          className="mx-auto mt-16 max-w-4xl scroll-mt-24 rounded-[28px] border-2 border-[#171717] bg-[#F4ECE5] p-5 shadow-[5px_5px_0_#171717] sm:p-8"
        >
          <p className="text-[10px] font-black tracking-[0.2em] text-[#9D3039]">
            LDR ROOM · PRIVAT
          </p>
          <h2
            id="ldr-guide-heading"
            className="mt-2 text-2xl font-black tracking-tight sm:text-3xl"
          >
            Cara menggunakan LDR Room
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#242424]/60">
            Buat room privat untuk dua akun, bagikan kode undangan, dan unggah
            foto yang dapat dilihat bersama.
          </p>
          <GuideSteps steps={ldrSteps} />
          <p
            role="status"
            className="mt-5 rounded-2xl border border-[#171717]/15 bg-white/80 p-4 text-xs leading-5 text-[#242424]/65 sm:text-sm sm:leading-6"
          >
            Room aktif selama 24 jam. Hanya dua akun yang bergabung dapat
            melihat foto di dalam room; pembaruan foto terjadi otomatis.
          </p>
          <Link
            to="/ldr"
            className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#F8DDE0] px-5 py-3 text-sm font-bold text-[#9D3039] shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#f4cbd0]"
          >
            Lihat halaman LDR
            <ArrowRight size={16} />
          </Link>
        </section>

        <div className="mt-10 flex justify-center">
          <Link
            to="/booth"
            className="inline-flex items-center gap-3 rounded-full border-2 border-[#171717] bg-[#242424] px-7 py-4 font-semibold text-white shadow-[4px_4px_0_#171717] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E53946]"
          >
            <Camera size={19} />
            Mulai Sesi Foto
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
    </LocalizedContent>
  );
}

export default Features;
