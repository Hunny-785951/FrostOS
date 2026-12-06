import type { ThemeMode } from './ui-settings';

export interface WallpaperColorTokens {
  accentSecondary: string;
  textColor: string;
  mutedColor: string;
  glassTint: string;
  glassHoverTint: string;
  borderTint: string;
  scrimColor: string;
}

export interface ExtractedWallpaperTheme {
  theme: ThemeMode;
  accent: string;
  accentText: string;
  palette: string[];
  wallpaperDim: number;
  avgLuminance: number;
  colors: WallpaperColorTokens;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rgbToHsl(r: number, g: number, b: number): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  if (d === 0) return { h: 0, s: 0, l };

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;

  return { h: h * 60, s, l };
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  const hue = (((h % 360) + 360) % 360) / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(hue + 1 / 3) * 255),
    g: Math.round(hue2rgb(hue) * 255),
    b: Math.round(hue2rgb(hue - 1 / 3) * 255),
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgba({ r, g, b }: Rgb, alpha: number): string {
  return `rgba(${clamp(Math.round(r), 0, 255)}, ${clamp(Math.round(g), 0, 255)}, ${clamp(Math.round(b), 0, 255)}, ${alpha})`;
}

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { r: 129, g: 140, b: 248 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function relativeLuminance({ r, g, b }: Rgb): number {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Returns high-contrast foreground text color (#0f172a or #ffffff) for an accent hex. */
export function getContrastText(hex: string): string {
  const lum = relativeLuminance(hexToRgb(hex));
  return lum > 0.38 ? '#0f172a' : '#ffffff';
}

/** Returns a brightness-safe version of an accent hex for direct text/clock rendering. */
export function getReadableDisplayAccent(hex: string, isLightTheme: boolean): string {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const sat = hsl.s < 0.08 ? hsl.s : clamp(hsl.s, 0.48, 0.9);
  const light = isLightTheme ? clamp(hsl.l, 0.28, 0.4) : clamp(hsl.l, 0.68, 0.8);
  return rgbToHex(hslToRgb(hsl.h, sat, light));
}

function tuneAccentForTheme(rgb: Rgb, isLightTheme: boolean): string {
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const tunedSat = hsl.s < 0.08 ? hsl.s : clamp(hsl.s * 1.3, 0.38, 0.85);
  const tunedLight = isLightTheme
    ? clamp(hsl.l, 0.36, 0.48)
    : clamp(hsl.l, 0.52, 0.66);
  return rgbToHex(hslToRgb(hsl.h, tunedSat, tunedLight));
}

/** Builds full harmonized UI color tokens around a wallpaper's dominant hue and brightness. */
export function buildWallpaperColorTokens(
  dominantRgb: Rgb,
  accentHex: string,
  secondaryHex: string,
  isLightWallpaper: boolean,
): WallpaperColorTokens {
  const domHsl = rgbToHsl(dominantRgb.r, dominantRgb.g, dominantRgb.b);
  const accentHsl = rgbToHsl(
    hexToRgb(accentHex).r,
    hexToRgb(accentHex).g,
    hexToRgb(accentHex).b,
  );
  const hue = domHsl.s >= 0.06 ? domHsl.h : accentHsl.h;
  const sat = clamp(Math.max(domHsl.s, accentHsl.s * 0.7), 0.08, 0.55);

  const textRgb = isLightWallpaper
    ? hslToRgb(hue, clamp(sat * 0.7, 0.12, 0.36), 0.12)
    : hslToRgb(hue, clamp(sat * 0.45, 0.08, 0.28), 0.95);

  const mutedRgb = isLightWallpaper
    ? hslToRgb(hue, clamp(sat * 0.6, 0.1, 0.32), 0.28)
    : hslToRgb(hue, clamp(sat * 0.45, 0.08, 0.3), 0.8);

  const glassRgb = isLightWallpaper
    ? hslToRgb(hue, clamp(sat * 0.5, 0.08, 0.32), 0.96)
    : hslToRgb(hue, clamp(sat * 0.75, 0.1, 0.44), 0.13);

  const glassHoverRgb = isLightWallpaper
    ? hslToRgb(hue, clamp(sat * 0.45, 0.08, 0.28), 0.98)
    : hslToRgb(hue, clamp(sat * 0.7, 0.1, 0.42), 0.21);

  const borderRgb = isLightWallpaper
    ? hslToRgb(hue, clamp(sat * 0.5, 0.1, 0.35), 0.99)
    : hslToRgb(hue, clamp(sat * 0.75, 0.14, 0.55), 0.74);

  const scrimRgb = hslToRgb(hue, clamp(sat * 0.6, 0.08, 0.38), 0.05);

  return {
    accentSecondary: secondaryHex,
    textColor: rgbToHex(textRgb),
    mutedColor: rgba(mutedRgb, isLightWallpaper ? 0.82 : 0.78),
    glassTint: rgba(glassRgb, isLightWallpaper ? 0.64 : 0.54),
    glassHoverTint: rgba(glassHoverRgb, isLightWallpaper ? 0.8 : 0.68),
    borderTint: rgba(borderRgb, isLightWallpaper ? 0.85 : 0.26),
    scrimColor: rgbToHex(scrimRgb),
  };
}

/** Extracts a matching glass theme, full UI color tokens, and palette from an image or video frame. */
export function extractWallpaperTheme(source: CanvasImageSource): ExtractedWallpaperTheme {
  const sampleSize = 64;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    const fallbackAccent = '#818cf8';
    return {
      theme: 'obsidian',
      accent: fallbackAccent,
      accentText: '#ffffff',
      palette: [fallbackAccent, '#22d3ee', '#34d399', '#f472b6'],
      wallpaperDim: 24,
      avgLuminance: 60,
      colors: buildWallpaperColorTokens(
        { r: 30, g: 41, b: 59 },
        fallbackAccent,
        '#22d3ee',
        false,
      ),
    };
  }

  ctx.drawImage(source, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const bucketCount = 24;
  const buckets = Array.from({ length: bucketCount }, () => ({
    weight: 0,
    rSum: 0,
    gSum: 0,
    bSum: 0,
  }));

  let lumSum = 0;
  let pixelCount = 0;
  let totalR = 0;
  let totalG = 0;
  let totalB = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const a = data[i + 3] ?? 255;
    if (a < 128) continue;

    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lumSum += lum;
    totalR += r;
    totalG += g;
    totalB += b;
    pixelCount += 1;

    const hsl = rgbToHsl(r, g, b);
    const vibrancy =
      hsl.s > 0.08 && hsl.l > 0.07 && hsl.l < 0.93
        ? hsl.s * (1.15 - Math.abs(hsl.l - 0.48)) + 0.06
        : 0.02;

    const bucketIndex = Math.floor((hsl.h % 360) / (360 / bucketCount));
    const bucket = buckets[bucketIndex];
    if (bucket) {
      bucket.weight += vibrancy;
      bucket.rSum += r * vibrancy;
      bucket.gSum += g * vibrancy;
      bucket.bSum += b * vibrancy;
    }
  }

  const avgLuminance = pixelCount > 0 ? lumSum / pixelCount : 60;
  const avgRgb: Rgb =
    pixelCount > 0
      ? {
          r: Math.round(totalR / pixelCount),
          g: Math.round(totalG / pixelCount),
          b: Math.round(totalB / pixelCount),
        }
      : { r: 24, g: 32, b: 30 };

  const ranked = buckets
    .map((b, idx) => ({ ...b, idx }))
    .filter((b) => b.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  const topCluster = ranked[0];
  const dominantRgb: Rgb = topCluster
    ? {
        r: Math.round(topCluster.rSum / topCluster.weight),
        g: Math.round(topCluster.gSum / topCluster.weight),
        b: Math.round(topCluster.bSum / topCluster.weight),
      }
    : avgRgb;

  const dominantHsl = rgbToHsl(dominantRgb.r, dominantRgb.g, dominantRgb.b);
  const isLightWallpaper = avgLuminance >= 145;

  let theme: ThemeMode = 'obsidian';
  if (isLightWallpaper) {
    theme = 'frosted';
  } else if (dominantHsl.h >= 105 && dominantHsl.h <= 220 && dominantHsl.s >= 0.14) {
    theme = 'aurora';
  }

  const palette: string[] = [];
  for (const cluster of ranked) {
    if (palette.length >= 4) break;
    const rgb: Rgb = {
      r: Math.round(cluster.rSum / cluster.weight),
      g: Math.round(cluster.gSum / cluster.weight),
      b: Math.round(cluster.bSum / cluster.weight),
    };
    const hex = tuneAccentForTheme(rgb, isLightWallpaper);
    if (!palette.includes(hex)) {
      palette.push(hex);
    }
  }
  if (palette.length === 0) {
    palette.push(tuneAccentForTheme(avgRgb, isLightWallpaper));
  }

  const accent = palette[0] ?? '#818cf8';
  const accentSecondary =
    palette[1] ??
    rgbToHex(
      hslToRgb(
        dominantHsl.h + 26,
        clamp(dominantHsl.s * 1.2, 0.35, 0.78),
        isLightWallpaper ? 0.44 : 0.56,
      ),
    );
  const accentText = getContrastText(accent);

  let wallpaperDim = 22;
  if (avgLuminance < 65) wallpaperDim = 12;
  else if (avgLuminance < 115) wallpaperDim = 24;
  else if (avgLuminance < 145) wallpaperDim = 34;
  else wallpaperDim = 8;

  const colors = buildWallpaperColorTokens(
    dominantRgb,
    accent,
    accentSecondary,
    isLightWallpaper,
  );

  return {
    theme,
    accent,
    accentText,
    palette,
    wallpaperDim,
    avgLuminance: Math.round(avgLuminance),
    colors,
  };
}

/** Decodes a wallpaper image URL/object URL and extracts its full theme & color tokens. */
export async function extractThemeFromDataUrl(
  dataUrl: string,
): Promise<ExtractedWallpaperTheme> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode wallpaper image.'));
    el.src = dataUrl;
  });
  return extractWallpaperTheme(img);
}

