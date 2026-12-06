import { storage } from 'wxt/utils/storage';
import { type WallpaperMediaKind } from './wallpaper-db';
import {
  extractThemeFromVideoBlob,
  extractWallpaperTheme,
  type ExtractedWallpaperTheme,
  type WallpaperColorTokens,
} from './wallpaper-theme';

export type ThemeMode = 'obsidian' | 'aurora' | 'frosted';
export type GlassStrength = 'subtle' | 'frosted' | 'crystal';
export type SearchEngineId =
  | 'google'
  | 'ddg'
  | 'brave'
  | 'github'
  | 'youtube'
  | 'wikipedia';
export type LiveSceneId = 'none' | 'aurora-wave' | 'starfield' | 'bokeh';
export type ClockStyleId =
  | 'bold'
  | 'minimal'
  | 'nothing'
  | 'oneui'
  | 'ios'
  | 'pixel'
  | 'hyperos'
  | 'stacked'
  | 'flip'
  | 'neon'
  | 'analog'
  | 'serif';

export interface QuickLink {
  id: string;
  label: string;
  url: string;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface UiSettings {
  userName: string;
  theme: ThemeMode;
  accent: string;
  glassStrength: GlassStrength;
  searchEngine: SearchEngineId;
  clockStyle: ClockStyleId;
  showClock: boolean;
  wallpaperDim: number;
  liveScene: LiveSceneId;
  liveWallpaperPaused: boolean;
  autoWallpaperTheme: boolean;
  wallpaperColors: WallpaperColorTokens | null;
  wallpaperPalette: string[];
  notes: string;
  links: QuickLink[];
  todos: TodoItem[];
}

export const THEME_OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: 'obsidian', label: 'Obsidian' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'frosted', label: 'Frosted' },
];

export const GLASS_OPTIONS: Array<{ id: GlassStrength; label: string; blurPx: number }> = [
  { id: 'subtle', label: 'Soft', blurPx: 10 },
  { id: 'frosted', label: 'Frosted', blurPx: 22 },
  { id: 'crystal', label: 'Crystal', blurPx: 34 },
];

export const LIVE_SCENE_OPTIONS: Array<{ id: LiveSceneId; label: string }> = [
  { id: 'none', label: 'Static' },
  { id: 'aurora-wave', label: 'Aurora Wave' },
  { id: 'starfield', label: 'Starfield' },
  { id: 'bokeh', label: 'Bokeh' },
];

export const CLOCK_STYLES: Array<{ id: ClockStyleId; label: string }> = [
  { id: 'bold', label: 'Modern Bold' },
  { id: 'minimal', label: 'Minimal Thin' },
  { id: 'nothing', label: 'Nothing OS' },
  { id: 'oneui', label: 'One UI 7' },
  { id: 'ios', label: 'iOS Lock' },
  { id: 'pixel', label: 'Material You' },
  { id: 'hyperos', label: 'HyperOS' },
  { id: 'stacked', label: 'Stacked' },
  { id: 'flip', label: 'Glass Flip' },
  { id: 'neon', label: 'Luminous' },
  { id: 'analog', label: 'Analog' },
  { id: 'serif', label: 'Editorial Serif' },
];

export const DEFAULT_SEARCH_ENGINE = {
  id: 'google' as SearchEngineId,
  label: 'Google',
  short: 'G',
  buildUrl: (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
};

export const SEARCH_ENGINES: Array<{
  id: SearchEngineId;
  label: string;
  short: string;
  buildUrl: (query: string) => string;
}> = [
  DEFAULT_SEARCH_ENGINE,
  {
    id: 'ddg',
    label: 'DuckDuckGo',
    short: 'DDG',
    buildUrl: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'brave',
    label: 'Brave',
    short: 'Brave',
    buildUrl: (q) => `https://search.brave.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'github',
    label: 'GitHub',
    short: 'GH',
    buildUrl: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    short: 'YT',
    buildUrl: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  },
  {
    id: 'wikipedia',
    label: 'Wikipedia',
    short: 'Wiki',
    buildUrl: (q) => `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  },
];

/** Returns the matching search engine definition, falling back to Google. */
export function getSearchEngine(id: SearchEngineId) {
  return SEARCH_ENGINES.find((e) => e.id === id) ?? DEFAULT_SEARCH_ENGINE;
}

export const ACCENT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '#818cf8', label: 'Iris' },
  { value: '#22d3ee', label: 'Cyan' },
  { value: '#34d399', label: 'Mint' },
  { value: '#fbbf24', label: 'Amber' },
  { value: '#f472b6', label: 'Rose' },
];

