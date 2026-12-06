import { type CSSProperties, useMemo } from 'react';
import { browser } from 'wxt/browser';
import {
  ACCENT_OPTIONS,
  GLASS_OPTIONS,
  THEME_OPTIONS,
} from '@/utils/ui-settings';
import { buildWallpaperCssVars } from '@/utils/wallpaper-theme';
import { useUiSettings, useWallpaper } from '@/utils/useUiSettings';

export default function App() {
  const { settings, patchSettings } = useUiSettings();
  const { wallpaper } = useWallpaper();

  const blurPx = useMemo(
    () => GLASS_OPTIONS.find((g) => g.id === settings.glassStrength)?.blurPx ?? 22,
    [settings.glassStrength],
  );

  const stageStyle = useMemo(
    () =>
      buildWallpaperCssVars(
        settings.accent,
        blurPx,
        settings.wallpaperColors,
        Boolean(wallpaper),
        settings.theme === 'frosted',
      ) as CSSProperties,
    [settings.accent, blurPx, settings.wallpaperColors, wallpaper, settings.theme],
  );

  const swatches =
    settings.wallpaperPalette.length > 0
      ? settings.wallpaperPalette
      : ACCENT_OPTIONS.map((o) => o.value);

  const handleOpenPreview = async () => {
    const url = browser.runtime.getURL('/newtab.html');
    await browser.tabs.create({ url });
    window.close();
  };

  return (
    <div
      className="popup-stage"
      data-theme={settings.theme}
      style={stageStyle}
    >
      <div className="popup-orb popup-orb-1" aria-hidden="true" />
      <div className="popup-orb popup-orb-2" aria-hidden="true" />

      <div className="popup-content">
        <header className="popup-header">
          <div className="popup-brand">
            <img className="popup-logo" src="/logo.svg" alt="FrostOS logo" />
            <h1 className="popup-title">FrostOS</h1>
          </div>
          <span className="popup-pill">
            <span className="pill-dot" />
            Glass OS
          </span>
        </header>

        <section className="glass-card">
          <span className="card-label">Atmosphere</span>
          <div className="seg-grid">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`glass-opt ${settings.theme === option.id ? 'active' : ''}`}
                onClick={() => void patchSettings({ theme: option.id })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card">
          <span className="card-label">Glass Frost</span>
          <div className="seg-grid">
            {GLASS_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`glass-opt ${settings.glassStrength === option.id ? 'active' : ''}`}
                onClick={() => void patchSettings({ glassStrength: option.id })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card">
          <span className="card-label">
            {settings.wallpaperPalette.length > 0
              ? 'Wallpaper Palette (Auto)'
              : 'Accent Glow'}
          </span>
          <div className="accent-row">
            {swatches.map((hex) => (
              <button
                key={hex}
                type="button"
                title={hex}
                aria-label={`Select color ${hex}`}
                className={`swatch ${settings.accent.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`}
                style={{ backgroundColor: hex }}
                onClick={() => void patchSettings({ accent: hex })}
              />
            ))}
          </div>
        </section>

        <section className="glass-card">
          <label className="toggle-row">
            <span>Show Hero Clock</span>
            <input
              type="checkbox"
              checked={settings.showClock}
              onChange={(e) => void patchSettings({ showClock: e.target.checked })}
            />
          </label>
        </section>

        <button className="launch-btn" type="button" onClick={() => void handleOpenPreview()}>
          Open Glass Preview Tab
        </button>
      </div>
    </div>
  );
}
