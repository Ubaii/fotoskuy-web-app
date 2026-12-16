"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useLocation, useNavigate } from "@/lib/navigation";
import type { LucideIcon } from "lucide-react";

import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CircleDot,
  ImagePlus,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
  Aperture,
  Circle,
  Waves,
  Scan,
  Grid2X2,
  Sparkles,
  Thermometer,
  Moon,
  Zap,
  Palette,
  Pencil,
  Clapperboard,
  Sun,
  Film,
  Contrast,
  Cloud,
  Eye,
} from "lucide-react";

import {
  applyCanvasFilterFallback,
  applyPhotoFilter,
  applyPhotoEffect,
  drawPhotoEffect,
  getCssFilter,
  photoFilters,
  photoEffects,
  type PhotoFilterId,
  type PhotoEffectId,
  type PhotoRecord,
} from "@/features/filters/services/photoEffects";
import { cameraAccessError } from "@/features/photobooth/utils/cameraAccess";
import {
  saveActiveSession,
  type PersistedSessionState,
} from "@/features/photobooth/services/sessionPersistence";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";

type PhotoSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type CameraState = {
  photoCount?: number;
  frame?: string;
  frameName?: string;
  frameImage?: string | null;
  frameBackground?: string;
  frameAccent?: string;
  frameTextColor?: string;
  photoSlots?: PhotoSlot[] | null;
  photos?: PhotoRecord[];
  retakeIndex?: number;
  activeFilterId?: PhotoFilterId;
  activeEffectId?: PhotoEffectId;
  filterIntensity?: number;
  livePhotoEnabled?: boolean;
};

const EMPTY_CAMERA_STATE: CameraState = {};

type CameraTab = "effects" | "filters";

// Zoom kamera (1 = tanpa zoom) — dipakai di live preview, hasil foto, dan Foto Bergerak.
const CAMERA_ZOOM = 1;

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("File media tidak bisa dibaca."));

    reader.onerror = () => reject(new Error("File media tidak bisa dibaca."));
    reader.readAsDataURL(blob);
  });
}

function createVideoPoster(source: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const releaseSource = () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };

    video.addEventListener(
      "loadeddata",
      () => {
        if (!video.videoWidth || !video.videoHeight) {
          releaseSource();
          reject(new Error("Frame dari video nggak bisa dibaca."));
          return;
        }

        const scale = Math.min(
          1,
          1280 / Math.max(video.videoWidth, video.videoHeight)
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));

        const context = canvas.getContext("2d");
        if (!context) {
          releaseSource();
          reject(new Error("Thumbnail video gagal dibuat."));
          return;
        }

        try {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const poster = canvas.toDataURL("image/png");
          releaseSource();
          resolve(poster);
        } catch (error) {
          releaseSource();
          reject(error);
        }
      },
      { once: true }
    );
    video.addEventListener(
      "error",
      () => {
        releaseSource();
        reject(new Error("Format video ini nggak bisa diputar di browser."));
      },
      { once: true }
    );
    video.src = source;
    video.load();
  });
}

function createCameraPreviewState({
  photos,
  photoCount,
  session,
  activeFilterId,
  activeEffectId,
  filterIntensity,
  livePhotoEnabled,
}: {
  photos: PhotoRecord[];
  photoCount: number;
  session: CameraState;
  activeFilterId: PhotoFilterId;
  activeEffectId: PhotoEffectId;
  filterIntensity: number;
  livePhotoEnabled: boolean;
}): PersistedSessionState {
  return {
    photos,
    photoCount,
    frame: session.frame ?? "classic",
    frameName: session.frameName ?? "Klasik",
    frameImage: session.frameImage ?? null,
    frameBackground: session.frameBackground ?? "#FFFFFF",
    frameAccent: session.frameAccent ?? "#D8C8B8",
    frameTextColor: session.frameTextColor ?? "#242424",
    photoSlots: session.photoSlots ?? null,
    activeFilterId,
    activeEffectId,
    filterIntensity,
    livePhotoEnabled,
  };
}

// Gambar sumber ke canvas dengan mode "cover" + zoom seragam (rasio tetap terjaga).
function drawCover(
  context: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  zoom: number = 1
) {
  if (!sourceWidth || !sourceHeight) return;

  const scale =
    Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight) * zoom;

  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  const x = (targetWidth - width) / 2;
  const y = (targetHeight - height) / 2;

  context.drawImage(source, x, y, width, height);
}

// Ikon untuk setiap efek.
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
  vhs: Clapperboard,
};

// Ikon untuk setiap filter.
const filterIcons: Record<PhotoFilterId, LucideIcon> = {
  original: Sun,
  "vintage-film": Film,
  "black-white": Contrast,
  "soft-pink": Cloud,
  disposable: Camera,
  "cool-tone": Cloud,
  "dreamy-glow": Sparkles,
  "warm-retro": Sun,
  cinematic: Clapperboard,
  "film-grain": Aperture,
};

function CameraPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session =
    (location.state as CameraState | null) ?? EMPTY_CAMERA_STATE;

  const photoCount = session.photoCount ?? 4;
  const selectedFrame = session.frame ?? "classic";
  const selectedFrameName = session.frameName ?? "Klasik";
  const frameAccent = session.frameAccent ?? "#e53946";
  const frameAccentSurface = `color-mix(in srgb, ${frameAccent} 16%, white)`;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoGridCanvasRef = useRef<HTMLCanvasElement>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const animationRef = useRef<number | null>(null);

  const mountedRef = useRef(true);
  const capturingRef = useRef(false);
  const settingsRequestRef = useRef(0);
  const settingsTimerRef = useRef<number | null>(null);
  const persistenceDisabledRef = useRef(false);

  const [photos, setPhotos] = useState<PhotoRecord[]>(
    () => session.photos ?? []
  );

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [sessionSaveError, setSessionSaveError] = useState("");
  const [livePhotoMessage, setLivePhotoMessage] = useState("");
  const [livePhotoEnabled, setLivePhotoEnabled] = useState(
    () => session.livePhotoEnabled ?? true
  );

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isUpdatingPhotos, setIsUpdatingPhotos] = useState(false);

  const [activeFilterId, setActiveFilterId] = useState<PhotoFilterId>(
    () =>
      session.activeFilterId ??
      session.photos?.[session.retakeIndex ?? -1]?.filterId ??
      "original"
  );

  const [filterIntensity, setFilterIntensity] = useState(
    () =>
      session.filterIntensity ??
      session.photos?.[session.retakeIndex ?? -1]?.intensity ??
      100
  );

  const [activeEffectId, setActiveEffectId] = useState<PhotoEffectId>(
    () =>
      session.activeEffectId ??
      session.photos?.[session.retakeIndex ?? -1]?.effectId ??
      "none"
  );

  const [activeCameraTab, setActiveCameraTab] =
    useState<CameraTab>("effects");

  const [retakeIndex, setRetakeIndex] = useState<number | null>(
    () => session.retakeIndex ?? null
  );

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null
  );

  const remainingPhotos = Math.max(0, photoCount - photos.length);
  const canCapture = retakeIndex !== null || remainingPhotos > 0;
  const isComplete = photos.length === photoCount;

  const selectedPhoto =
    selectedPhotoIndex === null ? null : photos[selectedPhotoIndex] ?? null;

  const selectedFilter = photoFilters.find(
    (item) => item.id === activeFilterId
  );

  const selectedEffect = photoEffects.find(
    (item) => item.id === activeEffectId
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (persistenceDisabledRef.current) return;
      const state: PersistedSessionState = {
        photoCount,
        frame: selectedFrame,
        frameName: selectedFrameName,
        frameImage: session.frameImage ?? null,
        frameBackground: session.frameBackground ?? "#FFFFFF",
        frameAccent: session.frameAccent ?? "#D8C8B8",
        frameTextColor: session.frameTextColor ?? "#242424",
        photoSlots: session.photoSlots ?? null,
        photos,
        retakeIndex: retakeIndex ?? undefined,
        activeFilterId,
        activeEffectId,
        filterIntensity,
        livePhotoEnabled,
      };
      void saveActiveSession("/camera", state).then(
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
  }, [
    activeEffectId,
    activeFilterId,
    filterIntensity,
    livePhotoEnabled,
    photoCount,
    photos,
    retakeIndex,
    selectedFrame,
    selectedFrameName,
    session.frameAccent,
    session.frameBackground,
    session.frameImage,
    session.frameTextColor,
    session.photoSlots,
  ]);

  // Render efek dan filter pada frame kamera.
  const renderFrame = useCallback(
    (
      context: CanvasRenderingContext2D,
      video: HTMLVideoElement,
      width: number,
      height: number,
      effectId: PhotoEffectId,
      filterId: PhotoFilterId,
      intensity: number,
      filterInCanvas = false
    ) => {
      context.save();
      context.clearRect(0, 0, width, height);

      context.translate(width, 0);
      context.scale(-1, 1);
      context.filter = filterInCanvas
        ? getCssFilterSafe(filterId, intensity)
        : "none";

      drawCover(
        context,
        video,
        video.videoWidth,
        video.videoHeight,
        width,
        height,
        CAMERA_ZOOM
      );

      context.filter = "none";
      context.restore();

      if (filterInCanvas) {
        applyCanvasFilterFallback(
          context,
          0,
          0,
          width,
          height,
          filterId,
          intensity
        );
      }

      drawPhotoEffect(context, width, height, effectId);
    },
    []
  );

  // Preview kamera real-time pada dua lokasi.
  useEffect(() => {
    if (!cameraActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const photoGridCanvas = photoGridCanvasRef.current;

    const context = canvas?.getContext("2d", {
      willReadFrequently: true,
    });

    const gridContext = photoGridCanvas?.getContext("2d", {
      willReadFrequently: true,
    });

    if (!video || !canvas || !context) return;

    let active = true;
    let lastRenderTime = 0;
    let lastGridRenderTime = 0;
    const hasPixelEffect = activeEffectId !== "none";
    const frameInterval = hasPixelEffect ? 1000 / 12 : 50;

    const render = (timestamp: number) => {
      if (!active || !mountedRef.current) return;

      if (
        timestamp - lastRenderTime >= frameInterval &&
        video.readyState >= 2 &&
        video.videoWidth > 0
      ) {
        lastRenderTime = timestamp;
        const ratio = video.videoWidth / video.videoHeight;
        const isMobile = window.innerWidth < 640;
        const width = hasPixelEffect
          ? isMobile
            ? 240
            : 320
          : isMobile
            ? 360
            : 480;
        const height = Math.round(width / ratio);

        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }

        renderFrame(
          context,
          video,
          width,
          height,
          activeEffectId,
          activeFilterId,
          filterIntensity
        );

        const gridInterval = hasPixelEffect ? 200 : 50;
        if (
          photoGridCanvas &&
          gridContext &&
          timestamp - lastGridRenderTime >= gridInterval
        ) {
          lastGridRenderTime = timestamp;

          if (
            photoGridCanvas.width !== width ||
            photoGridCanvas.height !== height
          ) {
            photoGridCanvas.width = width;
            photoGridCanvas.height = height;
          }

          gridContext.clearRect(0, 0, width, height);
          gridContext.drawImage(canvas, 0, 0, width, height);
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render(performance.now());

    return () => {
      active = false;

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [
    cameraActive,
    activeEffectId,
    activeFilterId,
    filterIntensity,
    renderFrame,
  ]);

  // Bersihkan kamera ketika halaman ditinggalkan.
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      settingsRequestRef.current += 1;
      if (settingsTimerRef.current !== null) {
        window.clearTimeout(settingsTimerRef.current);
        settingsTimerRef.current = null;
      }

      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const startCamera = async () => {
    let stream: MediaStream | null = null;

    try {
      setCameraError("");

      if (!window.isSecureContext) {
        throw new Error(
          "Kamera perlu HTTPS atau localhost. Buka aplikasi melalui localhost atau alamat HTTPS."
        );
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser tidak mendukung kamera. Gunakan versi terbaru Chrome, Edge, atau Firefox."
        );
      }

      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          aspectRatio: { ideal: 4 / 3 },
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

      const video = videoRef.current;

      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      setCameraActive(true);
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      setCameraActive(false);

      setCameraError(cameraAccessError(error));
    }
  };

  const takePhoto = (): string | null => {
    const video = videoRef.current;

    if (!video || video.videoWidth === 0) return null;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!context) return null;

    // Mirror + zoom yang sama dengan live preview.
    context.translate(canvas.width, 0);
    context.scale(-1, 1);

    drawCover(
      context,
      video,
      video.videoWidth,
      video.videoHeight,
      canvas.width,
      canvas.height,
      CAMERA_ZOOM
    );

    return canvas.toDataURL("image/png");
  };

  // Selalu proses dari foto asli.
  const processPhoto = async (
    original: string,
    filterId: PhotoFilterId = activeFilterId,
    intensity: number = filterIntensity,
    effectId: PhotoEffectId = activeEffectId
  ) => {
    const filtered = await applyPhotoFilter(
      original,
      filterId,
      intensity
    );

    return applyPhotoEffect(filtered, effectId);
  };

  // Terapkan satu pengaturan ke seluruh foto.
  const updateAllPhotos = (
    nextEffect: PhotoEffectId = activeEffectId,
    nextFilter: PhotoFilterId = activeFilterId,
    nextIntensity: number = filterIntensity
  ) => {
    if (capturingRef.current) return;

    if (settingsTimerRef.current !== null) {
      window.clearTimeout(settingsTimerRef.current);
    }

    const requestId = ++settingsRequestRef.current;
    setActiveEffectId(nextEffect);
    setActiveFilterId(nextFilter);
    setFilterIntensity(nextIntensity);
    setFilterError("");

    if (photos.length === 0) {
      setIsUpdatingPhotos(false);
      return;
    }

    setIsUpdatingPhotos(true);
    settingsTimerRef.current = window.setTimeout(() => {
      void (async () => {
        try {
          const updatedPhotos: PhotoRecord[] = [];

          for (const photo of photos) {
            if (
              !mountedRef.current ||
              requestId !== settingsRequestRef.current
            ) {
              return;
            }

            if (photo.animatedGif || photo.motionVideo) {
              updatedPhotos.push({
                ...photo,
                processed: photo.animatedGif ?? photo.processed,
                filterId: nextFilter,
                intensity: nextIntensity,
                effectId: "none",
              });
            } else {
              const processed = await processPhoto(
                photo.original,
                nextFilter,
                nextIntensity,
                nextEffect
              );

              updatedPhotos.push({
                ...photo,
                processed,
                filterId: nextFilter,
                intensity: nextIntensity,
                effectId: nextEffect,
              });
            }

            await wait(0);
          }

          if (
            !mountedRef.current ||
            requestId !== settingsRequestRef.current
          ) {
            return;
          }

          setPhotos(updatedPhotos);
        } catch (error) {
          if (requestId === settingsRequestRef.current) {
            setFilterError(
              error instanceof Error
                ? error.message
                : "Gagal menerapkan pengaturan ke semua foto."
            );
          }
        } finally {
          if (
            mountedRef.current &&
            requestId === settingsRequestRef.current
          ) {
            settingsTimerRef.current = null;
            setIsUpdatingPhotos(false);
          }
        }
      })();
    }, 140);
  };

  // Rekam klip singkat untuk foto bergerak.
  const recordLiveMoment = async (
    duration = 3000
  ): Promise<string | null> => {
    if (!livePhotoEnabled) return null;

    const video = videoRef.current;

    if (
      !video ||
      video.videoWidth === 0 ||
      typeof MediaRecorder === "undefined"
    ) {
      setLivePhotoMessage("Browser ini belum mendukung Foto Bergerak.");
      return null;
    }

    let recorder: MediaRecorder | null = null;
    let recordingStream: MediaStream | null = null;
    let animationId: number | null = null;
    let running = true;

    try {
      const canvas = document.createElement("canvas");
      const ratio = video.videoWidth / video.videoHeight;
      const width = window.innerWidth < 640 ? 360 : 480;

      canvas.width = width;
      canvas.height = Math.round(width / ratio);

      const context = canvas.getContext("2d", {
        willReadFrequently: true,
      });

      if (!context || !canvas.captureStream) return null;

      let lastRenderTime = 0;
      const render = (timestamp: number) => {
        if (!running || !mountedRef.current) return;

        if (timestamp - lastRenderTime >= 50) {
          lastRenderTime = timestamp;
          renderFrame(
            context,
            video,
            canvas.width,
            canvas.height,
            activeEffectId,
            activeFilterId,
            filterIntensity,
            true
          );
        }

        animationId = requestAnimationFrame(render);
      };

      render(performance.now());

      recordingStream = canvas.captureStream(20);

      const mimeType = [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      recorder = mimeType
        ? new MediaRecorder(recordingStream, { mimeType })
        : new MediaRecorder(recordingStream);

      recorderRef.current = recorder;

      const chunks: Blob[] = [];

      const clipPromise = new Promise<string | null>((resolve) => {
        recorder!.ondataavailable = (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        };

        recorder!.onstop = async () => {
          running = false;

          if (animationId !== null) {
            cancelAnimationFrame(animationId);
          }

          const blob = new Blob(chunks, {
            type: recorder!.mimeType || "video/webm",
          });

          if (!blob.size) {
            setLivePhotoMessage(
              "Klip Live Photo gagal dibuat. Foto biasa tetap tersimpan."
            );
            resolve(null);
            return;
          }

          try {
            resolve(await readBlobAsDataUrl(blob));
          } catch {
            setLivePhotoMessage(
              "Klip Live Photo gagal diproses. Foto biasa tetap tersimpan."
            );
            resolve(null);
          }
        };

        recorder!.onerror = () => {
          running = false;

          if (animationId !== null) {
            cancelAnimationFrame(animationId);
          }

          setLivePhotoMessage(
            "Perekaman Live Photo gagal. Foto biasa tetap tersimpan."
          );
          resolve(null);
        };
      });

      recorder.start();
      await wait(duration);

      if (recorder.state !== "inactive") recorder.stop();

      return await clipPromise;
    } catch {
      running = false;

      if (animationId !== null) {
        cancelAnimationFrame(animationId);
      }

      if (recorder?.state === "recording") recorder.stop();

      setLivePhotoMessage(
        "Foto biasa tetap tersimpan, tetapi klip gagal dibuat."
      );

      return null;
    } finally {
      running = false;

      if (animationId !== null) {
        cancelAnimationFrame(animationId);
      }

      recordingStream?.getTracks().forEach((track) => track.stop());

      if (recorderRef.current === recorder) {
        recorderRef.current = null;
      }
    }
  };

  // Ambil foto sesuai jumlah sesi atau foto ulang.
  const startPhotoSession = async () => {
    if (
      !cameraActive ||
      capturingRef.current ||
      !canCapture
    ) {
      return;
    }

    capturingRef.current = true;
    setIsCapturing(true);
    setFilterError("");
    setLivePhotoMessage("");

    const targetIndex = retakeIndex;
    const captureCount = targetIndex === null ? remainingPhotos : 1;

    try {
      for (let i = 0; i < captureCount; i++) {
        if (!mountedRef.current) return;

        let liveClipPromise: Promise<string | null> | null = null;
        for (let number = 3; number >= 1; number--) {
          setCountdown(number);
          if (number === 2 && livePhotoEnabled) {
            liveClipPromise = recordLiveMoment(3750);
          }
          await wait(1000);
        }

        // Angka 0 tidak menampilkan tulisan apa pun.
        setCountdown(0);
        await wait(250);

        const original = takePhoto();
        if (!liveClipPromise) {
          liveClipPromise = recordLiveMoment();
        }

        if (original) {
          let processed = original;

          try {
            processed = await processPhoto(original);
          } catch (error) {
            setFilterError(
              error instanceof Error
                ? error.message
                : "Efek gagal diterapkan."
            );
          }

          const liveClip = await liveClipPromise;

          const photo: PhotoRecord = {
            original,
            processed,
            filterId: activeFilterId,
            intensity: filterIntensity,
            effectId: activeEffectId,
            liveClip,
            liveClipFilterId: liveClip ? activeFilterId : null,
            liveClipIntensity: liveClip ? filterIntensity : null,
            liveClipEffectId: liveClip ? activeEffectId : null,
          };

          setPhotos((previous) =>
            targetIndex === null
              ? [...previous, photo]
              : previous.map((item, index) =>
                index === targetIndex ? photo : item
              )
          );
          if (targetIndex !== null) setRetakeIndex(null);
        } else {
          await liveClipPromise;
        }

        setCountdown(null);

        if (i < captureCount - 1) {
          await wait(1000);
        }
      }
    } finally {
      capturingRef.current = false;
      setCountdown(null);
      setIsCapturing(false);
    }
  };

  // Upload gambar atau video dari perangkat.
  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).filter(
      (file) =>
        file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    const targetIndex = retakeIndex;
    const available = targetIndex === null ? remainingPhotos : 1;
    const createdVideoUrls: string[] = [];

    try {
      const selected = files.slice(0, available);
      const uploaded: PhotoRecord[] = [];

      for (const file of selected) {
        const motionVideo = file.type.startsWith("video/");
        const videoUrl = motionVideo ? URL.createObjectURL(file) : null;
        if (videoUrl) createdVideoUrls.push(videoUrl);

        const animatedGif =
          file.type === "image/gif" ||
          file.name.toLowerCase().endsWith(".gif");
        const original = videoUrl
          ? await createVideoPoster(videoUrl)
          : await readBlobAsDataUrl(file);

        let processed = original;

        if (!animatedGif && !motionVideo) {
          try {
            processed = await processPhoto(original);
          } catch (error) {
            setFilterError(
              error instanceof Error
                ? error.message
                : "Efek gagal diterapkan."
            );
          }
        }

        uploaded.push({
          original,
          processed,
          animatedGif: animatedGif ? original : null,
          motionVideo: videoUrl,
          motionVideoName: videoUrl ? file.name : null,
          motionVideoBlob: videoUrl ? file : null,
          filterId: activeFilterId,
          intensity: filterIntensity,
          effectId:
            animatedGif || motionVideo ? "none" : activeEffectId,
          liveClip: null,
          liveClipFilterId: null,
          liveClipIntensity: null,
          liveClipEffectId: null,
        });
      }

      if (targetIndex !== null && uploaded.length) {
        const replacedVideo = photos[targetIndex]?.motionVideo;
        if (replacedVideo) URL.revokeObjectURL(replacedVideo);
      }

      setPhotos((previous) => {
        if (targetIndex === null) {
          return [...previous, ...uploaded].slice(0, photoCount);
        }

        return previous.map((photo, index) =>
          index === targetIndex ? uploaded[0] ?? photo : photo
        );
      });
      if (targetIndex !== null && uploaded.length) {
        setRetakeIndex(null);
      }
    } catch (cause) {
      createdVideoUrls.forEach((url) => URL.revokeObjectURL(url));
      setCameraError(
        cause instanceof Error
          ? cause.message
          : "Ada media yang gagal diunggah."
      );
    }

    event.target.value = "";
  };

  const deletePhoto = (index: number) => {
    if (isCapturing) return;

    settingsRequestRef.current += 1;
    setIsUpdatingPhotos(false);
    const removedVideo = photos[index]?.motionVideo;
    if (removedVideo) URL.revokeObjectURL(removedVideo);

    setPhotos((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setSelectedPhotoIndex((current) => {
      if (current === index) return null;

      return current !== null && current > index
        ? current - 1
        : current;
    });
  };

  const retakeAll = () => {
    if (isCapturing) return;

    settingsRequestRef.current += 1;
    setIsUpdatingPhotos(false);
    photos.forEach((photo) => {
      if (photo.motionVideo) URL.revokeObjectURL(photo.motionVideo);
    });

    setPhotos([]);
    setSelectedPhotoIndex(null);
    setRetakeIndex(null);
  };

  const handleContinue = async () => {
    if (
      !isComplete ||
      isCapturing ||
      isUpdatingPhotos
    ) {
      return;
    }

    persistenceDisabledRef.current = true;
    const state = createCameraPreviewState({
      photos,
      photoCount,
      session,
      activeFilterId,
      activeEffectId,
      filterIntensity,
      livePhotoEnabled,
    });

    try {
      await saveActiveSession("/preview", state);
      navigate("/preview", {
        state: {
          ...state,
          liveClips: photos.map((photo) => photo.liveClip),
        },
      });
    } catch (error) {
      persistenceDisabledRef.current = false;
      setCameraError(
        error instanceof Error
          ? error.message
          : "Sesi gagal disimpan sebelum dibuka di Preview."
      );
    }
  };

  const resetFilter = () => {
    updateAllPhotos(
      activeEffectId,
      "original",
      100
    );
  };

  const resetEffect = () => {
    updateAllPhotos(
      "none",
      activeFilterId,
      filterIntensity
    );
  };

  return (
    <LocalizedContent>
    <main className="min-h-screen px-5 pt-32 pb-20 text-[#242424]">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 text-center">
          <p className="mb-4 text-[10px] font-bold tracking-[0.25em] text-[#B69B83]">
            FOTOSKUY WEB PHOTOBOOTH
          </p>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Siap-siap
            <span className="block text-[#B69B83]">
              abadikan momenmu.
            </span>
          </h1>

          <p className="mt-4 text-sm text-[#242424]/50">
            Atur pose, pilih efek, lalu abadikan momenmu!
          </p>
        </header>

        {/* PROGRESS */}
        <div className="mx-auto mb-10 max-w-xl">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-semibold">Sesi fotomu</span>

            <span className="font-semibold text-[#B69B83]">
              {photos.length} / {photoCount} foto
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#E5D9CC]">
            <div
              className="h-full rounded-full bg-[#B69B83] transition-all"
              style={{
                width: `${(photos.length / photoCount) * 100}%`,
              }}
            />
          </div>

          <div className="mt-3 flex justify-between text-xs text-[#242424]/45">
            <span>{selectedFrameName}</span>
            <span>{photoCount} Foto</span>
          </div>
        </div>

        <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          {/* CAMERA SECTION */}
          <section className="min-w-0 rounded-[28px] border border-white bg-white/70 p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Studio Kamera</h2>

                <p className="mt-1 text-xs text-[#242424]/45">
                  Pilih efek dan lihat hasilnya langsung.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-2 text-[10px] tracking-wider ${cameraActive
                  ? "bg-green-100 text-green-700"
                  : "bg-[#E8DFD5] text-[#8A6A4D]"
                  }`}
              >
                {cameraActive ? "KAMERA AKTIF" : "KAMERA NONAKTIF"}
              </span>
            </div>

            {/* MAIN CAMERA PREVIEW */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#242424]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute h-px w-px opacity-0"
              />

              <canvas
                ref={canvasRef}
                style={{ filter: getCssFilter(activeFilterId, filterIntensity) }}
                className={`absolute inset-0 h-full w-full object-cover ${cameraActive ? "block" : "hidden"
                  }`}
              />

              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white/70">
                  <Camera size={42} strokeWidth={1.2} />

                  <p className="mt-4 text-sm font-medium">
                    Kameramu lagi nunggu nih
                  </p>

                  <p className="mt-2 text-xs text-white/40">
                    Nyalakan kamera dulu buat mulai foto-foto.
                  </p>
                </div>
              )}

              {countdown !== null && countdown > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <span className="animate-pulse text-8xl font-bold text-white drop-shadow-lg sm:text-9xl">
                    {countdown}
                  </span>
                </div>
              )}

              {cameraActive && countdown === null && (
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/35 px-3 py-2 text-[10px] text-white">
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                  LIVE PREVIEW
                </div>
              )}

              <button
                type="button"
                onClick={() => setLivePhotoEnabled((enabled) => !enabled)}
                disabled={isCapturing || isUpdatingPhotos}
                aria-pressed={livePhotoEnabled}
                aria-label={
                  livePhotoEnabled ? "Matikan Live Photo" : "Nyalakan Live Photo"
                }
                title={
                  livePhotoEnabled ? "Live Photo aktif" : "Live Photo mati"
                }
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65 disabled:opacity-50"
              >
                <CircleDot size={21} strokeWidth={1.8} />
                {!livePhotoEnabled && (
                  <span
                    aria-hidden="true"
                    className="absolute h-0.5 w-7 rotate-45 rounded-full bg-white"
                  />
                )}
              </button>
            </div>

            {/* CAMERA ACTIONS (tepat di bawah preview kamera) */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#242424] px-3 py-4 text-sm font-semibold text-white transition hover:bg-[#B69B83] sm:gap-3 sm:text-base"
                >
                  <Camera size={19} />
                  Nyalakan Kamera
                </button>
              ) : (
                <button
                  onClick={startPhotoSession}
                  disabled={
                    isCapturing ||
                    isUpdatingPhotos ||
                    !canCapture
                  }
                  className="flex items-center justify-center gap-2 rounded-full bg-[#242424] px-3 py-4 text-sm font-semibold text-white transition hover:bg-[#B69B83] disabled:opacity-40 sm:gap-3 sm:text-base"
                >
                  <Camera size={19} />

                  {isCapturing
                    ? "Lagi motret..."
                    : retakeIndex !== null
                      ? "Foto Ulang"
                      : remainingPhotos <= 0
                        ? "Sesi Selesai"
                        : "Jepret Foto"}
                </button>
              )}

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={
                  !canCapture ||
                  isCapturing ||
                  isUpdatingPhotos
                }
                className="flex items-center justify-center gap-2 rounded-full border border-[#B69B83]/40 px-3 py-4 text-sm font-semibold transition hover:bg-white disabled:opacity-40 sm:gap-3 sm:text-base"
              >
                <Upload size={17} />
                Unggah Foto mu bro
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleUpload}
                className="hidden"
              />
            </div>

            <p className="mt-3 text-center text-[11px] text-[#242424]/40">
              Campur jepretan kamera dengan gambar atau video dari galeri.
            </p>
            <p className="mt-1 text-center text-[11px] text-[#242424]/40">
              Sesi tersimpan otomatis di browser ini selama 24 jam.
            </p>

            {/* ERROR MESSAGES */}
            {cameraError && (
              <p className="mt-4 text-sm text-red-500">
                {cameraError}
              </p>
            )}

            {filterError && (
              <p role="alert" className="mt-3 text-sm text-red-500">
                {filterError}
              </p>
            )}

            {sessionSaveError && (
              <p role="alert" className="mt-3 text-sm text-red-500">
                {sessionSaveError}
              </p>
            )}

            {livePhotoMessage && (
              <p className="mt-3 text-center text-xs text-[#8A6A4D]">
                {livePhotoMessage}
              </p>
            )}

            {/* CAMERA SETTINGS */}
            <section className="mt-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B69B83]">
                    Camera Settings
                  </p>

                  <h3 className="mt-1 text-sm font-bold">
                    Sesuaikan tampilan kamera
                  </h3>
                </div>

                <span className="text-[10px] text-[#242424]/40">
                  {activeCameraTab === "effects"
                    ? "Camera Effects"
                    : "Color Filters"}
                </span>
              </div>

              {/* TABS */}
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#EDE5DC] p-1">
                <button
                  type="button"
                  onClick={() => setActiveCameraTab("effects")}
                  aria-pressed={activeCameraTab === "effects"}
                  aria-label="Efek kamera"
                  title="Efek Kamera"
                  className={`flex flex-1 items-center justify-center rounded-lg py-3 transition-all duration-300 ${activeCameraTab === "effects"
                    ? "bg-white text-[#A18468] shadow-sm"
                    : "text-[#242424]/45 hover:bg-white/50 hover:text-[#242424]"
                    }`}
                >
                  <Sparkles size={20} strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCameraTab("filters")}
                  aria-pressed={activeCameraTab === "filters"}
                  aria-label="Filter kamera"
                  title="Filter Kamera"
                  className={`flex flex-1 items-center justify-center rounded-lg py-3 transition-all duration-300 ${activeCameraTab === "filters"
                    ? "bg-white text-[#A18468] shadow-sm"
                    : "text-[#242424]/45 hover:bg-white/50 hover:text-[#242424]"
                    }`}
                >
                  <SlidersHorizontal size={20} strokeWidth={1.8} />
                </button>
              </div>

              {/* EFFECTS TAB */}
              {activeCameraTab === "effects" && (
                <div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">
                        {selectedEffect?.name ?? "Original"}
                      </p>

                      <p className="mt-1 truncate text-[10px] text-[#242424]/45">
                        {selectedEffect?.description ??
                          "Tampilan kamera normal."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={resetEffect}
                      disabled={
                        isCapturing ||
                        isUpdatingPhotos ||
                        activeEffectId === "none"
                      }
                      className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold text-[#242424] transition-colors hover:-translate-y-0.5 disabled:opacity-40"
                      style={{
                        borderColor: frameAccent,
                        backgroundColor: frameAccentSurface,
                      }}
                    >
                      Reset
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {photoEffects.map((effect) => {
                      const active = activeEffectId === effect.id;
                      const EffectIcon = effectIcons[effect.id];

                      return (
                        <button
                          key={effect.id}
                          type="button"
                          disabled={isCapturing || isUpdatingPhotos}
                          onClick={() =>
                            updateAllPhotos(
                              effect.id,
                              activeFilterId,
                              filterIntensity
                            )
                          }
                          aria-pressed={active}
                          title={effect.description}
                          className={`relative flex min-h-16 min-w-0 touch-manipulation flex-col items-center justify-center gap-2 rounded-xl border px-2 py-4 transition-all disabled:opacity-40 ${active
                            ? "border-[#B69B83] bg-[#F1E7DC] text-[#242424]"
                            : "border-[#E8DFD5] bg-white text-[#242424]/60 hover:border-[#B69B83]/60"
                            }`}
                        >
                          {active && (
                            <span className="absolute right-2 top-2">
                              <Check
                                size={12}
                                className="text-[#A18468]"
                              />
                            </span>
                          )}

                          <EffectIcon
                            size={22}
                            strokeWidth={1.7}
                            className={
                              active ? "text-[#A18468]" : ""
                            }
                          />

                          <span className="w-full truncate text-center text-[10px] font-semibold">
                            {effect.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 text-[10px] text-[#242424]/40">
                    {photos.some(
                      (photo) => photo.animatedGif || photo.motionVideo
                    )
                      ? "GIF dan video tetap bergerak; efek khusus diterapkan ke foto biasa."
                      : "Efek diterapkan langsung ke semua foto."}
                  </p>
                </div>
              )}

              {/* FILTER TAB */}
              {activeCameraTab === "filters" && (
                <div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">
                        {selectedFilter?.name ?? "Original"}
                      </p>

                      <p className="mt-1 text-[10px] text-[#242424]/45">
                        Pilih nuansa warna untuk semua fotomu.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={resetFilter}
                      disabled={isCapturing || isUpdatingPhotos}
                      className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold text-[#242424] transition-colors hover:-translate-y-0.5 disabled:opacity-40"
                      style={{
                        borderColor: frameAccent,
                        backgroundColor: frameAccentSurface,
                      }}
                    >
                      Reset
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {photoFilters.map((filter) => {
                      const active = activeFilterId === filter.id;
                      const FilterIcon = filterIcons[filter.id];

                      return (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() =>
                            updateAllPhotos(
                              activeEffectId,
                              filter.id,
                              filterIntensity
                            )
                          }
                          disabled={isCapturing || isUpdatingPhotos}
                          aria-pressed={active}
                          className={`relative flex min-h-16 min-w-0 touch-manipulation flex-col items-center justify-center gap-2 rounded-xl border px-2 py-4 transition-all disabled:opacity-40 ${active
                            ? "border-[#B69B83] bg-[#F1E7DC] text-[#242424]"
                            : "border-[#E8DFD5] bg-white text-[#242424]/60 hover:border-[#B69B83]/60"
                            }`}
                        >
                          {active && (
                            <span className="absolute right-2 top-2">
                              <Check
                                size={12}
                                className="text-[#A18468]"
                              />
                            </span>
                          )}

                          <FilterIcon
                            size={22}
                            strokeWidth={1.7}
                            className={
                              active ? "text-[#A18468]" : ""
                            }
                          />

                          <span className="w-full truncate text-center text-[10px] font-semibold">
                            {filter.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="mt-4 flex items-center gap-3 text-xs text-[#242424]/65">
                    <SlidersHorizontal size={15} />

                    <span className="shrink-0">Intensitas</span>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filterIntensity}
                      disabled={isCapturing}
                      onChange={(event) =>
                        updateAllPhotos(
                          activeEffectId,
                          activeFilterId,
                          Number(event.target.value)
                        )
                      }
                      className="min-w-0 flex-1 accent-[#B69B83]"
                    />

                    <span className="w-9 text-right tabular-nums">
                      {filterIntensity}%
                    </span>
                  </label>
                </div>
              )}

              {isUpdatingPhotos && (
                <p className="mt-3 text-center text-[10px] text-[#8A6A4D]">
                  Menerapkan pengaturan ke semua foto...
                </p>
              )}
            </section>
          </section>

          {/* PHOTO PREVIEW */}
          <section className="min-w-0 rounded-[28px] border border-white bg-white/70 p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Foto-Fotomu</h2>

                <p className="mt-1 text-xs text-[#242424]/45">
                  Momen yang sudah kamu abadikan.
                </p>
              </div>

              <span className="text-xs font-semibold text-[#B69B83]">
                {photos.length}/{photoCount}
              </span>
            </div>

            {/* PHOTO GRID + CAMERA */}
            <div className="grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <div
                  key={`photo-${index}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#D8C8B8]/40 bg-[#E8DFD5]"
                >
                  {photo.motionVideo ? (
                    <video
                      src={photo.motionVideo}
                      autoPlay
                      loop
                      muted
                      playsInline
                      style={{
                        filter: getCssFilter(photo.filterId, photo.intensity),
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={photo.animatedGif ?? photo.processed}
                      alt={`Foto ${index + 1}`}
                      style={{
                        filter: photo.animatedGif
                          ? getCssFilter(photo.filterId, photo.intensity)
                          : "none",
                      }}
                      className="h-full w-full object-cover"
                    />
                  )}

                  <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-bold">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <button
                    onClick={() => setSelectedPhotoIndex(index)}
                    className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[9px] font-semibold text-white"
                  >
                    <Play size={11} />
                    {photo.liveClip || photo.animatedGif || photo.motionVideo
                      ? "GERAK"
                      : "LIHAT"}
                  </button>

                  <button
                    onClick={() => deletePhoto(index)}
                    disabled={isCapturing || isUpdatingPhotos}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white hover:bg-red-500"
                    aria-label={`Hapus foto ${index + 1}`}
                  >
                    <Trash2 size={13} />
                  </button>

                  <span className="absolute bottom-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#B69B83]">
                    <Check size={13} />
                  </span>
                </div>
              ))}

              {/* LIVE CAMERA CARD */}
              {photos.length < photoCount && (
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#B69B83]/40 bg-[#242424]">
                  <canvas
                    ref={photoGridCanvasRef}
                    style={{ filter: getCssFilter(activeFilterId, filterIntensity) }}
                    className={`absolute inset-0 h-full w-full object-cover ${cameraActive ? "block" : "hidden"
                      }`}
                  />

                  {!cameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white/60">
                      <Camera size={28} strokeWidth={1.3} />

                      <span className="mt-2 text-[10px]">
                        Live Camera
                      </span>
                    </div>
                  )}

                  {cameraActive && (
                    <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-1 text-[8px] text-white">
                      LIVE
                    </span>
                  )}

                  {countdown !== null && countdown > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                      <span className="text-4xl font-bold text-white">
                        {countdown}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!cameraActive) {
                        void startCamera();
                      } else {
                        void startPhotoSession();
                      }
                    }}
                    disabled={
                      isCapturing ||
                      isUpdatingPhotos ||
                      (cameraActive && !canCapture)
                    }
                    className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-white/95 py-2 text-[10px] font-bold text-[#242424] disabled:opacity-40"
                  >
                    <Camera size={13} />

                    {!cameraActive
                      ? "Nyalakan Kamera"
                      : isCapturing
                        ? "Memotret..."
                        : retakeIndex !== null
                          ? "Foto Ulang"
                          : "Ambil Foto"}
                  </button>
                </div>
              )}

              {/* EMPTY PHOTO SLOTS */}
              {Array.from({
                length: Math.max(
                  0,
                  photoCount -
                  photos.length -
                  (photos.length < photoCount ? 1 : 0)
                ),
              }).map((_, index) => (
                <div
                  key={`empty-${index}`}
                  className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-[#D8C8B8] bg-[#E8DFD5]/60 text-[#B69B83]/60"
                >
                  <ImagePlus size={24} strokeWidth={1.3} />

                  <span className="mt-2 text-[10px]">
                    Photo {photos.length + index + 2}
                  </span>
                </div>
              ))}
            </div>

            {photos.length > 0 && (
              <button
                onClick={retakeAll}
                disabled={isCapturing || isUpdatingPhotos}
                className="mt-5 flex w-full items-center justify-center gap-2 text-xs text-[#242424]/50 hover:text-red-500 disabled:opacity-40"
              >
                <RefreshCw size={14} />
                Foto Ulang Semua
              </button>
            )}

            <button
              onClick={handleContinue}
              disabled={
                !isComplete ||
                isCapturing ||
                isUpdatingPhotos
              }
              className="mt-5 flex w-full items-center justify-center gap-3 rounded-full bg-[#242424] py-4 font-semibold text-white transition hover:bg-[#B69B83] disabled:cursor-not-allowed disabled:opacity-30"
            >
              {isUpdatingPhotos
                ? "Memproses Foto..."
                : isComplete
                  ? "Lanjut Lihat Hasil"
                  : "Lengkapi Foto Dulu"}

              <ArrowRight size={18} />
            </button>
            {isComplete && (
              <p className="mt-2 text-center text-xs text-[#242424]/45">
                Sesi lengkap. Foto ulang atau lanjut ke hasil saat kamu siap.
              </p>
            )}

            {!isComplete && (
              <p className="mt-3 text-center text-[10px] text-[#242424]/40">
                Tinggal {remainingPhotos} foto lagi, nih.
              </p>
            )}
          </section>
        </div>

        <button
          onClick={() => navigate("/booth")}
          className="mx-auto mt-10 flex min-h-12 items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold text-[#242424] transition hover:-translate-y-0.5"
          style={{
            borderColor: frameAccent,
            backgroundColor: frameAccentSurface,
          }}
        >
          <ArrowLeft size={16} />
          Kembali Pilih Bingkai
        </button>

        {/* PHOTO DETAIL MODAL */}
        {selectedPhoto && (
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/75 p-5"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedPhotoIndex(null)}
          >
            <div
              className="relative w-full max-w-xl rounded-3xl bg-[#F5F0E8] p-5 sm:p-7"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                onClick={() => setSelectedPhotoIndex(null)}
                className="absolute right-4 top-4 rounded-full p-2 text-[#242424]/60 hover:bg-white"
                aria-label="Tutup"
              >
                <X size={20} />
              </button>

              <h2 className="mb-4 pr-10 text-lg font-semibold">
                Foto {String(selectedPhotoIndex! + 1).padStart(2, "0")} dari{" "}
                {photos.length}
              {selectedPhoto.liveClip && " · Live Photo"}
              {selectedPhoto.motionVideo && " · Video"}
              {selectedPhoto.animatedGif && " · GIF"}
              </h2>

              {selectedPhoto.liveClip ? (
                <video
                  key={selectedPhoto.liveClip}
                  src={selectedPhoto.liveClip}
                  playsInline
                  controls
                  className="max-h-[65vh] w-full rounded-2xl bg-black object-contain"
                />
              ) : selectedPhoto.motionVideo ? (
                <video
                  src={selectedPhoto.motionVideo}
                  playsInline
                  controls
                  autoPlay
                  loop
                  muted
                  className="max-h-[65vh] w-full rounded-2xl bg-black object-contain"
                />
              ) : (
                <img
                  src={selectedPhoto.animatedGif ?? selectedPhoto.processed}
                  alt={`Foto ${selectedPhotoIndex! + 1}`}
                  style={{
                    filter: selectedPhoto.animatedGif
                      ? getCssFilter(
                          selectedPhoto.filterId,
                          selectedPhoto.intensity
                        )
                      : "none",
                  }}
                  className="max-h-[65vh] w-full rounded-2xl object-contain"
                />
              )}

              <div className="mt-4 flex flex-wrap justify-between gap-3">
                <button
                  onClick={() => {
                    if (selectedPhotoIndex !== null) {
                      deletePhoto(selectedPhotoIndex);
                    }
                  }}
                  className="flex items-center gap-2 rounded-full border border-red-300 px-4 py-2 text-sm text-red-700"
                >
                  <Trash2 size={15} />
                  Hapus Foto
                </button>

                <button
                  onClick={() =>
                    setSelectedPhotoIndex((index) =>
                      index === null
                        ? null
                        : (index - 1 + photos.length) % photos.length
                    )
                  }
                  disabled={photos.length < 2}
                  className="flex items-center gap-2 rounded-full border border-[#B69B83]/40 px-4 py-2 text-sm disabled:opacity-40"
                >
                  <ArrowLeft size={15} />
                  Sebelumnya
                </button>

                <button
                  onClick={() =>
                    setSelectedPhotoIndex((index) =>
                      index === null
                        ? null
                        : (index + 1) % photos.length
                    )
                  }
                  disabled={photos.length < 2}
                  className="flex items-center gap-2 rounded-full border border-[#B69B83]/40 px-4 py-2 text-sm disabled:opacity-40"
                >
                  Berikutnya
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
    </LocalizedContent>
  );
}

// CSS filter helper dipisah agar import tetap ringkas.
function getCssFilterSafe(
  filterId: PhotoFilterId,
  intensity: number
): string {
  const amount = Math.max(0, Math.min(100, intensity)) / 100;

  switch (filterId) {
    case "vintage-film":
      return `sepia(${0.55 * amount}) saturate(${1 + 0.18 * amount}) contrast(${1 + 0.08 * amount})`;

    case "black-white":
      return `grayscale(${amount}) contrast(${1 + 0.15 * amount})`;

    case "soft-pink":
      return `sepia(${0.12 * amount}) saturate(${1 + 0.28 * amount}) hue-rotate(${-10 * amount}deg) brightness(${1 + 0.03 * amount})`;

    case "disposable":
      return `sepia(${0.12 * amount}) saturate(${1 + 0.4 * amount}) contrast(${1 + 0.18 * amount}) brightness(${1 + 0.06 * amount})`;

    case "cool-tone":
      return `hue-rotate(${180 * amount}deg) saturate(${1 + 0.08 * amount})`;

    case "dreamy-glow":
      return `brightness(${1 + 0.1 * amount}) saturate(${1 + 0.08 * amount})`;

    case "warm-retro":
      return `sepia(${0.3 * amount}) saturate(${1 + 0.2 * amount}) contrast(${1 - 0.04 * amount})`;

    case "cinematic":
      return `contrast(${1 + 0.2 * amount}) saturate(${1 - 0.14 * amount}) brightness(${1 - 0.03 * amount})`;

    case "film-grain":
      return `contrast(${1 + 0.1 * amount}) saturate(${1 - 0.06 * amount})`;

    default:
      return "none";
  }
}

export default CameraPage;