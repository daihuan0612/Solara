import decodeJpeg from "./lib/vendor/jpeg-decoder.js";
import { isBlockedTarget } from "./lib/net-guard";

const MAX_DIMENSION = 96;
const TARGET_SAMPLE_COUNT = 2400;

type SupportedFormat = "jpeg" | "jpg" | "pjpeg";

interface DecodedImage {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

class UnsupportedImageFormatError extends Error {
  constructor(format: string) {
    super(`Unsupported image format: ${format}`);
    this.name = "UnsupportedImageFormatError";
  }
}

interface PaletteStop {
  gradient: string;
  colors: string[];
}

interface ThemeTokens {
  primaryColor: string;
  primaryColorDark: string;
}

interface PaletteResponse {
  source: string;
  baseColor: string;
  averageColor: string;
  accentColor: string;
  contrastColor: string;
  gradients: Record<"light" | "dark", PaletteStop>;
  tokens: Record<"light" | "dark", ThemeTokens>;
}

interface HslColor {
  h: number;
  s: number;
  l: number;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

interface AnalyzedColors {
  average: HslColor;
  accent: HslColor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function componentToHex(value: number): string {
  const clamped = clamp(Math.round(value), 0, 255);
  return clamped.toString(16).padStart(2, "0");
}

function rgbToHex({ r, g, b }: RgbColor): string {
  return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rNorm = clamp(r / 255, 0, 1);
  const gNorm = clamp(g / 255, 0, 1);
  const bNorm = clamp(b / 255, 0, 1);

  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rNorm) {
      h = ((gNorm - bNorm) / delta) % 6;
    } else if (max === gNorm) {
      h = (bNorm - rNorm) / delta + 2;
    } else {
      h = (rNorm - gNorm) / delta + 4;
    }
    h *= 60;
    if (h < 0) {
      h += 360;
    }
  }

  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  return { h, s, l };
}

function hueToRgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): RgbColor {
  const saturation = clamp(s, 0, 1);
  const lightness = clamp(l, 0, 1);

  const normalizedHue = ((h % 360) + 360) % 360 / 360;

  if (saturation === 0) {
    const value = lightness * 255;
    return { r: value, g: value, b: value };
  }

  const q = lightness < 0.5
    ? lightness * (1 + saturation)
    : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;

  const r = hueToRgb(p, q, normalizedHue + 1 / 3) * 255;
  const g = hueToRgb(p, q, normalizedHue) * 255;
  const b = hueToRgb(p, q, normalizedHue - 1 / 3) * 255;

  return { r, g, b };
}

function hslToHex(color: HslColor): string {
  const rgb = hslToRgb(color.h, color.s, color.l);
  return rgbToHex(rgb);
}

