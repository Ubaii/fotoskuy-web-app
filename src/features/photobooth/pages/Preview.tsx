"use client";

import { useEffect, useRef, useState } from "react";
import type { ElementType, PointerEvent as ReactPointerEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Download,
  Pause,
  Play,
  SlidersHorizontal,
  WandSparkles,
  Trash2,
  Circle,
  Scan,
  CircleDot,
  RefreshCw,
  FlipHorizontal,
  Grid2X2,
  PanelsTopLeft,
  Aperture,
  Thermometer,
  ScanLine,
  Moon,
  AudioWaveform,
  Palette,
  Pencil,
  Video,
  RotateCcw,
  Check,
  Eye,
  Share2,
} from "lucide-react";
import { applyPalette, GIFEncoder, quantize } from "gifenc";
import { useLocation, useNavigate } from "@/lib/navigation";
import {
  classicColorPresets,
  type ClassicColorPreset,
} from "@/features/frames/data/everydayFrames";
import {
  applyCanvasFilterFallback,
  applyPhotoEffect,
  applyPhotoFilter,
  getCssFilter,
  photoEffects,
  photoFilters,
  type PhotoEffectId,
  type PhotoFilterId,
  type PhotoRecord,
} from "@/features/filters/services/photoEffects";
import { createZip } from "@/features/photobooth/utils/createZip";
import {
  clearActiveSession,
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
type PreviewSession = {
  photos?: PhotoRecord[];
  photoCount?: number;
  frame?: string;
  frameName?: string;
  frameImage?: string | null;
  frameBackground?: string;
  frameAccent?: string;
  frameTextColor?: string;
  photoSlots?: PhotoSlot[] | null;
  selectedIndex?: number;
  activeTab?: GalleryTab;
  showOriginalFrame?: boolean;
  photoDate?: string;
};
type GalleryTab = "individual" | "framed";
type EditTab = "filters" | "effects";
const EMPTY_SESSION: PreviewSession = {};
const MAX_FRAME_CANVAS_EDGE = 4096;
const MAX_FRAME_CANVAS_PIXELS = 8_000_000;
const effectIcons: Record<PhotoEffectId, ElementType> = {
  none: Circle,
  "fisheye-lens": Eye,
  fisheye: Scan,
  bulge: CircleDot,
  twist: RefreshCw,
  mirror: FlipHorizontal,
  "quad-mirror": Grid2X2,
  "pop-booth": PanelsTopLeft,
  kaleidoscope: Aperture,
  thermal: Thermometer,
  xray: ScanLine,
  "night-vision": Moon,
  glitch: AudioWaveform,
  cartoon: Palette,
  sketch: Pencil,
  vhs: Video,
};
function ClassicColorPicker({
  selectedBackground,
  onSelect,
}: {
  selectedBackground?: string;
  onSelect: (preset: ClassicColorPreset) => void;
}) {
  return (
    <aside className="border-t border-[#B69B83]/30 pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B69B83]">
        Warna bingkai Klasik
      </p>
      <p className="mt-1 text-sm text-[#242424]/55">
        Pilih warna, hasilnya langsung terlihat.
      </p>
      <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-5">
        {classicColorPresets.map((preset) => {
          const isActive = selectedBackground === preset.background;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect(preset)}
              aria-pressed={isActive}
              title={preset.name}
              aria-label={`Pilih warna ${preset.name} untuk bingkai Klasik`}
              className={`
                relative flex aspect-square items-center justify-center
                rounded-full border-2 p-1 transition-colors
                ${
                  isActive
                    ? "border-[#242424] bg-white"
                    : "border-transparent hover:border-[#B69B83]"
                }
              `}
            >
              <span
                className="relative h-full w-full rounded-full border border-black/10"
                style={{ backgroundColor: preset.background }}
              >
                <span
                  className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white"
                  style={{ backgroundColor: preset.accent }}
                />
              </span>
              {isActive && (
                <span className="absolute inset-0 flex items-center justify-center text-[#242424]">
                  <Check size={14} />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-[#242424]/55">
        Warna terpilih:{" "}
        <span className="font-semibold text-[#242424]">
          {classicColorPresets.find(
            (preset) => preset.background === selectedBackground
          )?.name ?? "Pilih warna"}
        </span>
      </p>
    </aside>
  );
}
function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Foto atau bingkainya gagal dimuat."));
    image.src = source;
  });
}
function loadVideo(source: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.addEventListener(
      "loadeddata",
      () => {
        video.play().then(
          () => resolve(video),
          () => reject(new Error("Video yang diunggah nggak bisa diputar."))
        );
      },
      { once: true }
    );
    video.addEventListener(
      "error",
      () => reject(new Error("Video yang diunggah gagal dimuat.")),
      { once: true }
    );
    video.src = source;
    video.load();
  });
}
type PreviewMedia = HTMLImageElement | HTMLVideoElement;
function drawCover(
  context: CanvasRenderingContext2D,
  image: PreviewMedia,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const mediaWidth =
    image instanceof HTMLVideoElement ? image.videoWidth : image.naturalWidth;
  const mediaHeight =
    image instanceof HTMLVideoElement ? image.videoHeight : image.naturalHeight;
  const scale = Math.max(
    width / mediaWidth,
    height / mediaHeight
  );
  const cropWidth = width / scale;
  const cropHeight = height / scale;
  const sourceX = (mediaWidth - cropWidth) / 2;
  const sourceY = (mediaHeight - cropHeight) / 2;
  context.drawImage(
    image,
    sourceX,
    sourceY,
    cropWidth,
    cropHeight,
    x,
    y,
    width,
    height
  );
}
function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Foto gagal disiapkan untuk diunduh."));
    }, "image/png");
  });
}
function encodeGifFrames(
  frames: Uint8ClampedArray[],
  width: number,
  height: number,
  delay: number
): Blob {
  const hasTransparency = frames.some((frame) => {
    for (let index = 3; index < frame.length; index += 4) {
      if (frame[index] < 128) return true;
    }
    return false;
  });
  const sampleSize = frames.reduce((total, frame) => total + frame.length, 0);
  const paletteSamples = new Uint8Array(sampleSize);
  let sampleOffset = 0;
  frames.forEach((frame) => {
    paletteSamples.set(frame, sampleOffset);
    sampleOffset += frame.length;
  });

  const palette = hasTransparency
    ? quantize(paletteSamples, 255, {
      format: "rgba4444",
      oneBitAlpha: true,
    })
    : quantize(paletteSamples, 256);
  const transparentIndex = hasTransparency
    ? palette.findIndex((color) => color[3] === 0)
    : -1;
  if (hasTransparency && transparentIndex < 0) {
    throw new Error("Area transparan pada bingkai gagal diproses.");
  }
  const gif = GIFEncoder();
  frames.forEach((frame, index) => {
    gif.writeFrame(
      applyPalette(frame, palette, hasTransparency ? "rgba4444" : undefined),
      width,
      height,
      {
        ...(index === 0 ? { palette, repeat: 0 } : {}),
        delay,
        ...(hasTransparency
          ? { transparent: true, transparentIndex }
          : {}),
      }
    );
  });
  gif.finish();

  const bytes = gif.bytes();
  const blobBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(blobBuffer).set(bytes);
  return new Blob([blobBuffer], { type: "image/gif" });
}
async function composePreview(
  session: PreviewSession,
  photos: PhotoRecord[],
  useOriginals: boolean,
  photoDate: Date
): Promise<Blob> {
  const images = await Promise.all(
    photos.map((photo) =>
      loadImage(useOriginals ? photo.original : photo.processed)
    )
  );
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Foto dengan bingkainya gagal dibuat.");
  }
  const slots = session.photoSlots ?? [];
  if (session.frameImage && slots.length > 0) {
    const frame = await loadImage(session.frameImage);
    const requestedScale = Math.max(
      2,
      Math.min(4, Math.ceil(1400 / frame.naturalWidth))
    );
    const scale = Math.min(
      requestedScale,
      MAX_FRAME_CANVAS_EDGE / frame.naturalWidth,
      MAX_FRAME_CANVAS_EDGE / frame.naturalHeight,
      Math.sqrt(
        MAX_FRAME_CANVAS_PIXELS /
          (frame.naturalWidth * frame.naturalHeight)
      )
    );
    canvas.width = Math.max(1, Math.floor(frame.naturalWidth * scale));
    canvas.height = Math.max(1, Math.floor(frame.naturalHeight * scale));
    slots.forEach((slot, index) => {
      const x = slot.x * scale;
      const y = slot.y * scale;
      const width = slot.width * scale;
      const height = slot.height * scale;
      const image = images[index];
      if (image) {
        drawCover(context, image, x, y, width, height);
      } else {
        context.fillStyle = session.frameBackground ?? "#E8DFD5";
        context.fillRect(x, y, width, height);
      }
    });
    context.drawImage(frame, 0, 0, canvas.width, canvas.height);
    return canvasToBlob(canvas);
  }
  const width = 1600;
  const padding = 80;
  const gap = 48;
  const headerHeight = 180;
  const footerHeight = 170;
  const columns = images.length <= 3 ? 1 : 2;
  const rows = Math.ceil(images.length / columns);
  const tileWidth =
    (width - padding * 2 - gap * (columns - 1)) / columns;
  const tileHeight = tileWidth * 0.75;
  canvas.width = width;
  canvas.height =
    padding +
    headerHeight +
    rows * tileHeight +
    gap * (rows - 1) +
    footerHeight;
  const background = session.frameBackground ?? "#FFFFFF";
  const accent = session.frameAccent ?? "#D8C8B8";
  const textColor = session.frameTextColor ?? "#242424";
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = accent;
  context.lineWidth = 12;
  context.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
  context.fillStyle = textColor;
  context.textAlign = "center";
  context.font = '600 58px "DM Sans", sans-serif';
  context.fillText(
    session.frameName ?? "Fotoskuy",
    width / 2,
    padding + 50
  );
  const formattedDate = [
    String(photoDate.getDate()).padStart(2, "0"),
    String(photoDate.getMonth() + 1).padStart(2, "0"),
    photoDate.getFullYear(),
  ].join(".");

  context.fillStyle = accent;
  context.font = '500 26px "DM Sans", sans-serif';
  context.fillText(formattedDate, width / 2, padding + 128);
  images.forEach((image, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = padding + column * (tileWidth + gap);
    const y = padding + headerHeight + row * (tileHeight + gap);
    context.fillStyle = accent;
    context.fillRect(x - 8, y - 8, tileWidth + 16, tileHeight + 16);
    drawCover(context, image, x, y, tileWidth, tileHeight);
  });
  context.fillStyle = textColor;
  context.font = '600 34px "DM Sans", sans-serif';
  context.fillText("Fotoskuy", width / 2, canvas.height - 78);
  return canvasToBlob(canvas);
}
async function composeAnimatedPreview(
  session: PreviewSession,
  photos: PhotoRecord[],
  useOriginals: boolean,
  photoDate: Date
): Promise<Blob> {
  const images = await Promise.all(
    photos.map((photo) =>
      photo.motionVideo
        ? loadVideo(photo.motionVideo)
        : loadImage(
          photo.animatedGif ??
          (useOriginals ? photo.original : photo.processed)
        )
    )
  );
  const animationHost = document.createElement("div");
  Object.assign(animationHost.style, {
    position: "fixed",
    left: "0",
    top: "0",
    zIndex: "-1",
    opacity: "0",
    pointerEvents: "none",
  });
  photos.forEach((photo, index) => {
    if ((photo.animatedGif || photo.motionVideo) && images[index]) {
      animationHost.appendChild(images[index]);
    }
  });
  document.body.appendChild(animationHost);

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {
      willReadFrequently: true,
    });
    if (!context) {
      throw new Error("GIF dengan bingkai gagal disiapkan.");
    }

    const slots = session.photoSlots ?? [];
    const frame = session.frameImage
      ? await loadImage(session.frameImage)
      : null;
    const useImageFrame = Boolean(frame && slots.length > 0);
    let scale: number;
    let tileWidth = 0;
    let tileHeight = 0;
    let padding = 0;
    let gap = 0;
    let headerHeight = 0;
    let columns = 0;
    let rows = 0;

    if (useImageFrame && frame) {
      scale = Math.min(
        1,
        480 / frame.naturalWidth,
        720 / frame.naturalHeight
      );
      canvas.width = Math.max(1, Math.round(frame.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(frame.naturalHeight * scale));
    } else {
      const baseWidth = 1600;
      padding = 80;
      gap = 48;
      headerHeight = 180;
      const footerHeight = 170;
      columns = images.length <= 3 ? 1 : 2;
      rows = Math.ceil(images.length / columns);
      tileWidth =
        (baseWidth - padding * 2 - gap * (columns - 1)) / columns;
      tileHeight = tileWidth * 0.75;
      const baseHeight =
        padding +
        headerHeight +
        rows * tileHeight +
        gap * (rows - 1) +
        footerHeight;
      scale = Math.min(1, 480 / baseWidth, 720 / baseHeight);
      canvas.width = Math.max(1, Math.round(baseWidth * scale));
      canvas.height = Math.max(1, Math.round(baseHeight * scale));
    }

    const drawComposition = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (useImageFrame && frame) {
        slots.forEach((slot, index) => {
          const x = slot.x * scale;
          const y = slot.y * scale;
          const width = slot.width * scale;
          const height = slot.height * scale;
          const image = images[index];
          if (image) {
            context.save();
            const photo = photos[index];
            const hasFilter =
              !useOriginals &&
              Boolean(photo?.animatedGif || photo?.motionVideo);
            if (hasFilter && photo) {
              context.filter = getCssFilter(photo.filterId, photo.intensity);
            }
            drawCover(context, image, x, y, width, height);
            context.restore();
            if (hasFilter && photo) {
              applyCanvasFilterFallback(
                context,
                x,
                y,
                width,
                height,
                photo.filterId,
                photo.intensity
              );
            }
          } else {
            context.fillStyle = session.frameBackground ?? "#E8DFD5";
            context.fillRect(x, y, width, height);
          }
        });
        context.drawImage(frame, 0, 0, canvas.width, canvas.height);
        return;
      }

      const background = session.frameBackground ?? "#FFFFFF";
      const accent = session.frameAccent ?? "#D8C8B8";
      const textColor = session.frameTextColor ?? "#242424";
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = accent;
      context.lineWidth = 12 * scale;
      context.strokeRect(
        24 * scale,
        24 * scale,
        canvas.width - 48 * scale,
        canvas.height - 48 * scale
      );
      context.fillStyle = textColor;
      context.textAlign = "center";
      context.font = `600 ${58 * scale}px "DM Sans", sans-serif`;
      context.fillText(
        session.frameName ?? "Fotoskuy",
        canvas.width / 2,
        (padding + 50) * scale
      );
      const formattedDate = [
        String(photoDate.getDate()).padStart(2, "0"),
        String(photoDate.getMonth() + 1).padStart(2, "0"),
        photoDate.getFullYear(),
      ].join(".");
      context.fillStyle = accent;
      context.font = `500 ${26 * scale}px "DM Sans", sans-serif`;
      context.fillText(
        formattedDate,
        canvas.width / 2,
        (padding + 128) * scale
      );
      images.forEach((image, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = (padding + column * (tileWidth + gap)) * scale;
        const y = (padding + headerHeight + row * (tileHeight + gap)) * scale;
        const width = tileWidth * scale;
        const height = tileHeight * scale;
        context.fillStyle = accent;
        context.fillRect(x - 8 * scale, y - 8 * scale, width + 16 * scale, height + 16 * scale);
        context.save();
        const photo = photos[index];
        const hasFilter =
          !useOriginals &&
          Boolean(photo?.animatedGif || photo?.motionVideo);
        if (hasFilter && photo) {
          context.filter = getCssFilter(photo.filterId, photo.intensity);
        }
        drawCover(context, image, x, y, width, height);
        context.restore();
        if (hasFilter && photo) {
          applyCanvasFilterFallback(
            context,
            x,
            y,
            width,
            height,
            photo.filterId,
            photo.intensity
          );
        }
      });
      context.fillStyle = textColor;
      context.font = `600 ${34 * scale}px "DM Sans", sans-serif`;
      context.fillText("Fotoskuy", canvas.width / 2, canvas.height - 78 * scale);
    };

    const frames: Uint8ClampedArray[] = [];
    const frameCount = 20;
    const frameDelay = 100;
    for (let index = 0; index < frameCount; index += 1) {
      if (index > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, frameDelay));
      }
      drawComposition();
      frames.push(
        new Uint8ClampedArray(
          context.getImageData(0, 0, canvas.width, canvas.height).data
        )
      );
    }

    return encodeGifFrames(frames, canvas.width, canvas.height, frameDelay);
  } finally {
    animationHost.remove();
    images.forEach((image) => {
      if (image instanceof HTMLVideoElement) {
        image.pause();
        image.removeAttribute("src");
        image.load();
      }
    });
  }
}
function LiveFramePreview({
  session,
  photos,
  useOriginals,
  photoDate,
}: {
  session: PreviewSession;
  photos: PhotoRecord[];
  useOriginals: boolean;
  photoDate: Date;
}) {
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const [frameSize, setFrameSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  useEffect(() => {
    const updateViewport = () =>
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);
  const slots = session.photoSlots ?? [];
  const useImageFrame = Boolean(session.frameImage && slots.length > 0);
  const width = 1600;
  const padding = 80;
  const gap = 48;
  const headerHeight = 180;
  const footerHeight = 170;
  const columns = photos.length <= 3 ? 1 : 2;
  const rows = Math.ceil(photos.length / columns);
  const tileWidth =
    (width - padding * 2 - gap * (columns - 1)) / columns;
  const tileHeight = tileWidth * 0.75;
  const height =
    padding +
    headerHeight +
    rows * tileHeight +
    gap * (rows - 1) +
    footerHeight;
  const previewWidth = useImageFrame
    ? frameSize?.width ?? 480
    : width;
  const previewHeight = useImageFrame
    ? frameSize?.height ?? 720
    : height;
  const previewScale = Math.min(
    1,
    560 / previewWidth,
    Math.max(1, viewport.width - 48) / previewWidth,
    (viewport.height * 0.7) / previewHeight
  );
  const renderedWidth = previewWidth * previewScale;
  const renderedHeight = previewHeight * previewScale;
  const formattedDate = [
    String(photoDate.getDate()).padStart(2, "0"),
    String(photoDate.getMonth() + 1).padStart(2, "0"),
    photoDate.getFullYear(),
  ].join(".");
  const renderPhoto = (photo: PhotoRecord, index: number) => {
    const filter =
      !useOriginals && (photo.animatedGif || photo.motionVideo)
        ? getCssFilter(photo.filterId, photo.intensity)
        : "none";
    return photo.motionVideo ? (
      <video
        key={index}
        src={photo.motionVideo}
        autoPlay
        loop
        muted
        playsInline
        style={{ filter }}
        className="h-full w-full object-cover"
      />
    ) : (
      <img
        key={index}
        src={
          photo.animatedGif ??
          (useOriginals ? photo.original : photo.processed)
        }
        alt={`Foto ${index + 1}`}
        style={{ filter }}
        className="h-full w-full object-cover"
      />
    );
  };

  return (
    <div
      className="relative max-w-full overflow-hidden"
      style={{
        width: `${renderedWidth}px`,
        height: `${renderedHeight}px`,
        aspectRatio: `${previewWidth} / ${previewHeight}`,
        backgroundColor: useImageFrame
          ? "transparent"
          : session.frameBackground ?? "#FFFFFF",
        color: session.frameTextColor ?? "#242424",
      }}
    >
      {useImageFrame
        ? slots.map((slot, index) => {
          const photo = photos[index];
          if (!photo || !frameSize) return null;
          return (
            <div
              key={index}
              className="absolute overflow-hidden"
              style={{
                left: `${(slot.x / frameSize.width) * 100}%`,
                top: `${(slot.y / frameSize.height) * 100}%`,
                width: `${(slot.width / frameSize.width) * 100}%`,
                height: `${(slot.height / frameSize.height) * 100}%`,
              }}
            >
              {renderPhoto(photo, index)}
            </div>
          );
        })
        : photos.map((photo, index) => {
          const column = index % columns;
          const row = Math.floor(index / columns);
          const x = padding + column * (tileWidth + gap);
          const y = padding + headerHeight + row * (tileHeight + gap);
          return (
            <div
              key={index}
              className="absolute overflow-hidden"
              style={{
                left: `${((x - 8) / width) * 100}%`,
                top: `${((y - 8) / height) * 100}%`,
                width: `${((tileWidth + 16) / width) * 100}%`,
                height: `${((tileHeight + 16) / height) * 100}%`,
                padding: `${(8 / width) * 100}%`,
                backgroundColor: session.frameAccent ?? "#D8C8B8",
              }}
            >
              {renderPhoto(photo, index)}
            </div>
          );
        })}
      {!useImageFrame && (
        <>
          <div
            className="pointer-events-none absolute"
            style={{
              inset: "1.5%",
              border: `2px solid ${session.frameAccent ?? "#D8C8B8"}`,
            }}
          />
          <div
            className="absolute inset-x-0 text-center font-semibold"
            style={{
              top: `${((padding + 30) / height) * 100}%`,
              fontSize: `${Math.max(9, 58 * previewScale)}px`,
              lineHeight: 1.1,
            }}
          >
            {session.frameName ?? "Fotoskuy"}
          </div>
          <div
            className="absolute inset-x-0 text-center"
            style={{
              top: `${((padding + 120) / height) * 100}%`,
              color: session.frameAccent ?? "#D8C8B8",
              fontSize: `${Math.max(7, 26 * previewScale)}px`,
              lineHeight: 1.1,
            }}
          >
            {formattedDate}
          </div>
          <div
            className="absolute inset-x-0 text-center font-semibold"
            style={{
              bottom: `${(78 / height) * 100}%`,
              fontSize: `${Math.max(8, 34 * previewScale)}px`,
              lineHeight: 1.1,
            }}
          >
            Fotoskuy
          </div>
        </>
      )}
      {useImageFrame && session.frameImage && (
        <img
          src={session.frameImage}
          alt=""
          onLoad={(event) =>
            setFrameSize({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
          className="absolute inset-0 z-10 h-full w-full object-fill"
        />
      )}
    </div>
  );
}
function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  if (!response.ok) {
    throw new Error("Foto gagal disiapkan untuk diunduh.");
  }
  return response.blob();
}
type DownloadEntry = {
  name: string;
  data: Blob;
};
function getImageExtension(blob: Blob): string {
  switch (blob.type) {
    case "image/gif":
      return "gif";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
    default:
      return "png";
  }
}
async function buildDownloadEntries(
  photos: PhotoRecord[],
  frameBlob: Blob | null
): Promise<DownloadEntry[]> {
  const entries: DownloadEntry[] = [];
  for (let index = 0; index < photos.length; index += 1) {
    const number = String(index + 1).padStart(2, "0");
    const photo = photos[index];
    if (!photo) continue;

    const processed = await dataUrlToBlob(photo.processed);
    entries.push({
      name: `foto/editan-foto-${number}.${getImageExtension(processed)}`,
      data: processed,
    });
    const original = await dataUrlToBlob(photo.original);
    entries.push({
      name: `asli/foto-${number}-asli.${getImageExtension(original)}`,
      data: original,
    });

    if (photo.animatedGif) {
      entries.push({
        name: `gif/foto-${number}.gif`,
        data: await dataUrlToBlob(photo.animatedGif),
      });
    }
    if (photo.motionVideo) {
      entries.push({
        name: `video/foto-${number}.${getVideoExtensionFromSource(photo.motionVideo, photo.motionVideoName)}`,
        data: await dataUrlToBlob(photo.motionVideo),
      });
    }
    if (photo.liveClip) {
      entries.push({
        name: `live-photo/foto-${number}.${getVideoExtensionFromSource(photo.liveClip)}`,
        data: await dataUrlToBlob(photo.liveClip),
      });
    }
  }

  entries.push({
    name: "gif/slideshow-foto.gif",
    data: await createSlideshowGif(photos),
  });
  if (frameBlob) {
    entries.push({
      name: `bingkai/hasil-berbingkai.${getImageExtension(frameBlob)}`,
      data: frameBlob,
    });
  }
  return entries;
}
function getVideoExtension(fileName: string | null | undefined): string {
  const extension =
    fileName && fileName.includes(".")
      ? fileName.slice(fileName.lastIndexOf(".") + 1).toLowerCase()
      : null;
  return extension && /^[a-z0-9]{1,8}$/.test(extension) ? extension : "mp4";
}
function getVideoExtensionFromSource(
  source: string,
  fileName?: string | null
): string {
  const mimeType = source.match(/^data:(video\/[^;,]+)/i)?.[1];
  if (mimeType === "video/webm") return "webm";
  if (mimeType === "video/quicktime") return "mov";
  return getVideoExtension(fileName);
}
async function createSlideshowGif(photos: PhotoRecord[]): Promise<Blob> {
  if (!photos.length) {
    throw new Error("GIF slideshow perlu minimal satu foto.");
  }

  const images = await Promise.all(
    photos.map((photo) => loadImage(photo.processed))
  );
  const firstImage = images[0];
  if (!firstImage) {
    throw new Error("Foto untuk GIF slideshow tidak ditemukan.");
  }

  const scale = Math.min(
    1,
    480 / Math.max(firstImage.naturalWidth, firstImage.naturalHeight)
  );
  const width = Math.max(1, Math.round(firstImage.naturalWidth * scale));
  const height = Math.max(1, Math.round(firstImage.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });
  if (!context) {
    throw new Error("GIF slideshow gagal disiapkan.");
  }

  const frames = images.map((image) => {
    context.clearRect(0, 0, width, height);
    drawCover(context, image, 0, 0, width, height);
    return new Uint8ClampedArray(
      context.getImageData(0, 0, width, height).data
    );
  });
  return encodeGifFrames(frames, width, height, 1000);
}
function Preview() {
  const location = useLocation();
  const navigate = useNavigate();
  const session =
    (location.state as PreviewSession | null) ?? EMPTY_SESSION;

  // Tanggal dibuat sekali saat halaman preview dibuka agar tidak berubah saat edit.
  const [photoDate] = useState(() => {
    const restoredDate = session.photoDate
      ? new Date(session.photoDate)
      : null;
    return restoredDate && !Number.isNaN(restoredDate.getTime())
      ? restoredDate
      : new Date();
  });
  const [photos, setPhotos] = useState<PhotoRecord[]>(
    () => session.photos ?? []
  );
  const [previewFrame, setPreviewFrame] = useState<PreviewSession>(
    () => session
  );
  const [selectedIndex, setSelectedIndex] = useState(
    () => session.selectedIndex ?? 0
  );
  const [activeTab, setActiveTab] = useState<GalleryTab>(
    () => session.activeTab ?? "individual"
  );
  const [editTab, setEditTab] = useState<EditTab>("filters");
  const [showOriginalFrame, setShowOriginalFrame] = useState(
    () => session.showOriginalFrame ?? false
  );
  const [framePreviewUrl, setFramePreviewUrl] = useState("");
  const [frameBlob, setFrameBlob] = useState<Blob | null>(null);
  const [isFrameLoading, setIsFrameLoading] = useState(
    () => Boolean(session.photos?.length)
  );
  const [processingIndex, setProcessingIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [livePlaying, setLivePlaying] = useState(false);
  const [gifPreviewUrl, setGifPreviewUrl] = useState("");
  const [gifPreviewBlob, setGifPreviewBlob] = useState<Blob | null>(null);
  const [isGifPreviewLoading, setIsGifPreviewLoading] = useState(false);
  const filterRequestRef = useRef(0);
  const filterTimerRef = useRef<number | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const frameCompositionRef = useRef<Promise<Blob> | null>(null);
  const persistenceDisabledRef = useRef(false);
  const selectedPhoto = photos[selectedIndex] ?? null;
  const showClassicColorPicker =
    (previewFrame.frame ?? "classic") === "classic";
  const frameAccent = previewFrame.frameAccent ?? "#e53946";
  const frameAccentSurface = `color-mix(in srgb, ${frameAccent} 16%, white)`;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (persistenceDisabledRef.current) return;
      const state: PersistedSessionState = {
        ...previewFrame,
        photos,
        selectedIndex,
        activeTab,
        showOriginalFrame,
        photoDate: photoDate.toISOString(),
      };
      void saveActiveSession("/preview", state).catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : "Sesi gagal disimpan di perangkat."
        );
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    activeTab,
    photoDate,
    photos,
    previewFrame,
    selectedIndex,
    showOriginalFrame,
  ]);
  const downloadName = (previewFrame.frameName ?? "fotoskuy")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const selectedFilter =
    photoFilters.find(
      (filter) => filter.id === selectedPhoto?.filterId
    ) ?? photoFilters[0];
  const selectedEffect =
    photoEffects.find(
      (effect) => effect.id === (selectedPhoto?.effectId ?? "none")
    ) ?? photoEffects[0];
  // Membuat preview bingkai secara asynchronous.
  useEffect(() => {
    if (!photos.length) return;
    let cancelled = false;
    let objectUrl = "";
    const composition = photos.some(
      (photo) => photo.animatedGif || photo.motionVideo
    )
      ? composeAnimatedPreview(
        previewFrame,
        photos,
        showOriginalFrame,
        photoDate
      )
      : composePreview(previewFrame, photos, showOriginalFrame, photoDate);
    frameCompositionRef.current = composition;
    composition
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setFrameBlob(blob);
        setFramePreviewUrl(objectUrl);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setFrameBlob(null);
          setError(
            cause instanceof Error
              ? cause.message
              : "Foto dengan bingkainya gagal dibuat."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsFrameLoading(false);
          if (frameCompositionRef.current === composition) {
            frameCompositionRef.current = null;
          }
        }
      });
    return () => {
      cancelled = true;
      if (frameCompositionRef.current === composition) {
        frameCompositionRef.current = null;
      }
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [previewFrame, photos, showOriginalFrame, photoDate]);
  useEffect(() => {
    return () => {
      filterRequestRef.current += 1;
      if (filterTimerRef.current !== null) {
        window.clearTimeout(filterTimerRef.current);
      }
    };
  }, []);
  useEffect(() => {
    if (!gifPreviewUrl) return;
    return () => URL.revokeObjectURL(gifPreviewUrl);
  }, [gifPreviewUrl]);
  const clearGifPreview = () => {
    setGifPreviewUrl("");
    setGifPreviewBlob(null);
  };
  const updateSelectedEdits = (
    filterId: PhotoFilterId,
    intensity: number,
    effectId: PhotoEffectId
  ) => {
    if (!selectedPhoto) return;
    const requestId = ++filterRequestRef.current;
    const photoIndex = selectedIndex;
    const original = selectedPhoto.original;
    const previousFilterId = selectedPhoto.filterId;
    const previousIntensity = selectedPhoto.intensity;
    const previousEffectId = selectedPhoto.effectId ?? "none";
    clearGifPreview();
    if (selectedPhoto.animatedGif || selectedPhoto.motionVideo) {
      setPhotos((current) =>
        current.map((photo, index) =>
          index === photoIndex
            ? {
              ...photo,
              processed: photo.animatedGif ?? photo.processed,
              filterId,
              intensity,
              effectId: "none",
            }
            : photo
        )
      );
      setError("");
      return;
    }

    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
    }
    setProcessingIndex(photoIndex);
    setIsFrameLoading(true);
    setError("");
    setPhotos((current) =>
      current.map((photo, index) =>
        index === photoIndex
          ? { ...photo, filterId, intensity, effectId }
          : photo
      )
    );
    filterTimerRef.current = window.setTimeout(async () => {
      try {
        const filtered = await applyPhotoFilter(
          original,
          filterId,
          intensity
        );
        const processed = await applyPhotoEffect(filtered, effectId);
        if (filterRequestRef.current !== requestId) return;
        setPhotos((current) =>
          current.map((photo, index) =>
            index === photoIndex
              ? {
                ...photo,
                processed,
                filterId,
                intensity,
                effectId,
              }
              : photo
          )
        );
      } catch (cause) {
        if (filterRequestRef.current !== requestId) return;
        setPhotos((current) =>
          current.map((photo, index) =>
            index === photoIndex
              ? {
                ...photo,
                filterId: previousFilterId,
                intensity: previousIntensity,
                effectId: previousEffectId,
              }
              : photo
          )
        );
        setError(
          cause instanceof Error
            ? cause.message
            : "Edit foto gagal diterapkan. Foto asli tetap aman."
        );
      } finally {
        if (filterRequestRef.current === requestId) {
          setProcessingIndex(null);
        }
      }
    }, 120);
  };
  const changeFilter = (filterId: PhotoFilterId) => {
    if (!selectedPhoto) return;
    updateSelectedEdits(
      filterId,
      selectedPhoto.intensity,
      selectedPhoto.effectId ?? "none"
    );
  };
  const changeIntensity = (intensity: number) => {
    if (!selectedPhoto) return;
    updateSelectedEdits(
      selectedPhoto.filterId,
      intensity,
      selectedPhoto.effectId ?? "none"
    );
  };
  const changeEffect = (effectId: PhotoEffectId) => {
    if (!selectedPhoto) return;
    if (
      (selectedPhoto.animatedGif || selectedPhoto.motionVideo) &&
      effectId !== "none"
    ) {
      return;
    }
    updateSelectedEdits(
      selectedPhoto.filterId,
      selectedPhoto.intensity,
      effectId
    );
  };
  const resetEdits = () => {
    updateSelectedEdits("original", 100, "none");
  };
  const selectClassicColor = (preset: ClassicColorPreset) => {
    setPreviewFrame((current) => ({
      ...current,
      frame: "classic",
      frameName: "Klasik",
      frameImage: null,
      frameBackground: preset.background,
      frameAccent: preset.accent,
      frameTextColor: preset.textColor,
      photoSlots: null,
    }));
    setFrameBlob(null);
    setIsFrameLoading(true);
    setError("");
  };
  const selectPhoto = (index: number) => {
    if (!photos.length) return;
    filterRequestRef.current += 1;
    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
      filterTimerRef.current = null;
    }
    setLivePlaying(false);
    liveVideoRef.current?.pause();
    clearGifPreview();
    setProcessingIndex(null);
    setSelectedIndex((index + photos.length) % photos.length);
  };
  const deleteSelectedPhoto = () => {
    if (!selectedPhoto) return;
    if (selectedPhoto.motionVideo) {
      URL.revokeObjectURL(selectedPhoto.motionVideo);
    }
    filterRequestRef.current += 1;
    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
      filterTimerRef.current = null;
    }
    setProcessingIndex(null);
    setIsFrameLoading(true);
    setFrameBlob(null);
    setPhotos((current) =>
      current.filter((_, index) => index !== selectedIndex)
    );
    setSelectedIndex((current) =>
      Math.max(0, Math.min(current, photos.length - 2))
    );
    setLivePlaying(false);
    liveVideoRef.current?.pause();
    setError("");
  };
  const retakeSelectedPhoto = async () => {
    if (!selectedPhoto) return;
    persistenceDisabledRef.current = true;
    const state: PersistedSessionState = {
      ...previewFrame,
      photos,
      retakeIndex: selectedIndex,
      activeFilterId: selectedPhoto.filterId,
      activeEffectId: selectedPhoto.effectId ?? "none",
      filterIntensity: selectedPhoto.intensity,
    };
    try {
      await saveActiveSession("/camera", state);
      navigate("/camera", { state });
    } catch (cause) {
      persistenceDisabledRef.current = false;
      setError(
        cause instanceof Error
          ? cause.message
          : "Sesi gagal disimpan sebelum foto diulang."
      );
    }
  };
  const startNewSession = async () => {
    persistenceDisabledRef.current = true;
    try {
      await clearActiveSession();
      navigate("/booth");
    } catch (cause) {
      persistenceDisabledRef.current = false;
      setError(
        cause instanceof Error
          ? cause.message
          : "Sesi lama gagal dihapus."
      );
    }
  };
  const downloadIndividual = async () => {
    if (!selectedPhoto || processingIndex === selectedIndex) return;
    try {
      downloadBlob(
        await dataUrlToBlob(
          selectedPhoto.motionVideo ??
          selectedPhoto.animatedGif ??
          selectedPhoto.processed
        ),
        `${downloadName || "fotoskuy"}-foto-${String(
          selectedIndex + 1
        ).padStart(2, "0")}.${selectedPhoto.motionVideo
          ? getVideoExtension(selectedPhoto.motionVideoName)
          : selectedPhoto.animatedGif
            ? "gif"
            : "png"
        }`
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Foto gagal diunduh."
      );
    }
  };
  const createGifPreview = async () => {
    if (photos.length < 2 || isGifPreviewLoading) return;
    setIsGifPreviewLoading(true);
    setError("");

    try {
      const gif = await createSlideshowGif(photos);
      setGifPreviewBlob(gif);
      setGifPreviewUrl(URL.createObjectURL(gif));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "GIF slideshow gagal dibuat."
      );
    } finally {
      setIsGifPreviewLoading(false);
    }
  };
  const downloadGifPreview = () => {
    if (!gifPreviewBlob) return;
    downloadBlob(gifPreviewBlob, `${downloadName || "fotoskuy"}-slideshow.gif`);
  };
  const downloadFramed = async () => {
    if (!frameBlob || isFrameLoading) return;
    const filename =
      `${downloadName || "fotoskuy"}-foto-berbingkai.` +
      (frameBlob.type === "image/gif" ? "gif" : "png");
    const file = new File([frameBlob], filename, { type: frameBlob.type });
    if (
      typeof navigator.share === "function" &&
      navigator.canShare?.({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: previewFrame.frameName ?? "Foto berbingkai",
        });
        setError("");
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") {
          return;
        }
        setError(
          cause instanceof Error
            ? cause.message
            : "Foto berbingkai gagal dibagikan."
        );
      }
      return;
    }

    downloadBlob(frameBlob, filename);
  };
  const downloadAll = async () => {
    if (!photos.length || processingIndex !== null || isFrameLoading) return;
    try {
      if (!frameBlob) {
        throw new Error("Foto berbingkai belum siap untuk disimpan.");
      }
      const entries = await buildDownloadEntries(photos, frameBlob);
      downloadBlob(
        await createZip(entries),
        `${downloadName || "fotoskuy"}-foto-foto.zip`
      );
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Arsip foto gagal dibuat."
      );
    }
  };
  const toggleLivePlayback = async () => {
    const video = liveVideoRef.current;
    if (!video) {
      setLivePlaying(true);
      return;
    }
    if (video.paused) {
      try {
        await video.play();
        setLivePlaying(true);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Pemutaran Foto Bergerak gagal dimulai."
        );
      }
    } else {
      video.pause();
      setLivePlaying(false);
    }
  };
  const startLivePreview = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      !selectedPhoto?.liveClip ||
      (event.target instanceof HTMLElement && event.target.closest("button"))
    ) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    setLivePlaying(true);
  };
  const stopLivePreview = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    liveVideoRef.current?.pause();
    setLivePlaying(false);
  };
  return (
    <LocalizedContent>
    <main className="min-h-screen px-5 pb-20 pt-32 text-[#242424]">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 text-center">
          <p className="mb-3 text-[10px] font-bold tracking-[0.25em] text-[#B69B83]">
            FOTOSKUY WEB PHOTOBOOTH
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Kenangan Fotomu
          </h1>
          <p className="mt-3 text-sm text-[#242424]/55">
            {previewFrame.frameName ?? "Sesi foto"} · {photos.length} foto
          </p>
        </header>
        <nav
          className="mb-8 flex justify-center border-b border-[#B69B83]/25"
          aria-label="Bagian pratinjau"
        >
          {(
            [
              ["individual", "FOTO SATUAN"],
              ["framed", "LIHAT DENGAN BINGKAI"],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              aria-pressed={activeTab === tab}
              className={`border-b-2 px-5 py-4 text-[10px] font-bold tracking-[0.16em] transition-colors sm:px-8 ${activeTab === tab
                  ? "border-[#242424] text-[#242424]"
                  : "border-transparent text-[#242424]/45 hover:text-[#242424]"
                }`}
            >
              {label}
            </button>
          ))}
        </nav>
        {error && (
          <p role="alert" className="mb-5 text-center text-sm text-red-600">
            {error}
          </p>
        )}
        {!photos.length ? (
          <section className="mx-auto max-w-xl py-20 text-center">
            <p className="text-sm text-[#242424]/55">
              Belum ada foto di sesi ini.
            </p>
            <button
              type="button"
              onClick={() => {
                persistenceDisabledRef.current = true;
                navigate("/camera", { state: { ...session, photos } });
              }}
              className="mt-5 rounded-full bg-[#242424] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B69B83]"
            >
              Balik ke Kamera
            </button>
          </section>
        ) : activeTab === "individual" ? (
          <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0">
              <div
                onPointerDown={startLivePreview}
                onPointerUp={stopLivePreview}
                onPointerCancel={stopLivePreview}
                className={`relative flex min-h-[360px] items-center justify-center overflow-hidden bg-[#242424] p-5 sm:min-h-[540px] sm:p-10 ${selectedPhoto?.liveClip ? "cursor-pointer" : ""
                  }`}
              >
                {selectedPhoto && (
                  <>
                    {selectedPhoto.liveClip && livePlaying ? (
                      <video
                        ref={liveVideoRef}
                        key={selectedPhoto.liveClip}
                        src={selectedPhoto.liveClip}
                        autoPlay
                        playsInline
                        preload="metadata"
                        onEnded={() => setLivePlaying(false)}
                        onPause={() => setLivePlaying(false)}
                        style={{
                          filter: getCssFilter(
                            selectedPhoto.filterId,
                            selectedPhoto.intensity
                          ),
                        }}
                        className="max-h-[70vh] max-w-full object-contain"
                      />
                    ) : selectedPhoto.motionVideo ? (
                      <video
                        key={selectedPhoto.motionVideo}
                        src={selectedPhoto.motionVideo}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        style={{
                          filter:
                            processingIndex === selectedIndex ||
                              selectedPhoto.motionVideo
                              ? getCssFilter(
                                selectedPhoto.filterId,
                                selectedPhoto.intensity
                              )
                              : "none",
                        }}
                        className="max-h-[70vh] max-w-full object-contain"
                      />
                    ) : (
                      <img
                        src={
                          processingIndex === selectedIndex
                            ? selectedPhoto.original
                            : selectedPhoto.animatedGif ??
                            selectedPhoto.processed
                        }
                        alt={`Foto ${String(selectedIndex + 1).padStart(
                          2,
                          "0"
                        )}`}
                        style={{
                          filter:
                            processingIndex === selectedIndex ||
                              selectedPhoto.animatedGif
                              ? getCssFilter(
                                selectedPhoto.filterId,
                                selectedPhoto.intensity
                              )
                              : "none",
                        }}
                        className="max-h-[70vh] max-w-full object-contain"
                      />
                    )}
                  </>
                )}
                <span className="absolute left-5 top-5 bg-[#F5F0E8] px-3 py-2 text-[10px] font-bold tracking-wider">
                  FOTO {String(selectedIndex + 1).padStart(2, "0")}
                </span>
                {selectedPhoto?.liveClip && (
                  <span className="absolute right-5 top-5 flex items-center gap-2 bg-[#242424] px-3 py-2 text-[10px] font-bold tracking-wider text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                    LIVE
                  </span>
                )}
                {selectedPhoto?.animatedGif && (
                  <span className="absolute right-5 top-5 bg-[#242424] px-3 py-2 text-[10px] font-bold tracking-wider text-white">
                    GIF
                  </span>
                )}
                {selectedPhoto?.motionVideo && (
                  <span className="absolute right-5 top-5 bg-[#242424] px-3 py-2 text-[10px] font-bold tracking-wider text-white">
                    VIDEO
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => selectPhoto(selectedIndex - 1)}
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#F5F0E8]/90 transition-transform hover:scale-105 hover:bg-white"
                >
                  <ArrowLeft size={18} strokeWidth={1.7} />
                </button>
                <button
                  type="button"
                  onClick={() => selectPhoto(selectedIndex + 1)}
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#F5F0E8]/90 transition-transform hover:scale-105 hover:bg-white"
                >
                  <ArrowRight size={18} strokeWidth={1.7} />
                </button>
                {processingIndex === selectedIndex && (
                  <span className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#F5F0E8] px-4 py-2 text-[10px] font-bold tracking-wider">
                    MEMPROSES FOTO...
                  </span>
                )}
              </div>
              {selectedPhoto?.liveClip && (
                <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-[#B69B83]/25 pb-4">
                  <button
                    type="button"
                    onClick={toggleLivePlayback}
                    className="inline-flex items-center gap-2 rounded-full border border-[#B69B83]/50 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white"
                  >
                    {livePlaying ? (
                      <Pause size={16} strokeWidth={1.7} />
                    ) : (
                      <Play size={16} strokeWidth={1.7} />
                    )}
                    {livePlaying
                      ? "Jeda Live Photo"
                      : "Putar Live Photo"}
                  </button>
                  <span className="text-xs text-[#242424]/50">
                    Tekan dan tahan fotonya seperti di iPhone untuk melihat gerakannya.
                  </span>
                </div>
              )}
              <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
                {photos.map((photo, index) => (
                  <button
                    key={`${index}-${photo.original.slice(-16)}`}
                    type="button"
                    onClick={() => selectPhoto(index)}
                    aria-label={`Pilih foto ${index + 1}`}
                    aria-pressed={selectedIndex === index}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden border-2 transition-all sm:h-24 sm:w-24 ${selectedIndex === index
                        ? "border-[#242424]"
                        : "border-transparent opacity-65 hover:opacity-100"
                      }`}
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
                        alt=""
                        style={{
                          filter: photo.animatedGif
                            ? getCssFilter(photo.filterId, photo.intensity)
                            : "none",
                        }}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-1 left-1 bg-[#242424]/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {photo.liveClip && (
                      <span className="absolute right-1 top-1 bg-[#242424]/80 p-1 text-white">
                        <Video size={11} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <aside className="border-t border-[#B69B83]/30 pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B69B83]">
                    Edit Foto
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {selectedFilter.name} · {selectedEffect.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetEdits}
                  disabled={processingIndex === selectedIndex}
                  aria-label="Atur ulang filter dan efek"
                  className="flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold text-[#242424] transition-colors hover:-translate-y-0.5 disabled:opacity-40"
                  style={{
                    borderColor: frameAccent,
                    backgroundColor: frameAccentSurface,
                  }}
                >
                  <RotateCcw size={13} strokeWidth={1.7} />
                  Reset
                </button>
              </div>
              <div className="mb-5 grid grid-cols-2 border-b border-[#B69B83]/25">
                <button
                  type="button"
                  onClick={() => setEditTab("filters")}
                  aria-pressed={editTab === "filters"}
                  className={`flex items-center justify-center gap-2 border-b-2 py-3 text-xs font-semibold transition-colors ${editTab === "filters"
                      ? "border-[#242424] text-[#242424]"
                      : "border-transparent text-[#242424]/45 hover:text-[#242424]"
                    }`}
                >
                  <SlidersHorizontal size={15} strokeWidth={1.7} />
                  Filter
                </button>
                <button
                  type="button"
                  onClick={() => setEditTab("effects")}
                  aria-pressed={editTab === "effects"}
                  className={`flex items-center justify-center gap-2 border-b-2 py-3 text-xs font-semibold transition-colors ${editTab === "effects"
                      ? "border-[#242424] text-[#242424]"
                      : "border-transparent text-[#242424]/45 hover:text-[#242424]"
                    }`}
                >
                  <WandSparkles size={15} strokeWidth={1.7} />
                  Efek
                </button>
              </div>
              {editTab === "filters" ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    {photoFilters.map((filter) => {
                      const isActive =
                        selectedPhoto?.filterId === filter.id;
                      return (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() => changeFilter(filter.id)}
                          aria-pressed={isActive}
                          className={`group relative h-16 touch-manipulation overflow-hidden border text-left transition-all ${isActive
                              ? "border-[#242424] ring-1 ring-[#242424]"
                              : "border-[#B69B83]/20 hover:border-[#B69B83]"
                            }`}
                        >
                          <img
                            src={selectedPhoto?.original}
                            alt=""
                            style={{
                              filter: getCssFilter(filter.id, 100),
                            }}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute inset-0 bg-black/30" />
                          <span className="absolute bottom-2 left-2 text-[10px] font-semibold text-white">
                            {filter.name}
                          </span>
                          {isActive && (
                            <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center bg-white text-[#242424]">
                              <Check size={12} strokeWidth={2} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <label className="mt-5 flex items-center gap-3 text-xs text-[#242424]/65">
                    <SlidersHorizontal size={15} strokeWidth={1.7} />
                    <span className="shrink-0">Intensitas</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={selectedPhoto?.intensity ?? 100}
                      onChange={(event) =>
                        changeIntensity(Number(event.target.value))
                      }
                      className="w-full accent-[#B69B83]"
                    />
                    <span className="w-9 text-right tabular-nums">
                      {selectedPhoto?.intensity ?? 100}%
                    </span>
                  </label>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {photoEffects.map((effect) => {
                    const Icon = effectIcons[effect.id];
                    const isActive =
                      (selectedPhoto?.effectId ?? "none") === effect.id;
                    return (
                      <button
                        key={effect.id}
                        type="button"
                        onClick={() => changeEffect(effect.id)}
                        disabled={
                          Boolean(
                            selectedPhoto?.animatedGif ||
                            selectedPhoto?.motionVideo
                          ) &&
                          effect.id !== "none"
                        }
                        aria-pressed={isActive}
                        className={`group flex min-h-[78px] items-center gap-3 border p-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${isActive
                            ? "border-[#242424] bg-white"
                            : "border-[#B69B83]/20 bg-transparent hover:border-[#B69B83]/60 hover:bg-white/60"
                          }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center transition-colors ${isActive
                              ? "bg-[#242424] text-white"
                              : "bg-[#EAE2D8] text-[#8A6A4D] group-hover:bg-[#DDD0C1]"
                            }`}
                        >
                          <Icon size={17} strokeWidth={1.6} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold">
                            {effect.name}
                          </span>
                          <span className="mt-1 block text-[10px] leading-relaxed text-[#242424]/45">
                            {effect.description}
                          </span>
                        </span>
                        {isActive && (
                          <Check
                            size={13}
                            strokeWidth={2}
                            className="shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                  {(selectedPhoto?.animatedGif ||
                    selectedPhoto?.motionVideo) && (
                      <p className="col-span-2 text-xs leading-relaxed text-[#242424]/55">
                        GIF dan video tetap bergerak. Filter warna bisa dipakai,
                        tapi efek khusus hanya tersedia untuk foto diam.
                      </p>
                    )}
                </div>
              )}
              <div className="mt-7 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={downloadIndividual}
                  disabled={processingIndex === selectedIndex}
                  className="col-span-2 flex items-center justify-center gap-2 bg-[#242424] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B69B83] disabled:opacity-40"
                >
                  <Download size={16} strokeWidth={1.7} />
                  {selectedPhoto?.motionVideo
                    ? "Unduh Video Asli"
                    : selectedPhoto?.animatedGif
                      ? "Unduh GIF Asli"
                      : "Unduh Foto Ini"}
                </button>
                {photos.length > 1 && (
                  <button
                    type="button"
                    onClick={createGifPreview}
                    disabled={isGifPreviewLoading}
                    className="col-span-2 flex items-center justify-center gap-2 border border-[#B69B83]/50 px-4 py-3 text-sm font-semibold transition-colors hover:bg-white disabled:opacity-40"
                  >
                    <Play size={16} strokeWidth={1.7} />
                    {isGifPreviewLoading
                      ? "Menyiapkan pratinjau GIF..."
                      : "Pratinjau GIF Slideshow"}
                  </button>
                )}
                {gifPreviewUrl && gifPreviewBlob && (
                  <div className="col-span-2 border border-[#B69B83]/25 bg-white/70 p-3">
                    <p className="mb-2 text-xs font-semibold">
                      Animasi GIF
                    </p>
                    <img
                      src={gifPreviewUrl}
                      alt="Pratinjau GIF slideshow fotomu"
                      className="mx-auto max-h-56 w-full bg-[#242424] object-contain"
                    />
                    <button
                      type="button"
                      onClick={downloadGifPreview}
                      className="mt-3 flex w-full items-center justify-center gap-2 bg-[#242424] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B69B83]"
                    >
                      <Download size={16} strokeWidth={1.7} />
                      Unduh GIF Slideshow
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={retakeSelectedPhoto}
                  className="flex items-center justify-center gap-2 border border-[#B69B83]/40 px-3 py-3 text-xs font-semibold transition-colors hover:bg-white"
                >
                  <Camera size={15} strokeWidth={1.7} />
                  Foto Ulang
                </button>
                <button
                  type="button"
                  onClick={deleteSelectedPhoto}
                  className="flex items-center justify-center gap-2 border border-[#B69B83]/40 px-3 py-3 text-xs font-semibold text-[#8A5147] transition-colors hover:bg-white"
                >
                  <Trash2 size={15} strokeWidth={1.7} />
                  Hapus
                </button>
              </div>
            </aside>
          </section>
        ) : (
          <section
            className={`
              mx-auto grid max-w-6xl items-start gap-8
              ${showClassicColorPicker ? "lg:grid-cols-[minmax(0,1fr)_340px]" : "grid-cols-1"}
            `}
          >
            <div
              className={`
                flex min-w-0 flex-col items-center border-y
                border-[#B69B83]/25 py-8
                ${showClassicColorPicker ? "" : "mx-auto w-full max-w-3xl"}
              `}
            >
              <div
                className="inline-flex max-w-full items-center gap-1 rounded-full border-2 bg-white/80 p-1"
                style={{ borderColor: frameAccent }}
              >
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#242424]/50">
                  HASIL
                </span>
                <button
                  type="button"
                  onClick={() => setShowOriginalFrame(false)}
                  aria-pressed={!showOriginalFrame}
                  className="min-h-10 rounded-full border px-4 py-2 text-sm font-semibold text-[#242424] transition-colors"
                  style={{
                    borderColor: frameAccent,
                    backgroundColor: !showOriginalFrame
                      ? frameAccentSurface
                      : "transparent",
                  }}
                >
                  Pakai Efek
                </button>
                <button
                  type="button"
                  onClick={() => setShowOriginalFrame(true)}
                  aria-pressed={showOriginalFrame}
                  className="min-h-10 rounded-full border px-4 py-2 text-sm font-semibold text-[#242424] transition-colors"
                  style={{
                    borderColor: frameAccent,
                    backgroundColor: showOriginalFrame
                      ? frameAccentSurface
                      : "transparent",
                  }}
                >
                  Asli
                </button>
              </div>
              <div className="mt-7 flex min-h-[380px] w-full items-center justify-center bg-white/50 p-5 sm:min-h-[560px] sm:p-10">
                {!photos.length ? (
                  <p className="text-sm text-[#242424]/50">
                    Belum ada foto untuk ditampilkan.
                  </p>
                ) : photos.some(
                  (photo) => photo.animatedGif || photo.motionVideo
                ) ? (
                  <LiveFramePreview
                    session={previewFrame}
                    photos={photos}
                    useOriginals={showOriginalFrame}
                    photoDate={photoDate}
                  />
                ) : isFrameLoading ? (
                  <p className="text-sm text-[#242424]/50">
                    Lagi nyiapin hasil dengan bingkai...
                  </p>
                ) : framePreviewUrl ? (
                  <img
                    src={framePreviewUrl}
                    alt={`Foto berbingkai ${previewFrame.frameName ?? "Fotoskuy"
                      }`}
                    className="max-h-[70vh] max-w-full object-contain"
                  />
                ) : (
                  <p className="text-sm text-[#242424]/50">
                    Hasil dengan bingkai gagal dibuat.
                  </p>
                )}
              </div>
              <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={downloadFramed}
                  disabled={
                    isFrameLoading || !framePreviewUrl || !frameBlob
                  }
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold text-[#242424] transition-colors hover:-translate-y-0.5 disabled:opacity-40"
                  style={{
                    borderColor: frameAccent,
                    backgroundColor: frameAccentSurface,
                  }}
                >
                  <Share2 size={16} strokeWidth={1.7} />
                  {frameBlob?.type === "image/gif"
                    ? "Simpan / Bagikan GIF Berbingkai"
                    : "Simpan / Bagikan Foto Berbingkai"}
                </button>
              </div>
              <p className="mt-3 text-center text-xs text-[#242424]/45">
                Unduh semua hasil dalam satu file ZIP lewat tombol di bawah.
                {photos.some(
                  (photo) => photo.animatedGif || photo.motionVideo
                ) && " Bingkai bergerak akan disertakan sebagai GIF."}
              </p>
            </div>
            {showClassicColorPicker && (
              <ClassicColorPicker
                selectedBackground={previewFrame.frameBackground}
                onSelect={selectClassicColor}
              />
            )}
          </section>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          <button
            type="button"
            onClick={startNewSession}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold text-[#242424] transition-colors hover:-translate-y-0.5"
            style={{
              borderColor: frameAccent,
              backgroundColor: frameAccentSurface,
            }}
          >
            <ArrowLeft size={16} strokeWidth={1.7} />
            Bikin Sesi Baru
          </button>
          {photos.length > 0 && (
            <button
              type="button"
              onClick={() => void downloadAll()}
              disabled={isFrameLoading || processingIndex !== null}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold text-[#242424] transition-colors hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-50"
              style={{ borderColor: frameAccent }}
            >
              <Download size={15} strokeWidth={1.7} />
              {isFrameLoading || processingIndex !== null
                ? "Menyiapkan ZIP..."
                : "Unduh Semua Foto (ZIP)"}
            </button>
          )}
          {activeTab === "individual" && photos.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("framed")}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold text-[#242424] transition-colors hover:-translate-y-0.5"
              style={{
                borderColor: frameAccent,
                backgroundColor: frameAccentSurface,
              }}
            >
              Hasil dengan Bingkai
              <ArrowRight size={16} strokeWidth={1.7} />
            </button>
          )}
        </div>
      </div>
    </main>
    </LocalizedContent>
  );
}
export default Preview;
