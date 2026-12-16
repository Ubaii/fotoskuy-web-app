"use client";

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "@/lib/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Search,
  Sparkles,
} from "lucide-react";

const racingFrame =
  "/assets/frame/special/Bingkai%20Foto%20Balap%20Kartun%20Ceria.png";
const adventureFrame =
  "/assets/frame/special/Bingkai%20Foto%20Ceria%20Tema%20Petualangan.png";
const spaceCowboyFrame =
  "/assets/frame/special/Bingkai%20Foto%20Koboi%20Antariksa%20Ceria.png";
const kittyFrame =
  "/assets/frame/special/Bingkai_Foto_Kucing_Kawaii_Merah_Muda-removebg-preview.png";
const archiveMemoryFrame = "/assets/frame/special/archivememory.png";
const barcodeFrame = "/assets/frame/special/barcode.png";
const fotoskuyFrameOne = "/assets/frame/special/fotoskuy%20conv%201%20(1).png";
const fotoskuyFrameTwo = "/assets/frame/special/fotoskuy%20conv%202%20(1).png";
const hollywoodFrame = "/assets/frame/special/hollywood.png";
const lanyFrame =
  "/assets/frame/lany/Lany_World_Tour_Photostrip_Frame-removebg-preview.png";
const redFrame = "/assets/frame/special/red.png";
const starFrame = "/assets/frame/special/star.png";
const toyStoryFrame = "/assets/frame/special/toy_story_photobooth_frame_transparent.png";
import { everydayFrames, type Frame } from "@/features/frames/data/everydayFrames";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";
import {
  saveActiveSession,
  type PersistedSessionState,
} from "@/features/photobooth/services/sessionPersistence";

const photoOptions = [1, 2, 3, 4, 6, 8, ];
const frameCollections = [
  { id: "all", label: "Semua" },
  { id: "everyday", label: "Koleksi Harian" },
  { id: "special", label: "Edisi Spesial" },
] as const;

// ==========================================
// SPECIAL EDITION
// ==========================================

