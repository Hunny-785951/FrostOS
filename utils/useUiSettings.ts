import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_UI_SETTINGS,
  normalizeUiSettings,
  processWallpaperFile,
  type UiSettings,
  uiSettingsStorage,
  updateUiSettings,
  wallpaperStorage,
  wallpaperVersionStorage,
} from './ui-settings';
import {
  clearWallpaperBlob,
  loadWallpaperBlob,
  saveWallpaperBlob,
  type WallpaperMediaKind,
} from './wallpaper-db';
import { extractThemeFromDataUrl } from './wallpaper-theme';

export interface WallpaperMedia {
  url: string;
  kind: WallpaperMediaKind;
  name: string;
}

/** Subscribes to persisted extension UI settings with live cross-view sync. */
export function useUiSettings() {
  const [settings, setSettings] = useState<UiSettings>(DEFAULT_UI_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const pendingWritesRef = useRef(0);

  useEffect(() => {
    let active = true;
    uiSettingsStorage.getValue().then((initial) => {
      if (active && pendingWritesRef.current === 0) {
        setSettings(normalizeUiSettings(initial));
        setLoaded(true);
      } else if (active) {
        setLoaded(true);
      }
    });

    const unwatch = uiSettingsStorage.watch((next) => {
      if (active && next && pendingWritesRef.current === 0) {
        setSettings(normalizeUiSettings(next));
      }
    });

    return () => {
      active = false;
      unwatch();
    };
  }, []);

  const patchSettings = useCallback(async (patch: Partial<UiSettings>) => {
    pendingWritesRef.current += 1;
    setSettings((prev) => normalizeUiSettings({ ...prev, ...patch }));
    try {
      await updateUiSettings(patch);
    } finally {
      pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
    }
  }, []);

  return { settings, loaded, patchSettings };
}

/** Subscribes to and updates uploaded static or live video wallpapers via IndexedDB + legacy fallback. */
export function useWallpaper() {
  const [wallpaper, setWallpaper] = useState<WallpaperMedia | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  const setResolvedMedia = useCallback((next: WallpaperMedia | null, isObjectUrl: boolean) => {
    if (activeObjectUrlRef.current && activeObjectUrlRef.current !== next?.url) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
    if (isObjectUrl && next) {
      activeObjectUrlRef.current = next.url;
    }
    setWallpaper(next);
  }, []);

  const refreshWallpaper = useCallback(async () => {
    try {
      const record = await loadWallpaperBlob();
      if (record) {
        const objectUrl = URL.createObjectURL(record.blob);
        setResolvedMedia(
          { url: objectUrl, kind: record.kind, name: record.name },
          true,
        );
        return;
      }
    } catch {
      // Fallback cleanly to legacy data URL storage if IndexedDB fails
    }

    const legacyDataUrl = await wallpaperStorage.getValue();
    if (legacyDataUrl) {
      setResolvedMedia(
        { url: legacyDataUrl, kind: 'image', name: 'Saved Wallpaper' },
        false,
      );
    } else {
      setResolvedMedia(null, false);
    }
  }, [setResolvedMedia]);

  useEffect(() => {
    void refreshWallpaper();

    const unwatchVersion = wallpaperVersionStorage.watch(() => {
      void refreshWallpaper();
    });
    const unwatchLegacy = wallpaperStorage.watch(() => {
      void refreshWallpaper();
    });

    return () => {
      unwatchVersion();
      unwatchLegacy();
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
    };
  }, [refreshWallpaper]);

  const uploadWallpaper = useCallback(
    async (file: File) => {
      const { blob, kind, name, extracted } = await processWallpaperFile(file);
      const record = await saveWallpaperBlob(blob, kind, name);
      await wallpaperStorage.setValue(null);
      const objectUrl = URL.createObjectURL(record.blob);
      setResolvedMedia({ url: objectUrl, kind, name }, true);

      await updateUiSettings({
        theme: extracted.theme,
        accent: extracted.accent,
        wallpaperColors: extracted.colors,
        wallpaperPalette: extracted.palette,
        wallpaperDim: extracted.wallpaperDim,
        autoWallpaperTheme: true,
        liveWallpaperPaused: false,
      });
      await wallpaperVersionStorage.setValue(Date.now());
    },
    [setResolvedMedia],
  );

  const syncWallpaperTheme = useCallback(async (mediaUrl: string) => {
    const extracted = await extractThemeFromDataUrl(mediaUrl);
    await updateUiSettings({
      theme: extracted.theme,
      accent: extracted.accent,
      wallpaperColors: extracted.colors,
      wallpaperPalette: extracted.palette,
      wallpaperDim: extracted.wallpaperDim,
      autoWallpaperTheme: true,
    });
  }, []);

  const clearWallpaper = useCallback(async () => {
    await clearWallpaperBlob().catch(() => {});
    await wallpaperStorage.setValue(null);
    setResolvedMedia(null, false);
    await updateUiSettings({
      wallpaperColors: null,
      wallpaperPalette: [],
      liveWallpaperPaused: false,
    });
    await wallpaperVersionStorage.setValue(Date.now());
  }, [setResolvedMedia]);

  return { wallpaper, uploadWallpaper, syncWallpaperTheme, clearWallpaper };
}