export const DEFAULT_UI_SETTINGS: UiSettings = {
  userName: 'Friend',
  theme: 'obsidian',
  accent: '#818cf8',
  glassStrength: 'frosted',
  searchEngine: 'google',
  clockStyle: 'bold',
  showClock: true,
  wallpaperDim: 24,
  liveScene: 'none',
  liveWallpaperPaused: false,
  autoWallpaperTheme: true,
  wallpaperColors: null,
  wallpaperPalette: [],
  notes: 'Glassmorphism workspace active.\nChanges here sync live with your toolbar popup.',
  links: [
    { id: 'wxt', label: 'WXT Docs', url: 'https://wxt.dev' },
    { id: 'github', label: 'GitHub', url: 'https://github.com' },
    { id: 'mdn', label: 'MDN Docs', url: 'https://developer.mozilla.org' },
    { id: 'chrome', label: 'Extensions API', url: 'https://developer.chrome.com/docs/extensions' },
    { id: 'youtube', label: 'YouTube', url: 'https://youtube.com' },
    { id: 'figma', label: 'Figma', url: 'https://figma.com' },
  ],
  todos: [
    { id: 't1', text: 'Customize Glassmorphism theme & accent', done: true },
    { id: 't2', text: 'Pin favorite websites to Launchpad', done: false },
    { id: 't3', text: 'Review browser bookmarks from left rail', done: false },
  ],
};

const LEGACY_THEME_MAP: Record<string, ThemeMode> = {
  midnight: 'obsidian',
  paper: 'frosted',
  obsidian: 'obsidian',
  aurora: 'aurora',
  frosted: 'frosted',
};

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

/** Normalizes persisted settings against defaults and legacy theme IDs. */
export function normalizeUiSettings(raw: Partial<UiSettings> | null | undefined): UiSettings {
  const merged = { ...DEFAULT_UI_SETTINGS, ...(raw ?? {}) };
  const mappedTheme = LEGACY_THEME_MAP[String(merged.theme)] ?? DEFAULT_UI_SETTINGS.theme;
  const validAccent =
    typeof merged.accent === 'string' && HEX_COLOR_RE.test(merged.accent.trim())
      ? merged.accent.trim()
      : DEFAULT_UI_SETTINGS.accent;
  const validGlass = GLASS_OPTIONS.some((g) => g.id === merged.glassStrength)
    ? merged.glassStrength
    : DEFAULT_UI_SETTINGS.glassStrength;
  const validEngine = SEARCH_ENGINES.some((e) => e.id === merged.searchEngine)
    ? merged.searchEngine
    : DEFAULT_UI_SETTINGS.searchEngine;
  const validClockStyle = CLOCK_STYLES.some((c) => c.id === merged.clockStyle)
    ? merged.clockStyle
    : DEFAULT_UI_SETTINGS.clockStyle;
  const validLiveScene = LIVE_SCENE_OPTIONS.some((s) => s.id === merged.liveScene)
    ? merged.liveScene
    : DEFAULT_UI_SETTINGS.liveScene;

  const validLinks = Array.isArray(merged.links)
    ? merged.links.filter(
        (item): item is QuickLink =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.label === 'string' &&
          typeof item.url === 'string' &&
          item.url.trim().length > 0,
      )
    : DEFAULT_UI_SETTINGS.links;

  const validTodos = Array.isArray(merged.todos)
    ? merged.todos.filter(
        (item): item is TodoItem =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.text === 'string' &&
          typeof item.done === 'boolean',
      )
    : DEFAULT_UI_SETTINGS.todos;

  return {
    ...merged,
    userName:
      typeof merged.userName === 'string' && merged.userName.trim()
        ? merged.userName.trim()
        : DEFAULT_UI_SETTINGS.userName,
    theme: mappedTheme,
    accent: validAccent,
    glassStrength: validGlass,
    searchEngine: validEngine,
    clockStyle: validClockStyle,
    liveScene: validLiveScene,
    liveWallpaperPaused: Boolean(merged.liveWallpaperPaused),
    notes: typeof merged.notes === 'string' ? merged.notes : DEFAULT_UI_SETTINGS.notes,
    wallpaperDim:
      typeof merged.wallpaperDim === 'number' && Number.isFinite(merged.wallpaperDim)
        ? Math.min(75, Math.max(0, merged.wallpaperDim))
        : DEFAULT_UI_SETTINGS.wallpaperDim,
    autoWallpaperTheme:
      typeof merged.autoWallpaperTheme === 'boolean'
        ? merged.autoWallpaperTheme
        : DEFAULT_UI_SETTINGS.autoWallpaperTheme,
    wallpaperColors:
      merged.wallpaperColors &&
      typeof merged.wallpaperColors === 'object' &&
      typeof merged.wallpaperColors.textColor === 'string'
        ? merged.wallpaperColors
        : null,
    wallpaperPalette: Array.isArray(merged.wallpaperPalette)
      ? merged.wallpaperPalette.filter((c): c is string => typeof c === 'string' && HEX_COLOR_RE.test(c))
      : [],
    links: validLinks,
    todos: validTodos,
  };
}