function relativeLuminance(r: number, g: number, b: number): number {
  const normalize = (value: number) => {
    const channel = clamp(value / 255, 0, 1);
    return channel <= 0.03928
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  };

  const rLin = normalize(r);
  const gLin = normalize(g);
  const bLin = normalize(b);

  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

function pickContrastColor(color: RgbColor): string {
  const luminance = relativeLuminance(color.r, color.g, color.b);
  return luminance > 0.45 ? "#1f2937" : "#f8fafc";
}

function adjustSaturation(base: number, factor: number, offset = 0): number {
  return clamp(base * factor + offset, 0, 1);
}

function adjustLightness(base: number, offset: number, factor = 1): number {
  return clamp(base * factor + offset, 0, 1);
}

function analyzeImageColors(image: DecodedImage): AnalyzedColors {
  const { data } = image;
  const totalPixels = data.length / 4;
  const step = Math.max(1, Math.floor(totalPixels / TARGET_SAMPLE_COUNT));

  let totalR = 0;
  let totalG = 0;
  let totalB = 0;
  let count = 0;

  // 目标：取"封面最主要的那种实际颜色"当主色，让背景能融入封面。
  // 做法：① 把有饱和度的像素(排除近黑/近白/灰)按色相分成 12 个桶，取像素最多的色相桶——
  //       它代表封面占比最大的"颜色"(如全橙红封面→橙红)，不会被角落一小块高饱和色带偏；
  //      ② 如果封面基本没颜色(近黑白)，再回退到全局量化众数(得到中性色)。
  const QUANT = 32;
  // 12 桶（30°/桶）会把"5° 的大红"和"25° 的橙"算进同一个桶，桶内平均后变成 19° 的橙红。
  // 实测《紫禁城》封面（大红底 + 金屋顶）：旧算法算出 H=18.9°，与屏幕上的背景 18~19° 完全对上，
  // 而封面真正的大红是 5~10°，所以"绛红变橙红"不是取错，是被桶宽度抹平了。
  // 改 36 桶（10°/桶）：先精确定位峰值色相，再把峰值左右各 1 桶合并（合计仍是 30°），
  // 既保留原设计"抗小面积高饱和色带偏"的聚合强度，又让锚点落在真正的峰值上。
  const HUE_BINS = 36;
  const BIN_MERGE_NEIGHBORS = 1;
  const SAT_MIN = 0.18;
  const L_MIN = 0.1;
  const L_MAX = 0.92;
  const COLORFUL_MIN_FRACTION = 0.05;
  // 全图平均饱和度低于这个 ⇒ 这张封面基本是黑白/灰的，背景应当跟着走中性色。
  // 要挡的是"黑白人像"：脸和手是全场唯一有饱和度的像素，占 7% 就能过 5% 的门槛，
  // 于是背景变成照着人脸取色 —— 跟黑白的封面毫无关系（用户初衷是"让封面跟背景融为一体"，
  // 所以"大部分区域没有颜色"时，中性灰才符合初衷）。
  const NEAR_MONO_AVG_SAT = 0.1;
  // 双保险：只看平均饱和度不够（大面积浅彩色的海报也会把平均值拉低）。
  // 还要求"有饱和度的像素"占比也不高，才判成"整体黑白"。
  // 实测差距很大：彩色封面《紫禁城》有色占比 97%，黑白人像《爱错》只有 7.2%。
  const NEAR_MONO_MAX_COLORFUL = 0.3;

  const overall = new Map<number, { count: number; r: number; g: number; b: number }>();
  const bins = Array.from({ length: HUE_BINS }, () => ({ weight: 0, count: 0, r: 0, g: 0, b: 0 }));
  let colorfulCount = 0;

  for (let index = 0; index < data.length; index += step * 4) {
    const alpha = data[index + 3];
    if (alpha < 48) {
      continue;
    }

    const r = data[index];
    const g = data[index + 1];
    const b = data[index + 2];

    totalR += r;
    totalG += g;
    totalB += b;
    count++;

    const key = (Math.round(r / QUANT) << 16) | (Math.round(g / QUANT) << 8) | Math.round(b / QUANT);
    let bucket = overall.get(key);
    if (!bucket) {
      bucket = { count: 0, r: 0, g: 0, b: 0 };
      overall.set(key, bucket);
    }
    bucket.count++;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;

    const hsl = rgbToHsl(r, g, b);
    if (hsl.s >= SAT_MIN && hsl.l >= L_MIN && hsl.l <= L_MAX) {
      const bi = Math.min(HUE_BINS - 1, Math.floor(hsl.h / (360 / HUE_BINS)));
      const bin = bins[bi];
      // 按"饱和度"加权累计：让偏鲜艳的颜色(衣服/图形/纯色背景)胜过大面积但发灰的肤色，
      // 同时小面积高饱和的角落色因像素少、权重和也小，不会喧宾夺主。
      bin.weight += hsl.s;
      bin.count++;
      bin.r += r;
      bin.g += g;
      bin.b += b;
      colorfulCount++;
    }
  }

  if (count === 0) {
    throw new Error("No opaque pixels available for analysis");
  }

  const average = rgbToHsl(totalR / count, totalG / count, totalB / count);

  let accent: HslColor;
  const colorfulFraction = colorfulCount / count;
  const isNearMono = average.s < NEAR_MONO_AVG_SAT && colorfulFraction < NEAR_MONO_MAX_COLORFUL;
  if (colorfulCount >= COLORFUL_MIN_FRACTION * count && !isNearMono) {
    let peak = 0;
    for (let i = 1; i < HUE_BINS; i++) {
      if (bins[i].weight > bins[peak].weight) {
        peak = i;
      }
    }
    // 峰值桶 + 左右各 1 桶（环形取模），按像素数加权合并，得到这一色相族的平均色
    let mergedR = 0;
    let mergedG = 0;
    let mergedB = 0;
    let mergedCount = 0;
    for (let offset = -BIN_MERGE_NEIGHBORS; offset <= BIN_MERGE_NEIGHBORS; offset++) {
      const bin = bins[(peak + offset + HUE_BINS) % HUE_BINS];
      if (!bin.count) {
        continue;
      }
      mergedR += bin.r;
      mergedG += bin.g;
      mergedB += bin.b;
      mergedCount += bin.count;
    }
    accent = rgbToHsl(mergedR / mergedCount, mergedG / mergedCount, mergedB / mergedCount);
  } else {
    // 近黑白封面：既要避开"照着脸取色"（旧算法在黑白人像上就是照着肤色走），
    // 也不能一股脑变纯灰 —— 那观感就是"没取色"，用户以前踩过这个坑（"所有歌几乎都变成黑白风格"）。
    // 折中：沿用全图平均色相（黑白照片本身也有冷暖倾向，实测《爱错》H=206° 偏冷），
    // 饱和度压到低位，得到"跟着封面冷暖走的低饱和底色"，每张黑白片不一样。
    // 彩色封面根本走不到这里（它们的 average.s 远高于阈值），不会出现"全都变灰"。
    accent = {
      h: average.h,
      s: clamp(Math.max(average.s, 0.04), 0.04, 0.10),
      l: clamp(average.l, 0.42, 0.62),
    };
  }

  return {
    average,
    accent,
  };
}

function buildGradientStops(accent: HslColor): { light: PaletteStop; dark: PaletteStop } {
  const hue = accent.h;
  // 背景 = 主色的"有色中间调"：色相/饱和度跟随主色，明度取自主色但夹在可读区间。
  // 这样背景能融入封面(橙红封面→暖橙红底，不发灰、不惨白)，同时半透明的播放列表/歌词面板
  // 叠上后仍然够浅、文字清晰。灰度封面(回退分支)饱和度接近 0 → 中性浅灰底。
  const baseL = clamp(accent.l, 0.48, 0.76);
  // 饱和度保底 0.06（原来 0.12）：黑白封面的 accent.s 只有 0.04~0.10，被抬到 0.12 就够渲染成一层粉/棕，
  // 于是"黑白封面配了一层有颜色的底"。彩色封面 s 都在 0.3 以上，不受影响。
  const lightSat = clamp(accent.s * 0.9 + 0.06, 0.06, 0.85);
  const lightColors = [
    hslToHex({ h: hue, s: lightSat, l: clamp(baseL + 0.05, 0, 0.85) }),
    hslToHex({ h: hue, s: lightSat, l: baseL }),
    hslToHex({ h: hue, s: lightSat, l: clamp(baseL - 0.06, 0.32, 1) }),
  ];

  // 深色模式：同色相的深色底
  const darkL = clamp(accent.l, 0.12, 0.22);
  const darkSat = clamp(accent.s * 0.7 + 0.05, 0.06, 0.7);
  const darkColors = [
    hslToHex({ h: hue, s: darkSat, l: clamp(darkL + 0.03, 0, 1) }),
    hslToHex({ h: hue, s: darkSat, l: darkL }),
    hslToHex({ h: hue, s: darkSat, l: clamp(darkL - 0.04, 0.06, 1) }),
  ];

  return {
    light: {
      colors: lightColors,
      gradient: `linear-gradient(120deg, ${lightColors[0]} 0%, ${lightColors[1]} 70%, ${lightColors[2]} 100%)`,
    },
    dark: {
      colors: darkColors,
      gradient: `linear-gradient(120deg, ${darkColors[0]} 0%, ${darkColors[1]} 65%, ${darkColors[2]} 100%)`,
    },
  };
}

function buildThemeTokens(accent: HslColor): Record<"light" | "dark", ThemeTokens> {
  const hue = accent.h;
  // 强调色(歌词高亮/正在播放的歌/按钮)：色相取主色，明度固定在"可读"区间(与背景明暗脱钩)，
  // 无论封面很浅、很深还是灰度，这个颜色都足够深、在浅色面板上清晰可读。
  // 饱和度按主色缩放(不加正偏移) —— 灰度封面得到的是深灰，而不是硬造出来的颜色。
  return {
    light: {
      primaryColor: hslToHex({ h: hue, s: adjustSaturation(accent.s, 0.85), l: 0.42 }),
      primaryColorDark: hslToHex({ h: hue, s: adjustSaturation(accent.s, 0.9), l: 0.32 }),
    },
    dark: {
      primaryColor: hslToHex({ h: hue, s: adjustSaturation(accent.s, 0.8), l: 0.62 }),
      primaryColorDark: hslToHex({ h: hue, s: adjustSaturation(accent.s, 0.85), l: 0.5 }),
    },
  };
}

function resizeImage(image: DecodedImage): DecodedImage {
  const maxSide = Math.max(image.width, image.height);
  if (maxSide <= MAX_DIMENSION) {
    return image;
  }

  const scale = MAX_DIMENSION / maxSide;
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const resized = new Uint8ClampedArray(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    const srcY = Math.min(image.height - 1, Math.floor(y / scale));
    for (let x = 0; x < width; x += 1) {
      const srcX = Math.min(image.width - 1, Math.floor(x / scale));
      const srcIndex = (srcY * image.width + srcX) * 4;
      const destIndex = (y * width + x) * 4;

      resized[destIndex] = image.data[srcIndex];
      resized[destIndex + 1] = image.data[srcIndex + 1];
      resized[destIndex + 2] = image.data[srcIndex + 2];
      resized[destIndex + 3] = image.data[srcIndex + 3];
    }
  }

  return {
    width,
    height,
    data: resized,
  };
}

function decodeImage(arrayBuffer: ArrayBuffer, contentType: string): DecodedImage {
  const subtype = contentType.split("/")[1]?.split(";")[0]?.toLowerCase() ?? "";
  const supported: SupportedFormat[] = ["jpeg", "jpg", "pjpeg"];
  if (!supported.includes(subtype as SupportedFormat)) {
    throw new UnsupportedImageFormatError(subtype);
  }

  const bytes = new Uint8Array(arrayBuffer);
  const decoded = decodeJpeg(bytes, {
    useTArray: true,
    formatAsRGBA: true,
  });

  const image: DecodedImage = {
    width: decoded.width,
    height: decoded.height,
    data: new Uint8ClampedArray(decoded.data),
  };

  return resizeImage(image);
}

async function buildPalette(arrayBuffer: ArrayBuffer, contentType: string): Promise<PaletteResponse> {
  const imageData = decodeImage(arrayBuffer, contentType);
  const analyzed = analyzeImageColors(imageData);
  const gradientStops = buildGradientStops(analyzed.accent);
  const tokens = buildThemeTokens(analyzed.accent);

  const accentRgb = hslToRgb(analyzed.accent.h, analyzed.accent.s, analyzed.accent.l);

  return {
    source: "",
    baseColor: hslToHex(analyzed.accent),
    averageColor: hslToHex(analyzed.average),
    accentColor: hslToHex(analyzed.accent),
    contrastColor: pickContrastColor(accentRgb),
    gradients: {
      light: gradientStops.light,
      dark: gradientStops.dark,
    },
    tokens,
  };
}

function createCorsHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init);
  headers.set("Access-Control-Allow-Origin", "*");
  return headers;
}

