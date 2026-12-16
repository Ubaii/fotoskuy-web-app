"use client";

import { Link } from "@/lib/navigation";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";
import { routes } from "@/config/routes";

function Unauthorized() {
  return (
    <LocalizedContent>
    <main className="grid min-h-screen place-items-center px-5 text-center text-[#242424]">
      <section className="max-w-md">
        <h1 className="text-3xl font-bold">Akses belum diizinkan</h1>
        <p className="mt-3 text-[#242424]/65">
          Masuk ke akun yang memiliki akses, lalu coba lagi.
        </p>
        <Link
          className="mt-6 inline-block border-2 border-[#171717] bg-[#242424] px-5 py-3 font-semibold text-white shadow-[3px_3px_0_#171717]"
          to={routes.login}
        >
          Masuk
        </Link>
      </section>
    </main>
    </LocalizedContent>
  );
}

export default Unauthorized;
