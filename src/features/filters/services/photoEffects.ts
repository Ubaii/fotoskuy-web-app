export type PhotoFilterId =
  | "original"
  | "vintage-film"
  | "black-white"
  | "soft-pink"
  | "disposable"
  | "cool-tone"
  | "dreamy-glow"
  | "warm-retro"
  | "cinematic"
  | "film-grain";

export type PhotoEffectId =
  | "none"
  | "mirror"
  | "quad-mirror"
  | "pop-booth"
  | "kaleidoscope"
  | "fisheye"
  | "fisheye-lens"
  | "bulge"
  | "twist"
  | "thermal"
  | "xray"
  | "night-vision"
  | "glitch"
  | "cartoon"
  | "sketch"
  | "vhs";

export type PhotoFilter = {
  id: PhotoFilterId;
  name: string;
};

export type PhotoEffect = {
  id: PhotoEffectId;
  name: string;
  description: string;
  emoji: string;
};

export type PhotoRecord = {
  original: string;
  processed: string;
  animatedGif?: string | null;
  motionVideo?: string | null;
  motionVideoName?: string | null;
  motionVideoBlob?: Blob | null;
  filterId: PhotoFilterId;
  intensity: number;
  effectId?: PhotoEffectId;
  liveClip: string | null;
  liveClipFilterId: PhotoFilterId | null;
  liveClipIntensity: number | null;
  liveClipEffectId?: PhotoEffectId | null;
};

export const photoFilters: PhotoFilter[] = [
  { id: "original", name: "Asli" },
  { id: "vintage-film", name: "Film Jadul" },
  { id: "black-white", name: "Hitam Putih" },
  { id: "soft-pink", name: "Pink Lembut" },
  { id: "disposable", name: "Disposable" },
  { id: "cool-tone", name: "Nuansa Dingin" },
  { id: "dreamy-glow", name: "Dreamy Glow" },
  { id: "warm-retro", name: "Retro Hangat" },
  { id: "cinematic", name: "Sinematik" },
  { id: "film-grain", name: "Film Grain" },
];

export const photoEffects: PhotoEffect[] = [
  {
    id: "none",
    name: "Original",
    description: "Tampilan normal",
    emoji: "◉",
  },
  {
    id: "fisheye-lens",
    name: "Fisheye Lens",
    description: "Lensa fisheye bulat dengan tepi biru gelap",
    emoji: "👁️",
  },
  {
    id: "fisheye",
    name: "Fisheye",
    description: "Efek lensa cembung",
    emoji: "🔵",
  },
  {
    id: "bulge",
    name: "Bulge",
    description: "Bagian tengah membesar",
    emoji: "🫧",
  },
  {
    id: "twist",
    name: "Twist",
    description: "Putaran melingkar",
    emoji: "🌀",
  },
  {
    id: "mirror",
    name: "Mirror",
    description: "Pantulan kiri dan kanan",
    emoji: "◐",
  },
  {
    id: "quad-mirror",
    name: "Quad Mirror",
    description: "Empat pantulan",
    emoji: "▦",
  },
  {
    id: "pop-booth",
    name: "Pop Booth",
    description: "Empat tampilan foto dengan warna pop art",
    emoji: "🎨",
  },
  {
    id: "kaleidoscope",
    name: "Kaleidoscope",
    description: "Pola simetris",
    emoji: "✳",
  },
  {
    id: "thermal",
    name: "Thermal",
    description: "Warna kamera panas",
    emoji: "🌈",
  },
  {
    id: "xray",
    name: "X-Ray",
    description: "Efek negatif biru",
    emoji: "🩻",
  },
  {
    id: "night-vision",
    name: "Night Vision",
    description: "Kamera malam hijau",
    emoji: "🌙",
  },
  {
    id: "glitch",
    name: "Glitch",
    description: "Gangguan digital",
    emoji: "▧",
  },
  {
    id: "cartoon",
    name: "Cartoon",
    description: "Efek ilustrasi komik",
    emoji: "🎨",
  },
  {
    id: "sketch",
    name: "Sketch",
    description: "Gambar sketsa",
    emoji: "✏️",
  },
  {
    id: "vhs",
    name: "VHS",
    description: "Kamera video jadul",
    emoji: "📼",
  },
];

