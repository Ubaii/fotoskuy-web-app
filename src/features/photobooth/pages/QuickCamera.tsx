"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Aperture,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Cloud,
  Contrast,
  Film,
  Download,
  Eye,
  FlipHorizontal,
  Grid2X2,
  Moon,
  Palette,
  Pencil,
  RefreshCw,
  Scan,
  Settings,
  Sparkles,
  SlidersHorizontal,
  Square,
  Sun,
  Thermometer,
  Trash2,
  Video,
  Waves,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@/lib/navigation";

import {
  applyCanvasFilterFallback,
  applyPhotoEffect,
  applyPhotoFilter,
  drawPhotoEffect,
  getCssFilter,
  photoEffects,
  photoFilters,
  type PhotoEffectId,
  type PhotoFilterId,
} from "@/features/filters/services/photoEffects";
import { routes } from "@/config/routes";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";

type CapturedPhoto = {
  id: number;
  dataUrl: string;
  blob: Blob;
};

type CapturedVideo = {
  id: number;
  url: string;
  blob: Blob;
};

type SettingsTab = "filters" | "effects";
type CameraPanel = "camera" | "effects" | null;
type CaptureMode = "photo" | "video";

const effectIcons: Record<PhotoEffectId, LucideIcon> = {
  none: Circle,
  "fisheye-lens": Eye,
  fisheye: Aperture,
  bulge: Circle,
  twist: Waves,
  mirror: Scan,
  "quad-mirror": Grid2X2,
  "pop-booth": Grid2X2,
  kaleidoscope: Sparkles,
  thermal: Thermometer,
  xray: Scan,
  "night-vision": Moon,
  glitch: Zap,
  cartoon: Palette,
  sketch: Pencil,
  vhs: Film,
};

const filterIcons: Record<PhotoFilterId, LucideIcon> = {
  original: Sun,
  "vintage-film": Film,
  "black-white": Contrast,
  "soft-pink": Cloud,
  disposable: Camera,
  "cool-tone": Cloud,
  "dreamy-glow": Sparkles,
  "warm-retro": Sun,
  cinematic: Film,
  "film-grain": Aperture,
};

function drawCover(
  context: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  width: number,
  height: number
) {
  const scale = Math.max(
    width / video.videoWidth,
    height / video.videoHeight
  );
  const drawnWidth = video.videoWidth * scale;
  const drawnHeight = video.videoHeight * scale;
  context.drawImage(
    video,
    (width - drawnWidth) / 2,
    (height - drawnHeight) / 2,
    drawnWidth,
    drawnHeight
  );
}

function applyCanvasContrast(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  contrast: number
) {
  if (contrast === 100) return;

  const image = context.getImageData(0, 0, width, height);
  const amount = Math.max(0, Math.min(200, contrast)) - 100;
  const factor = (259 * (amount + 255)) / (255 * (259 - amount));

  for (let index = 0; index < image.data.length; index += 4) {
    image.data[index] = factor * (image.data[index] - 128) + 128;
    image.data[index + 1] = factor * (image.data[index + 1] - 128) + 128;
    image.data[index + 2] = factor * (image.data[index + 2] - 128) + 128;
  }

  context.putImageData(image, 0, 0);
}

async function applyPhotoContrast(source: string, contrast: number) {
  if (contrast === 100) return source;

  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Foto gagal dimuat untuk kontras."));
    image.src = source;
  });

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Kontras foto gagal diterapkan.");

  context.drawImage(image, 0, 0);
  applyCanvasContrast(context, canvas.width, canvas.height, contrast);
  return canvas.toDataURL("image/png");
}

function downloadFile(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
}

