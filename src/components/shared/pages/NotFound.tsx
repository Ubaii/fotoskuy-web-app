"use client";

import { Link } from "@/lib/navigation";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";
import { routes } from "@/config/routes";

function NotFound() {
  return (
    <LocalizedContent>
    <main className="grid min-h-screen place-items-center px-5 text-center text-[#242424]">
      <section>
        <p className="retro-brand text-5xl">404</p>
        <h1 className="mt-4 text-2xl font-bold">Halaman tidak ditemukan</h1>
        <Link
          className="mt-6 inline-block border-2 border-[#171717] bg-[#242424] px-5 py-3 font-semibold text-white shadow-[3px_3px_0_#171717]"
          to={routes.home}
        >
          Kembali ke beranda
        </Link>
      </section>
    </main>
    </LocalizedContent>
  );
}

export default NotFound;