// Cukup untuk menyimpan foto Full HD tanpa mengecilkan hasil akhir.
const MAX_EDIT_EDGE = 2560;

export function getCssFilter(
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

type ColorMatrix = number[];

const IDENTITY_COLOR_MATRIX: ColorMatrix = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0,
];

function multiplyColorMatrices(
  next: ColorMatrix,
  current: ColorMatrix
): ColorMatrix {
  const result = Array<number>(20).fill(0);
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      for (let index = 0; index < 4; index += 1) {
        result[row * 5 + column] +=
          next[row * 5 + index] * current[index * 5 + column];
      }
    }
    result[row * 5 + 4] = next[row * 5 + 4];
    for (let index = 0; index < 4; index += 1) {
      result[row * 5 + 4] +=
        next[row * 5 + index] * current[index * 5 + 4];
    }
  }
  return result;
}

function sepiaMatrix(amount: number): ColorMatrix {
  const sepia = [
    0.393, 0.769, 0.189,
    0.349, 0.686, 0.168,
    0.272, 0.534, 0.131,
  ];
  const matrix = [...IDENTITY_COLOR_MATRIX];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const index = row * 5 + column;
      matrix[index] =
        IDENTITY_COLOR_MATRIX[index] * (1 - amount) +
        sepia[row * 3 + column] * amount;
    }
  }
  return matrix;
}

function saturationMatrix(amount: number): ColorMatrix {
  const red = 0.213;
  const green = 0.715;
  const blue = 0.072;
  return [
    red + (1 - red) * amount,
    green - green * amount,
    blue - blue * amount,
    0, 0,
    red - red * amount,
    green + (1 - green) * amount,
    blue - blue * amount,
    0, 0,
    red - red * amount,
    green - green * amount,
    blue + (1 - blue) * amount,
    0, 0,
    0, 0, 0, 1, 0,
  ];
}

function hueRotationMatrix(degrees: number): ColorMatrix {
  const angle = (degrees * Math.PI) / 180;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return [
    0.213 + 0.787 * cosine - 0.213 * sine,
    0.715 - 0.715 * cosine - 0.715 * sine,
    0.072 - 0.072 * cosine + 0.928 * sine,
    0, 0,
    0.213 - 0.213 * cosine + 0.143 * sine,
    0.715 + 0.285 * cosine + 0.14 * sine,
    0.072 - 0.072 * cosine - 0.283 * sine,
    0, 0,
    0.213 - 0.213 * cosine - 0.787 * sine,
    0.715 - 0.715 * cosine + 0.715 * sine,
    0.072 + 0.928 * cosine + 0.072 * sine,
    0, 0,
    0, 0, 0, 1, 0,
  ];
}