function isMobileOrTablet() {
  return (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function QuickCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photoIdRef = useRef(0);
  const videoIdRef = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recorderStreamRef = useRef<MediaStream | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const videoUrlsRef = useRef(new Set<string>());
  const mountedRef = useRef(true);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [videos, setVideos] = useState<CapturedVideo[]>([]);
  const [filterId, setFilterId] = useState<PhotoFilterId>("original");
  const [effectId, setEffectId] = useState<PhotoEffectId>("none");
  const [intensity, setIntensity] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [mirrorEnabled, setMirrorEnabled] = useState(true);
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [cameraDeviceId, setCameraDeviceId] = useState("");
  const [captureMode, setCaptureMode] = useState<CaptureMode>("photo");
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [activePanel, setActivePanel] = useState<CameraPanel>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>("effects");
  const [isCapturing, setIsCapturing] = useState(false);

  const stopCamera = useCallback(() => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  useEffect(
    () => {
      const videoUrls = videoUrlsRef.current;
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        if (recorderRef.current?.state === "recording") {
          recorderRef.current.stop();
        }
        streamRef.current?.getTracks().forEach((track) => track.stop());
        recorderStreamRef.current?.getTracks().forEach((track) => track.stop());
        videoUrls.forEach((url) => URL.revokeObjectURL(url));
      };
    },
    []
  );

  useEffect(() => {
    if (!cameraActive) return;

    const video = videoRef.current;
    const canvas = previewRef.current;
    const context = canvas?.getContext("2d", { willReadFrequently: true });
    if (!video || !canvas || !context) return;

    let active = true;
    let animationId = 0;
    let previousRender = 0;
    const needsReducedResolution = effectId !== "none" || contrast !== 100;
    const interval = needsReducedResolution ? 1000 / 12 : 1000 / 24;

    const render = (time: number) => {
      if (!active) return;

      if (time - previousRender >= interval && video.readyState >= 2) {
        previousRender = time;
        const ratio =
          canvas.clientWidth > 0 && canvas.clientHeight > 0
            ? canvas.clientWidth / canvas.clientHeight
            : video.videoWidth / video.videoHeight;
        if (ratio > 0) {
          const width = Math.min(
            needsReducedResolution ? 320 : 640,
            video.videoWidth
          );
          const height = Math.max(1, Math.round(width / ratio));
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }

          context.save();
          context.clearRect(0, 0, width, height);
          if (mirrorEnabled) {
            context.translate(width, 0);
            context.scale(-1, 1);
          }
          context.filter = getCssFilter(filterId, intensity);
          drawCover(context, video, width, height);
          context.restore();
          applyCanvasFilterFallback(
            context,
            0,
            0,
            width,
            height,
            filterId,
            intensity
          );
          applyCanvasContrast(context, width, height, contrast);
          drawPhotoEffect(context, width, height, effectId);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => {
      active = false;
      cancelAnimationFrame(animationId);
    };
  }, [cameraActive, contrast, effectId, filterId, intensity, mirrorEnabled]);

  const startCamera = async (deviceId = cameraDeviceId) => {
    try {
      setCameraError("");
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Browser ini tidak mendukung akses kamera.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: deviceId
          ? {
              deviceId: { exact: deviceId },
              width: { ideal: 1280 },
              height: { ideal: 960 },
            }
          : {
              facingMode: { ideal: "user" },
              width: { ideal: 1280 },
              height: { ideal: 960 },
            },
        audio: false,
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      void navigator.mediaDevices
        .enumerateDevices()
        .then((devices) => {
          if (mountedRef.current) {
            setCameraDevices(
              devices.filter((device) => device.kind === "videoinput")
            );
          }
        })
        .catch(() => {
          if (mountedRef.current) {
            setCameraError("Daftar pilihan kamera tidak dapat dimuat.");
          }
        });
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraActive(false);
      setCameraError(
        error instanceof Error ? error.message : "Kamera tidak bisa dinyalakan."
      );
    }
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || isCapturing) return;

    setIsCapturing(true);
    setPhotoError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      const preview = previewRef.current;
      const outputRatio =
        preview && preview.clientHeight > 0
          ? preview.clientWidth / preview.clientHeight
          : video.videoWidth / video.videoHeight;
      canvas.height = Math.max(1, Math.round(canvas.width / outputRatio));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Foto gagal dibuat. Coba lagi.");

      if (mirrorEnabled) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
      }
      drawCover(context, video, canvas.width, canvas.height);
      const original = canvas.toDataURL("image/png");
      const filtered = await applyPhotoFilter(original, filterId, intensity);
      const contrasted = await applyPhotoContrast(filtered, contrast);
      const processed = await applyPhotoEffect(contrasted, effectId);
      const blob = await fetch(processed).then((response) => response.blob());

      setPhotos((current) => [
        { id: ++photoIdRef.current, dataUrl: processed, blob },
        ...current,
      ]);
    } catch (error) {
      setPhotoError(
        error instanceof Error ? error.message : "Foto gagal diproses."
      );
    } finally {
      if (mountedRef.current) setIsCapturing(false);
    }
  };

  const startRecording = () => {
    const canvas = previewRef.current;
    if (!cameraActive || !canvas?.width || !canvas.height) {
      setRecordError("Nyalakan kamera dan tunggu pratinjau siap dulu.");
      return;
    }

    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setRecordError("Browser ini belum mendukung perekaman video.");
      return;
    }

    setRecordError("");
    try {
      const stream = canvas.captureStream(30);
      const mimeType = [
        "video/mp4",
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recordingChunksRef.current = [];
      recorderStreamRef.current = stream;
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordingChunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (mountedRef.current) {
          setRecordError("Terjadi masalah saat merekam video.");
          setIsRecording(false);
        }
      };
      recorder.onstop = () => {
        const type =
          recorder.mimeType ||
          recordingChunksRef.current[0]?.type ||
          "video/webm";
        const blob = new Blob(recordingChunksRef.current, { type });
        recorderStreamRef.current?.getTracks().forEach((track) => track.stop());
        recorderStreamRef.current = null;
        recorderRef.current = null;
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          if (mountedRef.current) {
            videoUrlsRef.current.add(url);
            setVideos((current) => [
              { id: ++videoIdRef.current, url, blob },
              ...current,
            ]);
          } else {
            URL.revokeObjectURL(url);
          }
        } else if (mountedRef.current) {
          setRecordError("Video kosong. Coba rekam lagi.");
        }
        if (mountedRef.current) setIsRecording(false);
      };
      recorder.start(250);
      setIsRecording(true);
    } catch (error) {
      recorderStreamRef.current?.getTracks().forEach((track) => track.stop());
      recorderStreamRef.current = null;
      recorderRef.current = null;
      setRecordError(
        error instanceof Error ? error.message : "Video gagal direkam."
      );
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const saveMedia = async (
    blob: Blob,
    filename: string,
    mediaType: string
  ) => {
    setSaveError("");
    try {
      const file = new File([blob], filename, { type: blob.type || mediaType });

      if (
        isMobileOrTablet() &&
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({ files: [file], title: "Fotoskuy" });
        return;
      }

      const mediaUrl = URL.createObjectURL(blob);
      downloadFile(mediaUrl, filename);
      window.setTimeout(() => URL.revokeObjectURL(mediaUrl), 1000);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setSaveError(
        error instanceof Error ? error.message : "File gagal disimpan."
      );
    }
  };

  const chooseCamera = async (deviceId: string) => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
    setCameraDeviceId(deviceId);
    if (!cameraActive) return;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
    await startCamera(deviceId);
  };

  const selectedFilter = photoFilters.find((item) => item.id === filterId);
  const selectedEffect = photoEffects.find((item) => item.id === effectId);
  const selectedSettingName =
    settingsTab === "effects"
      ? effectId === "none"
        ? "Normal"
        : selectedEffect?.name ?? "Normal"
      : filterId === "original"
        ? "Normal"
        : selectedFilter?.name ?? "Normal";

  const cycleSetting = (step: number) => {
    if (settingsTab === "effects") {
      const currentIndex = photoEffects.findIndex(
        (effect) => effect.id === effectId
      );
      const nextIndex =
        (currentIndex + step + photoEffects.length) % photoEffects.length;
      const nextEffect = photoEffects[nextIndex];
      if (nextEffect) setEffectId(nextEffect.id);
      return;
    }

    const currentIndex = photoFilters.findIndex(
      (filter) => filter.id === filterId
    );
    const nextIndex =
      (currentIndex + step + photoFilters.length) % photoFilters.length;
    const nextFilter = photoFilters[nextIndex];
    if (nextFilter) setFilterId(nextFilter.id);
  };

  return (
    <LocalizedContent>
    <main className="min-h-screen bg-[#fffaf3] px-4 pb-10 pt-8 text-[#242424] sm:px-6 sm:pt-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to={routes.home}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-sm font-semibold shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5"
          >
            <ArrowLeft size={16} />
            Kembali
          </Link>
          {/* <Link
            to={routes.booth}
            className="text-right text-xs font-semibold text-[#9D3039] underline decoration-[#9D3039]/40 underline-offset-4 sm:text-sm"
          >
            Buka Photobooth dengan bingkai
          </Link> */}
        </div>

        {/* <header className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#B69B83]">
            LET&apos;SGOW FOTO
          </p>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Kamera bebas bingkai.
            <span className="block text-[#E53946]">Filter, jepret, simpan.</span>
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#242424]/65 sm:text-base">
            Ambil foto biasa tanpa frame. Pilih filter atau efek, lalu unduh
            foto satu per satu. Di HP/iPad, pilih Simpan Gambar dari menu bagikan.
          </p>
        </header> */}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(300px,0.7fr)]">
        <section className="relative min-w-0 rounded-[28px] border-2 border-[#171717] bg-white p-3 shadow-[5px_5px_0_#171717] sm:p-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#242424] lg:aspect-[16/10]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute h-px w-px opacity-0"
              />
              <canvas
                ref={previewRef}
                className={`absolute inset-0 h-full w-full object-cover ${
                  cameraActive ? "block" : "hidden"
                }`}
              />
              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white/80">
                  <Camera size={44} strokeWidth={1.4} />
                  <p className="mt-4 font-semibold">Siap ambil foto?</p>
                  <p className="mt-1 text-sm text-white/55">
                    Nyalakan kamera untuk mulai.
                  </p>
                </div>
              )}
              {cameraActive && (
                <span className="absolute left-3 top-3 rounded-full bg-black/50 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-white">
                  KAMERA AKTIF
                </span>
              )}
              {isRecording && (
                <span className="absolute left-3 top-12 inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  REC
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  cameraActive ? stopCamera() : void startCamera()
                }
                className="absolute right-3 top-3 z-10 inline-flex items-center gap-2 rounded-full border border-white/70 bg-[#fffaf3]/95 px-3 py-2 text-[10px] font-bold text-[#242424] shadow-md backdrop-blur transition hover:bg-white"
              >
                {cameraActive ? (
                  <RefreshCw size={14} />
                ) : (
                  <Camera size={14} />
                )}
                {cameraActive ? "Matikan" : "Nyalakan Kamera"}
              </button>
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/60 via-black/25 to-transparent px-2 pb-3 pt-12 sm:px-4 sm:pb-4">
                <div className="mx-auto flex w-fit max-w-full items-center gap-1.5 rounded-2xl border-2 border-[#171717] bg-[#fffaf3]/95 p-1.5 shadow-[3px_3px_0_#171717] backdrop-blur sm:gap-2 sm:p-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel((current) =>
                        current === "camera" ? null : "camera"
                      )
                    }
                    aria-label="Pengaturan kamera"
                    aria-expanded={activePanel === "camera"}
                    title="Pengaturan kamera"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition sm:h-11 sm:w-11 ${
                      activePanel === "camera"
                        ? "bg-[#242424] text-white"
                        : "bg-[#E8DFD5] text-[#242424] hover:bg-[#D8C8B8]"
                    }`}
                  >
                    <Settings size={19} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel((current) =>
                        current === "effects" ? null : "effects"
                      )
                    }
                    aria-label="Filter dan efek"
                    aria-expanded={activePanel === "effects"}
                    title="Filter dan efek"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition sm:h-11 sm:w-11 ${
                      activePanel === "effects"
                        ? "bg-[#242424] text-white"
                        : "bg-[#E8DFD5] text-[#242424] hover:bg-[#D8C8B8]"
                    }`}
                  >
                    <Sparkles size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleSetting(-1)}
                    aria-label="Pilihan sebelumnya"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#242424] transition hover:bg-[#F4ECE3] sm:h-11 sm:w-11"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-[5.5rem] truncate rounded-xl bg-[#242424] px-2 py-2.5 text-center text-xs font-bold text-white sm:w-32 sm:px-4 sm:text-sm"
                  >
                    {selectedSettingName}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleSetting(1)}
                    aria-label="Pilihan berikutnya"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#242424] transition hover:bg-[#F4ECE3] sm:h-11 sm:w-11"
                  >
                    <ChevronRight size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (captureMode === "photo") {
                        void capturePhoto();
                      } else if (isRecording) {
                        stopRecording();
                      } else {
                        startRecording();
                      }
                    }}
                    disabled={!cameraActive || isCapturing}
                    aria-label={
                      captureMode === "photo"
                        ? "Ambil foto"
                        : isRecording
                          ? "Hentikan rekaman"
                          : "Mulai rekam video"
                    }
                    title={
                      captureMode === "photo"
                        ? "Ambil foto"
                        : isRecording
                          ? "Hentikan rekaman"
                          : "Mulai rekam video"
                    }
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#171717] text-white shadow-[2px_2px_0_#171717] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 sm:h-12 sm:w-12 ${
                      isRecording
                        ? "bg-[#242424] hover:bg-black"
                        : "bg-[#E53946] hover:bg-[#C92F3B]"
                    }`}
                  >
                    {captureMode === "video" && isRecording ? (
                      <Square size={19} fill="currentColor" />
                    ) : captureMode === "video" ? (
                      <Video size={22} strokeWidth={2.2} />
                    ) : (
                      <Camera size={22} strokeWidth={2.2} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {activePanel && (
            <div className="absolute bottom-[4.75rem] left-6 right-6 z-20 max-h-[70%] overflow-y-auto rounded-[24px] border-2 border-[#171717] bg-[#fffaf3]/95 p-3 shadow-[5px_5px_0_#171717] backdrop-blur-md sm:left-8 sm:right-8 sm:p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B69B83]">
                  {activePanel === "camera" ? "Camera Settings" : "Photo FX"}
                </p>
                <h2 className="mt-1 text-sm font-bold">
                  {activePanel === "camera"
                    ? "Pengaturan kamera"
                    : "Pilih filter atau efek"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Tutup pengaturan"
                className="rounded-full bg-[#E8DFD5] p-2 text-[#242424] transition hover:bg-[#D8C8B8]"
              >
                <X size={15} />
              </button>
            </div>

            {activePanel === "camera" ? (
            <div className="space-y-3">
              <button
                type="button"
                role="switch"
                aria-checked={mirrorEnabled}
                onClick={() => setMirrorEnabled((enabled) => !enabled)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E8DFD5] bg-white px-3 py-3 text-left"
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <FlipHorizontal size={17} className="text-[#A18468]" />
                  Mirror / cermin
                </span>
                <span
                  className={`relative h-6 w-11 rounded-full transition ${
                    mirrorEnabled ? "bg-[#E53946]" : "bg-[#CFC7BE]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                      mirrorEnabled ? "left-6" : "left-1"
                    }`}
                  />
                </span>
              </button>

              <label className="block rounded-xl border border-[#E8DFD5] bg-white px-3 py-2.5">
                <span className="mb-2 block text-[11px] font-semibold">
                  Kamera yang digunakan
                </span>
                <select
                  value={cameraDeviceId}
                  onChange={(event) => void chooseCamera(event.target.value)}
                  className="w-full rounded-lg border border-[#E8DFD5] bg-[#fffaf3] px-3 py-2 text-xs"
                >
                  <option value="">Kamera depan (default)</option>
                  {cameraDevices.map((device, index) => (
                    <option key={device.deviceId} value={device.deviceId}>
                      {device.label || `Kamera ${index + 1}`}
                    </option>
                  ))}
                </select>
              </label>

              <div className="rounded-xl border border-[#E8DFD5] bg-white p-3">
                <p className="mb-2 text-[11px] font-semibold">Mode kamera</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCaptureMode("photo")}
                    disabled={isRecording}
                    aria-pressed={captureMode === "photo"}
                    className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                      captureMode === "photo"
                        ? "bg-[#242424] text-white"
                        : "bg-[#F4ECE3] text-[#242424]"
                    }`}
                  >
                    <Camera size={15} />
                    Foto
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptureMode("video")}
                    disabled={isRecording}
                    aria-pressed={captureMode === "video"}
                    className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                      captureMode === "video"
                        ? "bg-[#242424] text-white"
                        : "bg-[#F4ECE3] text-[#242424]"
                    }`}
                  >
                    <Video size={15} />
                    Video
                  </button>
                </div>
              </div>

              <label className="block rounded-xl border border-[#E8DFD5] bg-white p-3">
                <span className="flex justify-between text-[11px] font-semibold">
                  <span>Kontras</span>
                  <span>{contrast}%</span>
                </span>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(event) => setContrast(Number(event.target.value))}
                  className="mt-2 w-full accent-[#E53946]"
                  aria-label="Kontras kamera"
                />
              </label>
            </div>
            ) : (
            <>
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#EDE5DC] p-1">
              <button
                type="button"
                onClick={() => setSettingsTab("effects")}
                aria-pressed={settingsTab === "effects"}
                className={`flex items-center justify-center gap-2 rounded-lg py-3 text-xs font-semibold transition-all ${
                  settingsTab === "effects"
                    ? "bg-white text-[#A18468] shadow-sm"
                    : "text-[#242424]/55 hover:bg-white/50"
                }`}
              >
                <Sparkles size={17} strokeWidth={1.8} />
                Efek
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("filters")}
                aria-pressed={settingsTab === "filters"}
                className={`flex items-center justify-center gap-2 rounded-lg py-3 text-xs font-semibold transition-all ${
                  settingsTab === "filters"
                    ? "bg-white text-[#A18468] shadow-sm"
                    : "text-[#242424]/55 hover:bg-white/50"
                }`}
              >
                <SlidersHorizontal size={17} strokeWidth={1.8} />
                Filter
              </button>
            </div>

            {settingsTab === "effects" ? (
              <>
                <div className="mb-2 mt-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">
                      {selectedEffect?.name ?? "Original"}
                    </p>
                    <p className="mt-1 truncate text-[10px] text-[#242424]/45">
                      {selectedEffect?.description ?? "Tampilan kamera normal."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEffectId("none");
                      setActivePanel(null);
                    }}
                    disabled={effectId === "none"}
                    className="shrink-0 rounded-full border border-[#B69B83] bg-[#F1E7DC] px-3 py-1.5 text-xs font-semibold transition-colors hover:-translate-y-0.5 disabled:opacity-40"
                  >
                    Reset
                  </button>
                </div>
                <div
                aria-label="Pilihan efek kamera"
                className="grid grid-flow-col auto-cols-[5.5rem] gap-2 overflow-x-auto overscroll-x-contain pb-2 sm:auto-cols-[6rem]"
                >
                  {photoEffects.map((effect) => {
                    const active = effectId === effect.id;
                    const EffectIcon = effectIcons[effect.id];
                    return (
                      <button
                        key={effect.id}
                        type="button"
                        onClick={() => {
                          setEffectId(effect.id);
                          setActivePanel(null);
                        }}
                        aria-pressed={active}
                        title={effect.description}
                        className={`relative flex min-h-20 min-w-0 touch-manipulation snap-start flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 transition-all ${
                          active
                            ? "border-[#B69B83] bg-[#F1E7DC] text-[#242424]"
                            : "border-[#E8DFD5] bg-white text-[#242424]/60 hover:border-[#B69B83]/60"
                        }`}
                      >
                        {active && (
                          <span className="absolute right-1.5 top-1.5">
                            <Check size={11} className="text-[#A18468]" />
                          </span>
                        )}
                        <EffectIcon
                          size={21}
                          strokeWidth={1.7}
                          className={active ? "text-[#A18468]" : ""}
                        />
                        <span className="w-full truncate text-center text-[10px] font-semibold">
                          {effect.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="mb-2 mt-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold">
                      {selectedFilter?.name ?? "Original"}
                    </p>
                    <p className="mt-1 text-[10px] text-[#242424]/45">
                      Pilih nuansa warna untuk fotomu.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterId("original");
                      setIntensity(100);
                      setActivePanel(null);
                    }}
                    disabled={filterId === "original" && intensity === 100}
                    className="shrink-0 rounded-full border border-[#B69B83] bg-[#F1E7DC] px-3 py-1.5 text-xs font-semibold transition-colors hover:-translate-y-0.5 disabled:opacity-40"
                  >
                    Reset
                  </button>
                </div>
                <div
                aria-label="Pilihan filter kamera"
                className="grid grid-flow-col auto-cols-[5.5rem] gap-2 overflow-x-auto overscroll-x-contain pb-2 sm:auto-cols-[6rem]"
                >
                  {photoFilters.map((filter) => {
                    const active = filterId === filter.id;
                    const FilterIcon = filterIcons[filter.id];
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => {
                          setFilterId(filter.id);
                          setActivePanel(null);
                        }}
                        aria-pressed={active}
                        className={`relative flex min-h-20 min-w-0 touch-manipulation snap-start flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 transition-all ${
                          active
                            ? "border-[#B69B83] bg-[#F1E7DC] text-[#242424]"
                            : "border-[#E8DFD5] bg-white text-[#242424]/60 hover:border-[#B69B83]/60"
                        }`}
                      >
                        {active && (
                          <span className="absolute right-1.5 top-1.5">
                            <Check size={11} className="text-[#A18468]" />
                          </span>
                        )}
                        <FilterIcon
                          size={21}
                          strokeWidth={1.7}
                          className={active ? "text-[#A18468]" : ""}
                        />
                        <span className="w-full truncate text-center text-[10px] font-semibold">
                          {filter.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <label className="mt-2 flex items-center gap-3 text-xs text-[#242424]/65">
                  <SlidersHorizontal size={15} />
                  <span className="shrink-0">Intensitas</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={intensity}
                    onChange={(event) =>
                      setIntensity(Number(event.target.value))
                    }
                    className="min-w-0 flex-1 accent-[#B69B83]"
                  />
                  <span className="w-9 text-right tabular-nums">
                    {intensity}%
                  </span>
                </label>
              </>
            )}
            </>
            )}
            </div>
            )}
            {cameraError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {cameraError}
              </p>
            )}
            {photoError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {photoError}
              </p>
            )}
            {recordError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {recordError}
              </p>
            )}
        </section>

        <section className="min-w-0 rounded-[28px] border-2 border-[#171717] bg-white p-3 shadow-[5px_5px_0_#171717] sm:p-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold">Hasil foto & video</h2>
              <p className="mt-1 text-sm text-[#242424]/55">
                {photos.length + videos.length
                  ? `${photos.length + videos.length} hasil tersimpan di sesi ini.`
                  : "Foto dan video yang kamu ambil akan muncul di sini."}
              </p>
            </div>
          </div>
          {saveError && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {saveError}
            </p>
          )}
          {photos.length + videos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#B69B83]/60 bg-[#F8F3EC] px-4 py-8 text-center text-sm text-[#242424]/55">
              Belum ada hasil. Jepret foto atau rekam video untuk mulai.
            </div>
          ) : (
            <div className="space-y-4">
              {photos.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {photos.map((photo, index) => (
                    <article
                      key={`photo-${photo.id}`}
                      className="overflow-hidden rounded-2xl border-2 border-[#171717] bg-white shadow-[3px_3px_0_#171717]"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={`Hasil foto ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 p-2">
                        <span className="text-xs font-bold">Foto {index + 1}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              void saveMedia(
                                photo.blob,
                                `fotoskuy-foto-${index + 1}.png`,
                                "image/png"
                              )
                            }
                            aria-label={`Unduh foto ${index + 1}`}
                            className="inline-flex items-center gap-1 rounded-full px-2 py-2 text-xs font-bold transition hover:bg-[#F4ECE3]"
                          >
                            <Download size={15} />
                            Unduh
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((current) =>
                                current.filter((item) => item.id !== photo.id)
                              )
                            }
                            aria-label={`Hapus foto ${index + 1}`}
                            className="rounded-full p-2 text-[#9D3039] transition hover:bg-[#FCE9E9]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {videos.length > 0 && (
                <div className="grid grid-cols-1 gap-3">
                  {videos.map((video, index) => {
                    const extension = video.blob.type.includes("mp4")
                      ? "mp4"
                      : "webm";
                    return (
                      <article
                        key={`video-${video.id}`}
                        className="overflow-hidden rounded-2xl border-2 border-[#171717] bg-white shadow-[3px_3px_0_#171717]"
                      >
                        <video
                          src={video.url}
                          controls
                          playsInline
                          className="aspect-video w-full bg-[#242424] object-contain"
                        />
                        <div className="flex items-center justify-between gap-2 p-2">
                          <span className="text-xs font-bold">
                            Video {index + 1}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                void saveMedia(
                                  video.blob,
                                  `fotoskuy-video-${index + 1}.${extension}`,
                                  video.blob.type
                                )
                              }
                              aria-label={`Unduh video ${index + 1}`}
                              className="inline-flex items-center gap-1 rounded-full px-2 py-2 text-xs font-bold transition hover:bg-[#F4ECE3]"
                            >
                              <Download size={15} />
                              Unduh
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                URL.revokeObjectURL(video.url);
                                videoUrlsRef.current.delete(video.url);
                                setVideos((current) =>
                                  current.filter((item) => item.id !== video.id)
                                );
                              }}
                              aria-label={`Hapus video ${index + 1}`}
                              className="rounded-full p-2 text-[#9D3039] transition hover:bg-[#FCE9E9]"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
        </div>
      </div>
    </main>
    </LocalizedContent>
  );
}

export default QuickCamera;