function createJsonHeaders(status: number): Headers {
  const headers = createCorsHeaders({
    "Content-Type": "application/json; charset=utf-8",
  });
  headers.set("Cache-Control", status === 200 ? "public, max-age=3600" : "no-store");
  return headers;
}

function handleOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export async function onRequest({ request }: { request: Request }): Promise<Response> {
  if (request.method === "OPTIONS") {
    return handleOptions();
  }

  if (request.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: createJsonHeaders(405),
    });
  }

  const url = new URL(request.url);
  const imageParam = url.searchParams.get("image") ?? url.searchParams.get("url");

  if (!imageParam) {
    return new Response(JSON.stringify({ error: "Missing image parameter" }), {
      status: 400,
      headers: createJsonHeaders(400),
    });
  }

  let target: URL;
  try {
    target = new URL(imageParam);
  } catch {
    return new Response(JSON.stringify({ error: "Invalid image URL" }), {
      status: 400,
      headers: createJsonHeaders(400),
    });
  }

  // 只抓公网图片：内网/环回/保留地址一律拒绝（否则可被当作内网探测跳板）
  if (isBlockedTarget(target.toString())) {
    return new Response(JSON.stringify({ error: "target_not_allowed" }), {
      status: 403,
      headers: createJsonHeaders(403),
    });
  }

  const cache = caches.default;
  const cacheKey = new Request(request.url, request);
  const cachedResponse = await cache.match(cacheKey);
  if (cachedResponse) {
    return cachedResponse;
  }

  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), {
      cf: {
        cacheTtl: 3600,
        cacheEverything: true,
        image: {
          width: MAX_DIMENSION,
          height: MAX_DIMENSION,
          fit: "scale-down",
          quality: 85,
          format: "jpeg",
        },
      },
    });
  } catch (error) {
    console.warn("Image resizing fetch failed, falling back to original", error);
    upstream = await fetch(target.toString(), {
      cf: {
        cacheTtl: 3600,
        cacheEverything: true,
      },
    });
  }

  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: `Upstream request failed with status ${upstream.status}` }), {
      status: upstream.status,
      headers: createJsonHeaders(upstream.status),
    });
  }

  const contentType = upstream.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) {
    return new Response(JSON.stringify({ error: "Unsupported content type" }), {
      status: 415,
      headers: createJsonHeaders(415),
    });
  }

  const buffer = await upstream.arrayBuffer();

  try {
    const palette = await buildPalette(buffer, contentType);
    palette.source = target.toString();

    const response = new Response(JSON.stringify(palette), {
      status: 200,
      headers: createJsonHeaders(200),
    });

    try {
      await cache.put(cacheKey, response.clone());
    } catch (cacheError) {
      console.warn("Failed to cache palette response", cacheError);
    }

    return response;
  } catch (error) {
    if (error instanceof UnsupportedImageFormatError) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 415,
        headers: createJsonHeaders(415),
      });
    }
    console.error("Palette generation failed", error);
    return new Response(JSON.stringify({ error: "Failed to analyze image" }), {
      status: 500,
      headers: createJsonHeaders(500),
    });
  }
}