/** Samples a frame from a video wallpaper Blob and extracts its matching theme & color tokens. */
export async function extractThemeFromVideoBlob(
  blob: Blob,
): Promise<ExtractedWallpaperTheme> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => resolve(), 3000);
      video.onloadeddata = () => {
        window.clearTimeout(timeout);
        if (video.duration && video.duration > 0.4) {
          video.currentTime = Math.min(0.5, video.duration / 3);
        } else {
          resolve();
        }
      };
      video.onseeked = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('Could not decode the selected video file.'));
      };
    });

    return extractWallpaperTheme(video);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Maps UI settings and optional extracted wallpaper color tokens into CSS custom properties. */
export function buildWallpaperCssVars(
  accent: string,
  blurPx: number,
  colors: WallpaperColorTokens | null,
  hasWallpaper: boolean,
  isLightTheme = false,
): Record<string, string> {
  const vars: Record<string, string> = {
    '--accent': accent,
    '--accent-display': getReadableDisplayAccent(accent, isLightTheme),
    '--accent-text': getContrastText(accent),
    '--glass-blur': `${blurPx}px`,
  };

  if (hasWallpaper && colors) {
    vars['--accent-secondary'] = colors.accentSecondary;
    vars['--text'] = colors.textColor;
    vars['--muted'] = colors.mutedColor;
    vars['--glass-bg'] = colors.glassTint;
    vars['--glass-bg-hover'] = colors.glassHoverTint;
    vars['--glass-border'] = colors.borderTint;
  }

  return vars;
}

/** Returns the 6-digit hex text color (without #) for theme-matched SVG icons. */
export function getThemeIconHex(
  theme: ThemeMode,
  colors: WallpaperColorTokens | null,
  hasWallpaper: boolean,
): string {
  if (hasWallpaper && colors?.textColor) {
    return colors.textColor.replace('#', '');
  }
  return theme === 'frosted' ? '0f172a' : 'f8fafc';
}