export const specialFrames: Frame[] = [
  {
    id: "archive-memory",
    name: "Arsip Kenangan",
    description:
      "Strip bernuansa arsip jadul buat nyimpen kenangan favoritmu.",
    background: "#171513",
    accent: "#D8C8B8",
    textColor: "#FFFFFF",
    image: archiveMemoryFrame,
    photoCount: 3,
    photoSlots: [
      { x: 79, y: 97, width: 160, height: 158 },
      { x: 79, y: 266, width: 160, height: 158 },
      { x: 79, y: 437, width: 160, height: 162 },
    ],
  },
  {
    id: "barcode",
    name: "Kode Batang",
    description:
      "Dua strip ala perangko foto dengan sentuhan kode batang yang unik.",
    background: "#F5ECDD",
    accent: "#242424",
    textColor: "#242424",
    image: barcodeFrame,
    photoCount: 6,
    photoSlots: [
      { x: 68, y: 88, width: 133, height: 118 },
      { x: 80, y: 205, width: 143, height: 131 },
      { x: 98, y: 335, width: 127, height: 131 },
      { x: 232, y: 106, width: 117, height: 125 },
      { x: 231, y: 231, width: 116, height: 120 },
      { x: 240, y: 357, width: 100, height: 114 },
    ],
  },
  {
    id: "red",
    name: "Kulit Merah Marun",
    description: "Tekstur kulit merah marun yang klasik dan berkesan.",
    background: "#5B2019",
    accent: "#A94738",
    textColor: "#FFFFFF",
    image: redFrame,
    photoCount: 4,
    photoSlots: [
      { x: 106, y: 48, width: 148, height: 153 },
      { x: 106, y: 216, width: 148, height: 154 },
      { x: 106, y: 384, width: 148, height: 154 },
      { x: 106, y: 552, width: 148, height: 155 },
    ],
  },
  {
    id: "lany",
    name: "LANY",
    description:
      "Abadikan malam seru dan momen favoritmu dengan bingkai spesial bernuansa LANY.",
    background: "#050505",
    accent: "#1749F5",
    textColor: "#FFFFFF",
    image: lanyFrame,
    photoCount: 3,
    photoSlots: [
      { x: 126, y: 39, width: 157, height: 149 },
      { x: 126, y: 206, width: 157, height: 150 },
      { x: 126, y: 375, width: 157, height: 147 },
    ],
  },
  {
    id: "hollywood",
    name: "Hollywood",
    description:
      "Nuansa karpet merah ala pemutaran perdana film klasik.",
    background: "#300A0A",
    accent: "#C93636",
    textColor: "#FFFFFF",
    image: hollywoodFrame,
    photoCount: 3,
    photoSlots: [
      { x: 96, y: 72, width: 166, height: 164 },
      { x: 96, y: 249, width: 166, height: 163 },
      { x: 96, y: 425, width: 166, height: 163 },
    ],
  },
  {
    id: "toy-story",
    name: "Toy Story",
    description:
      "Bingkai penuh warna buat seru-seruan bareng teman.",
    background: "#F7D83D",
    accent: "#E47738",
    textColor: "#242424",
    image: toyStoryFrame,
    photoCount: 3,
    photoSlots: [
      { x: 53, y: 45, width: 188, height: 164 },
      { x: 52, y: 213, width: 190, height: 160 },
      { x: 52, y: 377, width: 191, height: 130 },
    ],
  },
  {
    id: "star",
    name: "Everyone Is A Star",
    description:
      "Bingkai bertema bintang yang bikin tiap fotomu makin bersinar.",
    background: "#171717",
    accent: "#B32635",
    textColor: "#FFFFFF",
    image: starFrame,
    photoCount: 3,
    photoSlots: [
      { x: 130, y: 38, width: 149, height: 133 },
      { x: 130, y: 193, width: 149, height: 131 },
      { x: 130, y: 347, width: 149, height: 131 },
    ],
  },
  {
    id: "balap-kartun",
    name: "Cars",
    description: "Tiga foto seru di lintasan balap penuh warna.",
    background: "#111111",
    accent: "#F5C928",
    textColor: "#FFFFFF",
    image: racingFrame,
    photoCount: 3,
    photoSlots: [
      { x: 206, y: 231, width: 421, height: 417 },
      { x: 208, y: 753, width: 418, height: 413 },
      { x: 209, y: 1265, width: 417, height: 415 },
    ],
  },
  {
    id: "petualangan",
    name: "Toy Story",
    description: "Kenangan petualangan dengan karakter favorit.",
    background: "#073A86",
    accent: "#F8C52B",
    textColor: "#FFFFFF",
    image: adventureFrame,
    photoCount: 3,
    photoSlots: [
      { x: 224, y: 260, width: 426, height: 397 },
      { x: 161, y: 726, width: 431, height: 416 },
      { x: 223, y: 1204, width: 431, height: 456 },
    ],
  },
  {
    id: "koboi-antariksa",
    name: "Koboi Antariksa",
    description: "Tiga potret seru bertema koboi dan luar angkasa.",
    background: "#2D80D3",
    accent: "#F8C634",
    textColor: "#242424",
    image: spaceCowboyFrame,
    photoCount: 3,
    photoSlots: [
      { x: 304, y: 136, width: 415, height: 331 },
      { x: 304, y: 535, width: 415, height: 336 },
      { x: 304, y: 933, width: 415, height: 347 },
    ],
  },
  {
    id: "kucing-kawaii",
    name: "Hello Kitty",
    description: "Strip foto manis dengan hiasan kucing dan pita.",
    background: "#FCE4EC",
    accent: "#EC78A4",
    textColor: "#7E3451",
    image: kittyFrame,
    photoCount: 3,
    photoSlots: [
      { x: 133, y: 70, width: 145, height: 134 },
      { x: 133, y: 242, width: 145, height: 131 },
      { x: 133, y: 407, width: 145, height: 133 },
    ],
  },
  {
    id: "fotoskuy-kolase-4",
    name: "Zootopia ",
    description: "Empat foto dalam kolase strip khas Fotoskuy.",
    background: "#FFFFFF",
    accent: "#F4D6E4",
    textColor: "#242424",
    image: fotoskuyFrameOne,
    photoCount: 4,
    photoSlots: [
      { x: 62, y: 41, width: 337, height: 321 },
      { x: 62, y: 397, width: 337, height: 320 },
      { x: 62, y: 753, width: 337, height: 320 },
      { x: 62, y: 1109, width: 337, height: 320 },
    ],
  },
  {
    id: "fotoskuy-kolase-3",
    name: "Monyet",
    description: "Tiga foto dalam kolase strip khas Fotoskuy.",
    background: "#FFFFFF",
    accent: "#F4D6E4",
    textColor: "#242424",
    image: fotoskuyFrameTwo,
    photoCount: 3,
    photoSlots: [
      { x: 58, y: 30, width: 341, height: 325 },
      { x: 58, y: 386, width: 341, height: 324 },
      { x: 58, y: 741, width: 341, height: 325 },
    ],
  },
];

