"use client";

import { Link } from "@/lib/navigation";
import { ArrowRight, Camera } from "lucide-react";
const item = "/assets/images/item.png";
import { usePreferences } from "@/features/preferences/hooks/usePreferences";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";

function Home() {
  const { t } = usePreferences();

  return (
    <LocalizedContent>
    <main className="text-[#242424] overflow-hidden">

      {/* HERO SECTION */}
      <section className="min-h-screen flex items-center px-6 md:px-12 lg:px-20 pt-32 pb-20">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 items-center gap-14">

          {/* LEFT CONTENT */}
          <div className="animate-fade-in">

            <div className="inline-flex items-center gap-2  px-4 py-2 mb-8">
              

              <span className="inline-block border-2 border-black bg-[#E53935] px-3 py-1 text-xs sm:text-sm font-black tracking-wide text-white shadow-[3px_3px_0px_#000]">
                {t("home.studioTag")}
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tight leading-[1.05]">
              {t("home.titleStart")}
              <br />

              <span className="text-[#B69B83]">
                {t("home.titleMoment")}
              </span>
              <br />

              {t("home.titleEnd")}
              <br />

              {" "}
              <span className="inline-block border-2 rounded-4xl border-black bg-[#E53935] px-3 py-1 text-white shadow-[4px_4px_0px_#000]">
                Fotoskuy.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base sm:text-lg leading-relaxed text-[#242424]/60">
              {t("home.description")}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-9">
              <Link
                to="/booth"
                className="
                  inline-flex items-center gap-3
                  rounded-full bg-[#242424]
                  px-7 py-4
                  text-white font-semibold
                  hover:bg-[#B69B83]
                  transition-all duration-300
                  hover:-translate-y-1
                "
              >
                <Camera size={19} />
                {t("home.startSession")}
                <ArrowRight size={18} />
              </Link>
            </div>

            <p className="mt-6 text-sm text-[#242424]/45">
              {t("home.disclaimer")}
            </p>
          </div>

          {/* GAMBAR FOTOBOX */}
          <div className="relative flex justify-center lg:justify-end">

            <div className="absolute top-10 right-5 w-64 h-64 bg-[#D8C8B8]/40 rounded-full blur-3xl" />

            <div className="relative w-full max-w-[480px]">

              <img
                src={item}
                alt="Fotobox Fotoskuy"
                className="w-full h-auto object-contain animate-photobooth-swing"
              />

            </div>
          </div>

        </div>
      </section>

      {/* SECOND SECTION - BANNER */}
      <section className="px-6 md:px-12 lg:px-20 pb-24">
        <div className="max-w-7xl mx-auto">

          {/* Banner content will be added here */}

        </div>
      </section>

    </main>
    </LocalizedContent>
  );
}

export default Home;