function brightnessMatrix(amount: number): ColorMatrix {
  return [
    amount, 0, 0, 0, 0,
    0, amount, 0, 0, 0,
    0, 0, amount, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

function contrastMatrix(amount: number): ColorMatrix {
  const offset = 0.5 * (1 - amount);
  return [
    amount, 0, 0, 0, offset,
    0, amount, 0, 0, offset,
    0, 0, amount, 0, offset,
    0, 0, 0, 1, 0,
  ];
}

export function applyCssFilterToPixels(
  pixels: Uint8ClampedArray,
  filterId: PhotoFilterId,
  intensity: number
): void {
  const amount = Math.max(0, Math.min(100, intensity)) / 100;
  const matrices: ColorMatrix[] = [];

  switch (filterId) {
    case "vintage-film":
      matrices.push(
        sepiaMatrix(0.55 * amount),
        saturationMatrix(1 + 0.18 * amount),
        contrastMatrix(1 + 0.08 * amount)
      );
      break;
    case "black-white":
      matrices.push(
        saturationMatrix(1 - amount),
        contrastMatrix(1 + 0.15 * amount)
      );
      break;
    case "soft-pink":
      matrices.push(
        sepiaMatrix(0.12 * amount),
        saturationMatrix(1 + 0.28 * amount),
        hueRotationMatrix(-10 * amount),
        brightnessMatrix(1 + 0.03 * amount)
      );
      break;
    case "disposable":
      matrices.push(
        sepiaMatrix(0.12 * amount),
        saturationMatrix(1 + 0.4 * amount),
        contrastMatrix(1 + 0.18 * amount),
        brightnessMatrix(1 + 0.06 * amount)
      );
      break;
    case "cool-tone":
      matrices.push(
        hueRotationMatrix(180 * amount),
        saturationMatrix(1 + 0.08 * amount)
      );
      break;
    case "dreamy-glow":
      matrices.push(
        brightnessMatrix(1 + 0.1 * amount),
        saturationMatrix(1 + 0.08 * amount)
      );
      break;
    case "warm-retro":
      matrices.push(
        sepiaMatrix(0.3 * amount),
        saturationMatrix(1 + 0.2 * amount),
        contrastMatrix(1 - 0.04 * amount)
      );
      break;
    case "cinematic":
      matrices.push(
        contrastMatrix(1 + 0.2 * amount),
        saturationMatrix(1 - 0.14 * amount),
        brightnessMatrix(1 - 0.03 * amount)
      );
      break;
    case "film-grain":
      matrices.push(
        contrastMatrix(1 + 0.1 * amount),
        saturationMatrix(1 - 0.06 * amount)
      );
      break;
    default:
      return;
  }

  const matrix = matrices.reduce(
    (current, next) => multiplyColorMatrices(next, current),
    IDENTITY_COLOR_MATRIX
  );
  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index] / 255;
    const green = pixels[index + 1] / 255;
    const blue = pixels[index + 2] / 255;
    pixels[index] =
      (matrix[0] * red +
        matrix[1] * green +
        matrix[2] * blue +
        matrix[4]) *
      255;
    pixels[index + 1] =
      (matrix[5] * red +
        matrix[6] * green +
        matrix[7] * blue +
        matrix[9]) *
      255;
    pixels[index + 2] =
      (matrix[10] * red +
        matrix[11] * green +
        matrix[12] * blue +
        matrix[14]) *
      255;
  }
}

let canvasFilterSupport: boolean | undefined;

function supportsCanvasFilters(): boolean {
  if (canvasFilterSupport !== undefined) return canvasFilterSupport;

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context || !("filter" in context)) {
    canvasFilterSupport = false;
    return canvasFilterSupport;
  }

  context.filter = "grayscale(1)";
  context.fillStyle = "red";
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  canvasFilterSupport =
    Math.abs(red - green) < 2 &&
    Math.abs(green - blue) < 2 &&
    red < 250;
  return canvasFilterSupport;
}

export function applyCanvasFilterFallback(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  filterId: PhotoFilterId,
  intensity: number
): void {
  if (supportsCanvasFilters()) return;
  const left = Math.max(0, Math.floor(x));
  const top = Math.max(0, Math.floor(y));
  const right = Math.min(context.canvas.width, Math.ceil(x + width));
  const bottom = Math.min(context.canvas.height, Math.ceil(y + height));
  if (right <= left || bottom <= top) return;

  const imageData = context.getImageData(left, top, right - left, bottom - top);
  applyCssFilterToPixels(imageData.data, filterId, intensity);
  context.putImageData(imageData, left, top);
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Foto gagal dimuat."));
    image.src = source;
  });
}