// ==========================================
// BOOTH COMPONENT
// ==========================================

function scrollToSection(section: HTMLElement | null) {
  section?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Menjaga pilihan bingkai/jumlah foto saat pengguna kembali ke Booth lewat
// navigasi klien (tanpa state). IndexedDB tetap dipakai untuk refresh halaman.
let lastBoothSelection: PersistedSessionState | null = null;

function Booth() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationState = location.state as PersistedSessionState | null;
  const restoredSession =
    navigationState && Object.keys(navigationState).length > 0
      ? navigationState
      : (lastBoothSelection ?? {});

  const [photoCount, setPhotoCount] = useState<number | null>(
    () => restoredSession.photoCount ?? null
  );
  const [selectedFrame, setSelectedFrame] = useState<string | null>(
    () => restoredSession.frame ?? null
  );
  const [frameSearch, setFrameSearch] = useState("");
  const [frameCollection, setFrameCollection] = useState<
    "all" | "everyday" | "special"
  >("all");
  const [frameCountFilter, setFrameCountFilter] = useState("all");
  const [frameSort, setFrameSort] = useState("featured");
  const [sessionSaveError, setSessionSaveError] = useState("");
  const [frameSelectionNotice, setFrameSelectionNotice] = useState("");
  const photoCountSectionRef = useRef<HTMLElement>(null);
  const frameSectionRef = useRef<HTMLElement>(null);
  const sessionSummaryRef = useRef<HTMLElement>(null);
  const persistenceDisabledRef = useRef(false);

  const allFrames = [...everydayFrames, ...specialFrames];
  const normalizedFrameSearch = frameSearch.trim().toLocaleLowerCase();
  const filteredFrames = allFrames
    .filter((frame) => {
      const isEverydayFrame = everydayFrames.includes(frame);
      const matchesCollection =
        frameCollection === "all" ||
        (frameCollection === "everyday") === isEverydayFrame;
      const matchesSearch =
        normalizedFrameSearch.length === 0 ||
        `${frame.name} ${frame.description}`
          .toLocaleLowerCase()
          .includes(normalizedFrameSearch);
      const matchesPhotoCount =
        frameCountFilter === "all" ||
        !frame.photoCount ||
        frame.photoCount === Number(frameCountFilter);

      return matchesCollection && matchesSearch && matchesPhotoCount;
    })
    .sort((first, second) => {
      if (frameSort === "name") {
        return first.name.localeCompare(second.name, "id");
      }

      if (frameSort === "photo-count") {
        return (
          (first.photoCount ?? photoCount ?? 0) -
          (second.photoCount ?? photoCount ?? 0)
        );
      }

      return 0;
    });

  const activeFrame = allFrames.find((frame) => frame.id === selectedFrame);
  const canContinue = photoCount !== null && activeFrame !== undefined;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      scrollToSection(photoCountSectionRef.current)
    );
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (photoCount === null || !activeFrame) return;

    const state: PersistedSessionState = {
      photoCount,
      frame: activeFrame.id,
      frameName: activeFrame.name,
      frameImage: activeFrame.image ?? null,
      frameBackground: activeFrame.background,
      frameAccent: activeFrame.accent,
      frameTextColor: activeFrame.textColor,
      photoSlots: activeFrame.photoSlots ?? null,
    };
    lastBoothSelection = state;

    const timer = window.setTimeout(() => {
      if (persistenceDisabledRef.current) return;
      void saveActiveSession("/booth", state).then(
        () => setSessionSaveError(""),
        (error: unknown) =>
          setSessionSaveError(
            error instanceof Error
              ? error.message
              : "Sesi gagal disimpan di perangkat."
          )
      );
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activeFrame, photoCount, selectedFrame]);

  // ==========================================
  // PHOTO COUNT
  // ==========================================

  const handlePhotoCount = (count: number) => {
    setPhotoCount(count);
    setFrameSelectionNotice("");

    if (
      activeFrame?.photoCount &&
      activeFrame.photoCount !== count
    ) {
      setSelectedFrame(null);
    }
    window.requestAnimationFrame(() =>
      scrollToSection(frameSectionRef.current)
    );
  };

  // ==========================================
  // FRAME SELECTION / DESELECTION
  // ==========================================

  const handleFrameSelect = (frame: Frame) => {
    if (frame.id === "classic" && photoCount === null) {
      setFrameSelectionNotice(
        "Pilih jumlah foto terlebih dahulu sebelum memakai bingkai Klasik."
      );
      window.requestAnimationFrame(() =>
        scrollToSection(photoCountSectionRef.current)
      );
      return;
    }

    if (selectedFrame === frame.id) {
      setSelectedFrame(null);
      setFrameSelectionNotice("");
      window.requestAnimationFrame(() =>
        scrollToSection(frameSectionRef.current)
      );
      return;
    }

    setSelectedFrame(frame.id);
    setFrameSelectionNotice("");

    // Sesuaikan jumlah foto dengan frame khusus
    if (frame.photoCount) {
      setPhotoCount(frame.photoCount);
    }

    window.requestAnimationFrame(() =>
      scrollToSection(
        frame.photoCount || photoCount !== null
          ? sessionSummaryRef.current
          : photoCountSectionRef.current
      )
    );
  };

  // ==========================================
  // CONTINUE SESSION
  // ==========================================

  const handleContinue = async () => {
    if (photoCount === null || !activeFrame) {
      setSessionSaveError("Pilih jumlah foto dan bingkai dulu.");
      return;
    }

    persistenceDisabledRef.current = true;
    const state: PersistedSessionState = {
      photoCount,
      frame: activeFrame.id,
      frameName: activeFrame.name,
      frameImage: activeFrame.image ?? null,
      frameBackground: activeFrame.background,
      frameAccent: activeFrame.accent,
      frameTextColor: activeFrame.textColor,
      photoSlots: activeFrame.photoSlots ?? null,
    };

    try {
      await saveActiveSession("/camera", state);
      navigate("/camera", { state });
    } catch (error) {
      persistenceDisabledRef.current = false;
      setSessionSaveError(
        error instanceof Error
          ? error.message
          : "Sesi gagal disimpan di perangkat."
      );
    }
  };

  const renderFrameCard = (frame: Frame) => {
    const isSelected = selectedFrame === frame.id;
    const isEverydayFrame = everydayFrames.includes(frame);
    const cardPhotoCount = frame.photoCount ?? photoCount ?? 4;

    return (
      <button
        key={frame.id}
        type="button"
        onClick={() => handleFrameSelect(frame)}
        aria-pressed={isSelected}
        className={`
          group relative flex min-w-0 flex-col overflow-hidden rounded-3xl
          border-2 text-left transition-all duration-300
          ${
            isSelected
              ? "border-[#B69B83] bg-white shadow-lg"
              : "border-white/70 bg-white/60 hover:border-[#D8C8B8] hover:bg-white"
          }
        `}
      >
        <div
          className={`
            relative flex h-[260px] items-center justify-center overflow-hidden p-4 sm:h-[300px]
            ${frame.image ? "bg-[#E8DFD5]" : "bg-[#EDE5DC]"}
          `}
        >
          {frame.image ? (
            <img
              src={frame.image}
              alt={frame.name}
              loading="lazy"
              decoding="async"
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="w-[125px] p-2 shadow-md"
              style={{ backgroundColor: frame.background }}
            >
              <div
                className="grid gap-1"
                style={{
                  gridTemplateColumns:
                    cardPhotoCount <= 4 ? "1fr" : "repeat(2, 1fr)",
                }}
              >
                {Array.from({ length: cardPhotoCount }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-[4/3] flex items-center justify-center"
                    style={{ backgroundColor: frame.accent }}
                  >
                    <Camera size={13} color={frame.textColor} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <span className="absolute left-3 top-3 rounded-full border border-white/60 bg-[#F7F0E5]/90 px-3 py-1 text-[9px] font-bold tracking-[0.12em] text-[#242424]/70">
            {isEverydayFrame ? "HARIAN" : "SPESIAL"}
          </span>
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#242424]/75">
            {frame.photoCount ? `${frame.photoCount} foto` : "Jumlah fleksibel"}
          </span>
          {isSelected && (
            <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#B69B83] text-white shadow-md">
              <Check size={16} />
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-semibold leading-tight tracking-tight">
            {frame.name}
          </h3>
          <p className="mt-2 min-h-10 text-xs leading-relaxed text-[#242424]/55">
            {frame.description}
          </p>
          <span
            className={`
              mt-4 flex items-center justify-between rounded-full px-4 py-2.5
              text-xs font-semibold transition-colors
              ${
                isSelected
                  ? "bg-[#B69B83] text-white"
                  : "bg-[#242424] text-white group-hover:bg-[#B69B83]"
              }
            `}
          >
            {isSelected ? "Dipilih" : "Pilih bingkai"}
            {isSelected ? <Check size={14} /> : <ArrowRight size={14} />}
          </span>
        </div>
      </button>
    );
  };

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <LocalizedContent>
    <main className="min-h-screen px-5 pt-32 pb-20 text-[#242424]">

      <div className="max-w-6xl mx-auto">

        {/* PAGE HEADER */}
        <header className="text-center mb-14">

          <div className="inline-flex items-center gap-2 rounded-full border border-[#B69B83]/30 bg-white/60 px-4 py-2 mb-5">
            <Sparkles
              size={15}
              className="text-[#B69B83]"
            />
            <span className="text-xs font-medium tracking-wide">
              PENGALAMAN FOTOBOOTH BUATMU
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
            Yuk bikin
            <span className="block text-[#B69B83]">
              kenangan lewat foto.
            </span>
          </h1>

          <p className="mt-5 text-[#242424]/55 text-sm sm:text-base">
            Tentuin jumlah foto dan pilih bingkai favoritmu.
          </p>

        </header>

        <section
          ref={photoCountSectionRef}
          className="mb-8 scroll-mt-24 rounded-3xl border border-white/80 bg-white/55 p-5 sm:p-6"
        >
          {frameSelectionNotice && (
            <p
              role="alert"
              className="mb-4 rounded-2xl border border-[#E8A6AA] bg-[#FCEAEC] px-4 py-3 text-sm font-semibold text-[#8F242D]"
            >
              {frameSelectionNotice}
            </p>
          )}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#B69B83]">
                SESUAIKAN SESI
              </p>
              <h2 className="mt-1 text-xl font-bold">Jumlah foto</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {photoOptions.map((count) => {
                const isSelected = photoCount === count;

                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handlePhotoCount(count)}
                    aria-pressed={isSelected}
                    className={`
                      flex min-w-16 items-center justify-center gap-1.5
                      rounded-full border px-4 py-2.5 text-sm font-semibold
                      transition-all
                      ${
                        isSelected
                          ? "border-[#B69B83] bg-[#B69B83] text-white shadow-sm"
                          : "border-[#D8C8B8] bg-[#F7F0E5]/60 hover:bg-white"
                      }
                    `}
                  >
                    {isSelected && <Check size={14} />}
                    {count} foto
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section ref={frameSectionRef} className="mb-16 scroll-mt-24">
          <div className="mb-6 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#B69B83]">
                LANGKAH 02
              </p>
              <h2 className="mt-2 text-2xl font-bold">Pilih bingkai</h2>
              <p className="mt-1 text-sm text-[#242424]/50">
                Cari dan saring bingkai yang cocok buat sesimu.
              </p>
            </div>
            <span className="whitespace-nowrap text-xs text-[#242424]/45">
              {filteredFrames.length} dari {allFrames.length} bingkai
            </span>
          </div>

          <div className="mb-6 rounded-3xl border border-white/80 bg-white/65 p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_200px]">
              <label className="relative block">
                <span className="sr-only">Cari bingkai</span>
                <Search
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#242424]/40"
                />
                <input
                  type="search"
                  value={frameSearch}
                  onChange={(event) => setFrameSearch(event.target.value)}
                  placeholder="Cari nama atau tema bingkai..."
                  className="min-h-11 w-full rounded-2xl border border-[#D8C8B8]/70 bg-[#F7F0E5]/55 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-[#242424]/35 focus:border-[#B69B83] focus:ring-2 focus:ring-[#B69B83]/15"
                />
              </label>

              <label className="block">
                <span className="sr-only">Filter jumlah foto bingkai</span>
                <select
                  value={frameCountFilter}
                  onChange={(event) => setFrameCountFilter(event.target.value)}
                  className="min-h-11 w-full rounded-2xl border border-[#D8C8B8]/70 bg-[#F7F0E5]/55 px-4 py-3 text-sm text-[#242424] outline-none focus:border-[#B69B83] focus:ring-2 focus:ring-[#B69B83]/15"
                >
                  <option value="all">Semua jumlah foto</option>
                  {photoOptions.map((count) => (
                    <option key={count} value={count}>
                      {count} foto
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="sr-only">Urutkan bingkai</span>
                <select
                  value={frameSort}
                  onChange={(event) => setFrameSort(event.target.value)}
                  className="min-h-11 w-full rounded-2xl border border-[#D8C8B8]/70 bg-[#F7F0E5]/55 px-4 py-3 text-sm text-[#242424] outline-none focus:border-[#B69B83] focus:ring-2 focus:ring-[#B69B83]/15"
                >
                  <option value="featured">Urutan awal</option>
                  <option value="name">Nama A–Z</option>
                  <option value="photo-count">Jumlah foto</option>
                </select>
              </label>
            </div>

            <div
              className="mt-4 flex flex-wrap gap-2"
              role="group"
              aria-label="Filter koleksi bingkai"
            >
              {frameCollections.map((collection) => {
                const isActive = frameCollection === collection.id;

                return (
                  <button
                    key={collection.id}
                    type="button"
                    onClick={() => setFrameCollection(collection.id)}
                    aria-pressed={isActive}
                    className={`
                      min-h-11 touch-manipulation rounded-full border px-4
                      py-2 text-xs font-semibold transition-colors
                      ${
                        isActive
                          ? "border-[#242424] bg-[#242424] text-white"
                          : "border-[#D8C8B8] bg-white/60 text-[#242424]/65 hover:border-[#B69B83] hover:text-[#242424]"
                      }
                    `}
                  >
                    {collection.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredFrames.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredFrames.map(renderFrameCard)}
            </div>
          ) : (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-5 py-12 text-center">
              <h3 className="font-semibold">Bingkai tidak ditemukan</h3>
              <p className="mt-2 text-sm text-[#242424]/55">
                Coba kata kunci atau filter yang berbeda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFrameSearch("");
                  setFrameCollection("all");
                  setFrameCountFilter("all");
                  setFrameSort("featured");
                }}
                className="mt-4 rounded-full bg-[#242424] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B69B83]"
              >
                Hapus filter
              </button>
            </div>
          )}
        </section>

        {/* =====================================
            SESSION SUMMARY
        ===================================== */}

        <section
          ref={sessionSummaryRef}
          className="scroll-mt-24 bg-white/70 border border-white rounded-3xl p-5 sm:p-7"
        >

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">

            <div>

              <p className="text-[10px] tracking-[0.2em] font-bold text-[#B69B83]">
                SESIMU
              </p>

              <h3 className="text-xl font-bold mt-2">
                {canContinue
                  ? `${photoCount} Foto · ${activeFrame.name}`
                  : "Belum ada sesi dipilih"}
              </h3>

              <p className="text-sm text-[#242424]/50 mt-1">
                {canContinue
                  ? "Fotobox-mu hampir siap, nih!"
                  : "Pilih jumlah foto dan bingkai untuk mulai."}
              </p>

            </div>

            {sessionSaveError && (
              <p role="alert" className="text-center text-sm text-red-600">
                {sessionSaveError}
              </p>
            )}

            <button
              type="button"
              onClick={handleContinue}
              disabled={!canContinue}
              className="
                relative flex items-center justify-center gap-3
                rounded-full bg-[#242424]
                px-7 py-4 text-white font-semibold
                hover:bg-[#B69B83]
                transition-all duration-300
                hover:-translate-y-1
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              {canContinue && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 rounded-full border-2 border-white/60 animate-ping"
                />
              )}
              <Camera size={19} className="relative z-10" />
              <span className="relative z-10">Mulai Foto</span>
              <ArrowRight size={18} className="relative z-10" />
            </button>

          </div>

        </section>

        {/* =====================================
            BACK HOME
        ===================================== */}

        <div className="flex justify-center mt-8">

          <button
            type="button"
            onClick={() => navigate("/")}
            className="
              flex min-h-12 items-center gap-2 rounded-full border px-5 py-3
              text-sm font-semibold text-[#242424]
              transition hover:-translate-y-0.5
            "
            style={{
              borderColor: activeFrame?.accent ?? "#e53946",
              backgroundColor: activeFrame
                ? `color-mix(in srgb, ${activeFrame.accent} 16%, white)`
                : "white",
            }}
          >
            <ArrowLeft size={15} />
            Balik ke Beranda
          </button>

        </div>

      </div>

    </main>
    </LocalizedContent>
  );
}

export default Booth;