export const uiSettingsStorage = storage.defineItem<UiSettings>('local:uiSettings', {
  fallback: DEFAULT_UI_SETTINGS,
});

export const wallpaperStorage = storage.defineItem<string | null>('local:customWallpaper', {
  fallback: null,
});

export const wallpaperVersionStorage = storage.defineItem<number>('local:wallpaperVersion', {
  fallback: 0,
});

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)$/i;

/** Processes an uploaded image, GIF, or live video (MP4/WebM) and extracts matching theme colors. */
export async function processWallpaperFile(file: File): Promise<{
  blob: Blob;
  kind: WallpaperMediaKind;
  name: string;
  extracted: ExtractedWallpaperTheme;
}> {
  const isVideo = file.type.startsWith('video/') || VIDEO_EXT_RE.test(file.name);
  const isImage = file.type.startsWith('image/');

  if (!isVideo && !isImage) {
    throw new Error('Please choose an image (PNG, JPG, WebP, GIF) or video (MP4, WebM).');
  }

  if (isVideo) {
    const extracted = await extractThemeFromVideoBlob(file);
    return {
      blob: file,
      kind: 'video',
      name: file.name,
      extracted,
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image.'));
      el.src = objectUrl;
    });

    const extracted = extractWallpaperTheme(img);

    // Keep animated GIFs and reasonable images as-is without losing animation frames
    if (file.size <= 2_500_000 || file.type === 'image/gif' || file.type === 'image/webp') {
      return { blob: file, kind: 'image', name: file.name, extracted };
    }

    const maxWidth = 2560;
    const maxHeight = 1440;
    const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { blob: file, kind: 'image', name: file.name, extracted };
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const compressed = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.9),
    );
    return {
      blob: compressed ?? file,
      kind: 'image',
      name: file.name,
      extracted,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

let settingsWriteQueue: Promise<UiSettings> = Promise.resolve(DEFAULT_UI_SETTINGS);

/** Updates a subset of UI settings in extension local storage via a serialized write queue. */
export function updateUiSettings(patch: Partial<UiSettings>): Promise<UiSettings> {
  const queued = settingsWriteQueue
    .catch(() => DEFAULT_UI_SETTINGS)
    .then(async () => {
      const current = normalizeUiSettings(await uiSettingsStorage.getValue());
      const next = normalizeUiSettings({ ...current, ...patch });
      await uiSettingsStorage.setValue(next);
      return next;
    });
  settingsWriteQueue = queued;
  return queued;
}