function getEditDimensions(width: number, height: number) {
  const scale = Math.min(1, MAX_EDIT_EDGE / Math.max(width, height));

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function applyPhotoFilter(
  source: string,
  filterId: PhotoFilterId,
  intensity: number
): Promise<string> {
  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  const dimensions = getEditDimensions(
    image.naturalWidth,
    image.naturalHeight
  );
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) throw new Error("Foto editan gagal dibuat.");

  const amount = Math.max(0, Math.min(100, intensity)) / 100;
  const supportsFilter = supportsCanvasFilters();
  if (supportsFilter) {
    context.filter = getCssFilter(filterId, intensity);
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (supportsFilter) {
    context.filter = "none";
  } else {
    const imageData = context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );
    applyCssFilterToPixels(imageData.data, filterId, intensity);
    context.putImageData(imageData, 0, 0);
  }

  if (filterId === "dreamy-glow" && amount > 0) {
    const glow = document.createElement("canvas");
    glow.width = canvas.width;
    glow.height = canvas.height;

    const glowContext = glow.getContext("2d");

    if (glowContext) {
      glowContext.filter = `blur(${Math.max(4, canvas.width * 0.012)}px) brightness(1.2)`;
      glowContext.drawImage(image, 0, 0, glow.width, glow.height);

      context.save();
      context.globalCompositeOperation = "screen";
      context.globalAlpha = 0.22 * amount;
      context.drawImage(glow, 0, 0);
      context.restore();
    }
  }

  if (
    (filterId === "disposable" || filterId === "film-grain") &&
    amount > 0
  ) {
    const data = context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

    const strength =
      (filterId === "disposable" ? 22 : 18) * amount;

    for (let i = 0; i < data.data.length; i += 4) {
      const grain = (Math.random() - 0.5) * strength;

      data.data[i] = Math.max(0, Math.min(255, data.data[i] + grain));
      data.data[i + 1] = Math.max(0, Math.min(255, data.data[i + 1] + grain));
      data.data[i + 2] = Math.max(0, Math.min(255, data.data[i + 2] + grain));
    }

    context.putImageData(data, 0, 0);
  }

  return canvas.toDataURL("image/png");
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function samplePixel(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number
): [number, number, number, number] {
  const px = clamp(Math.round(x), 0, width - 1);
  const py = clamp(Math.round(y), 0, height - 1);
  const index = (py * width + px) * 4;

  return [
    source[index],
    source[index + 1],
    source[index + 2],
    source[index + 3],
  ];
}

/**
 * Sampling bilinear supaya hasil distorsi lensa halus (tidak bergerigi).
 */
function sampleBilinear(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number
): [number, number, number] {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;

  const p00 = samplePixel(source, width, height, x0, y0);
  const p10 = samplePixel(source, width, height, x0 + 1, y0);
  const p01 = samplePixel(source, width, height, x0, y0 + 1);
  const p11 = samplePixel(source, width, height, x0 + 1, y0 + 1);

  const mixChannel = (i: number) =>
    (p00[i] * (1 - fx) + p10[i] * fx) * (1 - fy) +
    (p01[i] * (1 - fx) + p11[i] * fx) * fy;

  return [mixChannel(0), mixChannel(1), mixChannel(2)];
}

function thermalColor(value: number): [number, number, number] {
  const stops = [
    [0, 0, 70],
    [0, 40, 180],
    [0, 220, 255],
    [0, 220, 80],
    [255, 240, 0],
    [255, 90, 0],
    [255, 255, 220],
  ];

  const position = (value / 255) * (stops.length - 1);
  const index = Math.floor(position);
  const mix = position - index;

  const first = stops[index] ?? stops[0];
  const second = stops[Math.min(index + 1, stops.length - 1)];

  return [
    first[0] + (second[0] - first[0]) * mix,
    first[1] + (second[1] - first[1]) * mix,
    first[2] + (second[2] - first[2]) * mix,
  ];
}

// Pengaturan Fisheye Lens (ala TikTok).
// ANGLE: makin besar = lengkungan makin ekstrem.
// ZOOM: makin besar = isi foto makin "tertarik" ke dalam lingkaran.
const FISHEYE_LENS_ANGLE = 1.05;
const FISHEYE_LENS_ZOOM = 1.15;
const FISHEYE_LENS_TAN = Math.tan(FISHEYE_LENS_ANGLE);

/**
 * Menerapkan efek langsung ke frame Canvas.
 * Digunakan untuk preview kamera, Live Photo, dan foto final.
 */
export function drawPhotoEffect(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  effectId: PhotoEffectId
): void {
  if (effectId === "none" || width < 1 || height < 1) return;

  const frame = context.getImageData(0, 0, width, height);
  const input = new Uint8ClampedArray(frame.data);
  const output = frame.data;

  const centerX = (width - 1) / 2;
  const centerY = (height - 1) / 2;
  const minSide = Math.min(width, height);
  const radius = minSide / 2;

  // Radius lingkaran lensa untuk Fisheye Lens:
  // mengikuti sisi terpanjang, sehingga sisi pendek terpotong
  // dan sudut-sudut frame menjadi hitam seperti lensa asli.
  const lensRadius = (Math.max(width, height) / 2) * 0.98;

  const halfWidth = width / 2;
  const halfHeight = height / 2;

  const read = (x: number, y: number) =>
    samplePixel(input, width, height, x, y);

  // Warna pop art untuk masing-masing panel:
  // kiri atas: pink, kanan atas: kuning,
  // kiri bawah: biru, kanan bawah: oranye.
  const popColors: [number, number, number][] = [
    [255, 55, 145],
    [255, 215, 35],
    [45, 145, 255],
    [255, 115, 35],
  ];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // FISHEYE LENS:
      // Lingkaran lensa penuh, distorsi barrel kuat, chromatic aberration
      // tipis, dan tepi biru gelap seperti video TikTok.
      if (effectId === "fisheye-lens") {
        const outIndex = (y * width + x) * 4;
        const vx = x - centerX;
        const vy = y - centerY;
        const dist = Math.sqrt(vx * vx + vy * vy);
        const ld = dist / lensRadius;

        // Di luar lingkaran lensa: hitam.
        if (ld >= 1) {
          output[outIndex] = 0;
          output[outIndex + 1] = 0;
          output[outIndex + 2] = 0;
          output[outIndex + 3] = 255;
          continue;
        }

        const factorAt = (zoom: number) => {
          if (dist < 1e-6) {
            return (FISHEYE_LENS_ANGLE * zoom) / FISHEYE_LENS_TAN;
          }

          const sourceRadius =
            (Math.tan(ld * FISHEYE_LENS_ANGLE) / FISHEYE_LENS_TAN) *
            zoom *
            lensRadius;

          return sourceRadius / dist;
        };

        // Chromatic aberration: merah, hijau, biru diambil dari
        // radius yang sedikit berbeda.
        const fr = factorAt(FISHEYE_LENS_ZOOM * 1.012);
        const fg = factorAt(FISHEYE_LENS_ZOOM);
        const fb = factorAt(FISHEYE_LENS_ZOOM * 0.988);

        let r = sampleBilinear(
          input,
          width,
          height,
          centerX + vx * fr,
          centerY + vy * fr
        )[0];

        let g = sampleBilinear(
          input,
          width,
          height,
          centerX + vx * fg,
          centerY + vy * fg
        )[1];

        let b = sampleBilinear(
          input,
          width,
          height,
          centerX + vx * fb,
          centerY + vy * fb
        )[2];

        // Sedikit kontras dan saturasi supaya terasa seperti kamera lensa.
        const luma = r * 0.299 + g * 0.587 + b * 0.114;

        r = clamp((luma + (r - luma) * 1.12 - 128) * 1.06 + 128, 0, 255);
        g = clamp((luma + (g - luma) * 1.12 - 128) * 1.06 + 128, 0, 255);
        b = clamp((luma + (b - luma) * 1.12 - 128) * 1.06 + 128, 0, 255);

        // Tepi lensa: menggelap dan bernuansa biru.
        const rim = clamp((ld - 0.88) / 0.12, 0, 1);
        const shade = 1 - rim * rim * 0.55;
        const blue = rim * rim * rim * 0.75;

        r = r * shade * (1 - blue) + 8 * blue;
        g = g * shade * (1 - blue) + 40 * blue;
        b = b * shade * (1 - blue) + 175 * blue;

        // Tepi lingkaran dihaluskan (anti-alias).
        const edge = clamp((1 - ld) * lensRadius * 0.5, 0, 1);

        output[outIndex] = r * edge;
        output[outIndex + 1] = g * edge;
        output[outIndex + 2] = b * edge;
        output[outIndex + 3] = 255;
        continue;
      }

      let sourceX = x;
      let sourceY = y;

      const dx = (x - centerX) / radius;
      const dy = (y - centerY) / radius;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // POP BOOTH:
      // Setiap panel mengambil foto yang sama secara utuh,
      // bukan membagi foto menjadi empat potongan.
      if (effectId === "pop-booth") {
        const isRight = x >= halfWidth;
        const isBottom = y >= halfHeight;

        const localX = isRight ? x - halfWidth : x;
        const localY = isBottom ? y - halfHeight : y;

        sourceX = localX * 2;
        sourceY = localY * 2;
      }

      if (effectId === "mirror") {
        sourceX = Math.min(x, width - 1 - x);
      }

      if (effectId === "quad-mirror") {
        sourceX = x < centerX ? x : width - 1 - x;
        sourceY = y < centerY ? y : height - 1 - y;
      }

      if (effectId === "kaleidoscope") {
        const angle = Math.atan2(dy, dx);
        const r = Math.sqrt(dx * dx + dy * dy);
        const segment = Math.PI / 3;
        let a = ((angle % segment) + segment) % segment;

        if (a > segment / 2) a = segment - a;

        sourceX = centerX + Math.cos(a) * r * radius;
        sourceY = centerY + Math.sin(a) * r * radius;
      }

      if (effectId === "fisheye") {
        const factor = distance > 0
          ? Math.atan(distance * 1.7) / (distance * 1.7)
          : 1;

        sourceX = centerX + dx * factor * radius;
        sourceY = centerY + dy * factor * radius;
      }

      if (effectId === "bulge") {
        const factor = distance < 1
          ? 1 - 0.35 * (1 - distance * distance)
          : 1;

        sourceX = centerX + (x - centerX) * factor;
        sourceY = centerY + (y - centerY) * factor;
      }

      if (effectId === "twist" && distance < 1) {
        const angle = Math.atan2(dy, dx);
        const twist = (1 - distance) ** 2 * 2.4;

        sourceX = centerX + Math.cos(angle + twist) * distance * radius;
        sourceY = centerY + Math.sin(angle + twist) * distance * radius;
      }

      if (effectId === "glitch") {
        const band = Math.floor(y / Math.max(8, height * 0.055));
        const shift = band % 5 === 0
          ? Math.sin(band * 4.1) * width * 0.045
          : 0;

        sourceX = x + shift;
      }

      const [sourceR, sourceG, sourceB, a] = read(
        sourceX,
        sourceY
      );

      let r = sourceR;
      let g = sourceG;
      let b = sourceB;

      // Pewarnaan pop art untuk setiap panel.
      if (effectId === "pop-booth") {
        const isRight = x >= halfWidth;
        const isBottom = y >= halfHeight;

        const colorIndex = isBottom
          ? isRight ? 3 : 2
          : isRight ? 1 : 0;

        const tint = popColors[colorIndex];
        const tintStrength = 0.34;

        r = sourceR * (1 - tintStrength) + tint[0] * tintStrength;
        g = sourceG * (1 - tintStrength) + tint[1] * tintStrength;
        b = sourceB * (1 - tintStrength) + tint[2] * tintStrength;

        // Tambahkan kontras agar nuansa pop art lebih terasa.
        r = clamp((r - 128) * 1.25 + 128, 0, 255);
        g = clamp((g - 128) * 1.25 + 128, 0, 255);
        b = clamp((b - 128) * 1.25 + 128, 0, 255);
      }

      if (effectId === "thermal") {
        const brightness = r * 0.299 + g * 0.587 + b * 0.114;
        [r, g, b] = thermalColor(brightness);
      }

      if (effectId === "xray") {
        r = 255 - r;
        g = 255 - g;
        b = 255 - b;

        const luminance = (r + g + b) / 3;
        r = luminance * 0.35;
        g = luminance * 0.8;
        b = Math.min(255, luminance * 1.35 + 30);
      }

      if (effectId === "night-vision") {
        const luminance = r * 0.299 + g * 0.587 + b * 0.114;
        const noise = Math.random() * 12;

        r = luminance * 0.08;
        g = Math.min(255, luminance * 1.5 + noise);
        b = luminance * 0.12;
      }

      if (effectId === "cartoon") {
        const levels = 5;

        r = Math.round(r / (255 / levels)) * (255 / levels);
        g = Math.round(g / (255 / levels)) * (255 / levels);
        b = Math.round(b / (255 / levels)) * (255 / levels);

        const right = read(x + 2, y);
        const below = read(x, y + 2);

        const edge =
          Math.abs(r - right[0]) +
          Math.abs(g - below[1]) +
          Math.abs(b - right[2]);

        if (edge > 100) {
          r *= 0.25;
          g *= 0.25;
          b *= 0.25;
        }
      }

      if (effectId === "sketch") {
        const current = (r + g + b) / 3;
        const next = read(x + 2, y + 2);
        const nextGray = (next[0] + next[1] + next[2]) / 3;
        const edge = Math.abs(current - nextGray);
        const shade = clamp(255 - edge * 2.8, 0, 255);

        r = shade;
        g = shade;
        b = shade;
      }

      if (effectId === "vhs") {
        const scanline = y % 4 < 2 ? 0.88 : 1;

        r = clamp(r * scanline + 8, 0, 255);
        g = clamp(g * scanline, 0, 255);
        b = clamp(b * scanline + 12, 0, 255);
      }

      if (
        (effectId === "fisheye" ||
          effectId === "bulge" ||
          effectId === "twist") &&
        distance > 1
      ) {
        const vignette = clamp(1 - (distance - 1) * 0.5, 0.45, 1);

        r *= vignette;
        g *= vignette;
        b *= vignette;
      }

      const index = (y * width + x) * 4;

      if (effectId === "glitch" && Math.floor(y / 12) % 7 === 0) {
        output[index] = clamp(r + 30, 0, 255);
        output[index + 1] = g * 0.75;
        output[index + 2] = clamp(b + 45, 0, 255);
      } else {
        output[index] = r;
        output[index + 1] = g;
        output[index + 2] = b;
      }

      output[index + 3] = a;
    }
  }

  context.putImageData(frame, 0, 0);

  // Garis pemisah putih untuk Pop Booth.
  if (effectId === "pop-booth") {
    context.save();

    const lineWidth = Math.max(3, Math.round(width * 0.006));

    context.fillStyle = "#FFFFFF";

    context.fillRect(
      Math.round(halfWidth - lineWidth / 2),
      0,
      lineWidth,
      height
    );

    context.fillRect(
      0,
      Math.round(halfHeight - lineWidth / 2),
      width,
      lineWidth
    );

    context.restore();
  }

  if (effectId === "vhs") {
    context.save();
    context.fillStyle = "rgba(0,0,0,0.12)";

    for (let y = 0; y < height; y += 4) {
      context.fillRect(0, y, width, 1);
    }

    context.font = `${Math.max(12, width * 0.025)}px monospace`;
    context.fillStyle = "#fff";
    context.shadowColor = "#000";
    context.shadowBlur = 4;
    context.fillText("PLAY  REC  SP", 18, height - 22);

    context.restore();
  }

  if (effectId === "night-vision") {
    context.save();
    context.strokeStyle = "rgba(120,255,120,0.65)";
    context.lineWidth = 2;
    context.strokeRect(12, 12, width - 24, height - 24);
    context.restore();
  }
}

export async function applyPhotoEffect(
  source: string,
  effectId: PhotoEffectId
): Promise<string> {
  if (effectId === "none") return source;

  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  const dimensions = getEditDimensions(
    image.naturalWidth,
    image.naturalHeight
  );
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) throw new Error("Efek foto gagal diterapkan.");

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  drawPhotoEffect(context, canvas.width, canvas.height, effectId);

  return canvas.toDataURL("image/png");
}