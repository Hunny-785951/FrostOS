import {
  type CSSProperties,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getSearchEngine,
  GLASS_OPTIONS,
} from '@/utils/ui-settings';
import {
  buildWallpaperCssVars,
  getThemeIconHex,
} from '@/utils/wallpaper-theme';
import { useUiSettings, useWallpaper } from '@/utils/useUiSettings';
import { AiAgentsMenu } from './components/AiAgentsMenu';
import { ClockDisplay } from './components/ClockDisplay';
import { DevFocusHud } from './components/DevFocusHud';
import { LeftRailDrawer } from './components/LeftRailDrawer';
import { LiveSceneCanvas } from './components/LiveSceneCanvas';
import { SearchEngineDropdown } from './components/SearchEngineDropdown';
import { SiteIconTile } from './components/SiteIconTile';

function formatClock(now: Date): { time: string; date: string; greeting: string } {
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return {
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: now.toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }),
    greeting,
  };
}

function resolveTarget(raw: string, buildSearchUrl: (q: string) => string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^localhost(:[0-9]+)?([/?#].*)?$/i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:[0-9]+)?([/?#].*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return buildSearchUrl(trimmed);
}

function sanitizeQuickLinkUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export default function App() {
  const { settings, loaded, patchSettings } = useUiSettings();
  const { wallpaper, uploadWallpaper, syncWallpaperTheme, clearWallpaper } = useWallpaper();
  const [now, setNow] = useState(() => new Date());
  const [query, setQuery] = useState('');
  const [showAddLink, setShowAddLink] = useState(false);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [scrambleState, setScrambleState] = useState<{
    chars: string[];
    resolvedCount: number;
  }>({ chars: [], resolvedCount: 0 });
  const [scrambleTrigger, setScrambleTrigger] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const launchpadScrollRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const wallpaperVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddLink) {
          e.preventDefault();
          setShowAddLink(false);
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      const inField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (e.key === '/' && !inField) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAddLink]);

  useEffect(() => {
    if (loaded && wallpaper?.kind === 'image' && !settings.wallpaperColors) {
      void syncWallpaperTheme(wallpaper.url).catch(() => {});
    }
  }, [loaded, wallpaper, settings.wallpaperColors, syncWallpaperTheme]);

  useEffect(() => {
    const video = wallpaperVideoRef.current;
    if (!video || wallpaper?.kind !== 'video') return;
    if (settings.liveWallpaperPaused) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }, [wallpaper, settings.liveWallpaperPaused]);

  const blurPx = useMemo(
    () => GLASS_OPTIONS.find((g) => g.id === settings.glassStrength)?.blurPx ?? 22,
    [settings.glassStrength],
  );

  const activeEngine = useMemo(
    () => getSearchEngine(settings.searchEngine),
    [settings.searchEngine],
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

  const clock = formatClock(now);
  const iconThemeHex = getThemeIconHex(
    settings.theme,
    settings.wallpaperColors,
    Boolean(wallpaper),
  );

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    window.location.href = resolveTarget(query, activeEngine.buildUrl);
  };

  const handleAddLink = (e: FormEvent) => {
    e.preventDefault();
    const label = linkLabel.trim();
    const url = sanitizeQuickLinkUrl(linkUrl);
    if (!label || !url) return;
    void patchSettings({
      links: [...settings.links, { id: `${Date.now()}`, label, url }],
    });
    setLinkLabel('');
    setLinkUrl('');
    setShowAddLink(false);
  };

  const handleRemoveLink = (id: string) => {
    void patchSettings({
      links: settings.links.filter((item) => item.id !== id),
    });
  };

  const fullGreeting = `Welcome, ${settings.userName}`;
  const prefixLength = 'Welcome, '.length;

  useEffect(() => {
    if (editingName) return;

    const targetLen = fullGreeting.length;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=-_<>[]/';
    let progress = 0;
    let loopTimeoutId: number | undefined;

    const buildFrame = (resolvedCount: number): string[] =>
      Array.from({ length: targetLen }, (_, idx) => {
        const targetChar = fullGreeting[idx] ?? '';
        if (idx < resolvedCount || targetChar === ' ') {
          return targetChar;
        }
        const randIndex = Math.floor(Math.random() * glyphs.length);
        return glyphs[randIndex] ?? '#';
      });

    setScrambleState({ chars: buildFrame(0), resolvedCount: 0 });

    const intervalId = window.setInterval(() => {
      progress += 0.45;
      const resolvedCount = Math.min(targetLen, Math.floor(progress));
      setScrambleState({
        chars: buildFrame(resolvedCount),
        resolvedCount,
      });

      if (resolvedCount >= targetLen) {
        window.clearInterval(intervalId);
        loopTimeoutId = window.setTimeout(() => {
          setScrambleTrigger((n) => n + 1);
        }, 3800);
      }
    }, 38);

    return () => {
      window.clearInterval(intervalId);
      if (loopTimeoutId !== undefined) {
        window.clearTimeout(loopTimeoutId);
      }
    };
  }, [editingName, fullGreeting, scrambleTrigger]);

  const startEditingName = () => {
    setNameDraft(settings.userName);
    setEditingName(true);
    window.setTimeout(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }, 0);
  };

  const commitNameEdit = () => {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== settings.userName) {
      void patchSettings({ userName: trimmed });
      setScrambleTrigger((n) => n + 1);
    }
    setEditingName(false);
  };

  const displayChars =
    scrambleState.chars.length === fullGreeting.length
      ? scrambleState.chars
      : Array.from(fullGreeting);

  return (
    <div
      className={`glass-stage ${wallpaper ? 'has-wallpaper' : ''}`}
      data-theme={settings.theme}
      style={stageStyle}
    >
      <div className="ambient-layer" aria-hidden="true">
        {wallpaper ? (
          <>
            {wallpaper.kind === 'video' ? (
              <video
                ref={wallpaperVideoRef}
                className="custom-wallpaper"
                src={wallpaper.url}
                autoPlay={!settings.liveWallpaperPaused}
                loop
                muted
                playsInline
              />
            ) : (
              <img
                className="custom-wallpaper"
                src={wallpaper.url}
                alt=""
              />
            )}
            <div
              className="wallpaper-scrim"
              style={{
                opacity: settings.wallpaperDim / 100,
                backgroundColor: settings.wallpaperColors?.scrimColor ?? '#020617',
              }}
            />
          </>
        ) : (
          <>
            <div className="orb orb-1" />
            <div className="orb orb-2" />
            <div className="orb orb-3" />
            <div className="ambient-grid" />
          </>
        )}
        <LiveSceneCanvas
          scene={settings.liveScene}
          accent={settings.accent}
          secondary={settings.wallpaperColors?.accentSecondary ?? '#22d3ee'}
          paused={settings.liveWallpaperPaused}
        />
      </div>

      <DevFocusHud />

      <div className="welcome-corner-pill">
        {editingName ? (
          <>
            <span className="welcome-prefix">Welcome,</span>
            <input
              ref={nameInputRef}
              className="welcome-name-input"
              type="text"
              maxLength={28}
              value={nameDraft}
              aria-label="Edit display name"
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitNameEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitNameEdit();
                } else if (e.key === 'Escape') {
                  e.stopPropagation();
                  setEditingName(false);
                }
              }}
            />
          </>
        ) : (
          <button
            type="button"
            className="welcome-name-btn"
            title="Click to edit your name"
            aria-label={fullGreeting}
            onClick={startEditingName}
            onMouseEnter={() => {
              if (scrambleState.resolvedCount >= fullGreeting.length) {
                setScrambleTrigger((n) => n + 1);
              }
            }}
          >
            <span className="welcome-typed-text" aria-hidden="true">
              <span className="welcome-prefix">
                {displayChars.slice(0, prefixLength).map((ch, idx) => (
                  <span
                    key={idx}
                    className={
                      idx >= scrambleState.resolvedCount && ch !== ' '
                        ? 'welcome-scramble-char is-scrambling'
                        : 'welcome-scramble-char'
                    }
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <span className="welcome-name-text">
                {displayChars.slice(prefixLength).map((ch, relIdx) => {
                  const idx = prefixLength + relIdx;
                  return (
                    <span
                      key={idx}
                      className={
                        idx >= scrambleState.resolvedCount && ch !== ' '
                          ? 'welcome-scramble-char is-scrambling'
                          : 'welcome-scramble-char'
                      }
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            </span>
            <svg
              className="welcome-edit-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
        )}
      </div>

      <LeftRailDrawer
        settings={settings}
        patchSettings={patchSettings}
        now={now}
        wallpaper={wallpaper}
        onUploadWallpaper={uploadWallpaper}
        onClearWallpaper={clearWallpaper}
      />

      <div className="content-layer">
        <section className="hero-zone">
          {settings.showClock && (
            <ClockDisplay
              styleId={settings.clockStyle}
              now={now}
              greeting={clock.greeting}
              dateLabel={clock.date}
              variant="hero"
            />
          )}

          <form className="omni-bar glass-pane" onSubmit={handleSearch}>
            <SearchEngineDropdown
              value={settings.searchEngine}
              onChange={(next) => void patchSettings({ searchEngine: next })}
            />

            <input
              ref={searchInputRef}
              className="omni-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${activeEngine.label} or enter a URL...`}
              autoFocus
            />
            <span className="kbd-hint">/</span>
            <button className="glow-btn" type="submit">
              Go
            </button>
          </form>
        </section>

        <nav className="launchpad-dock-wrap" aria-label="Launchpad dock">
          <div className="launchpad-dock glass-pane">
            {hoveredLabel && !showAddLink && (
              <div className="dock-hover-label glass-pane">{hoveredLabel}</div>
            )}

            {showAddLink && (
              <form className="dock-add-popover glass-pane" onSubmit={handleAddLink}>
                <input
                  className="glass-input"
                  type="text"
                  placeholder="Site name"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  autoFocus
                />
                <input
                  className="glass-input"
                  type="text"
                  placeholder="URL (e.g. notion.so)"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                />
                <button className="glow-btn" type="submit" style={{ padding: '7px 14px' }}>
                  Pin
                </button>
              </form>
            )}

            <div
              ref={launchpadScrollRef}
              className="launchpad-scroll"
              role="list"
              aria-label="Pinned shortcuts"
              onWheel={(e) => {
                const el = launchpadScrollRef.current;
                if (!el) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  el.scrollLeft += e.deltaY;
                }
              }}
            >
              {settings.links.map((link) => (
                <div
                  key={link.id}
                  className="launchpad-item"
                  role="listitem"
                  onMouseEnter={() => setHoveredLabel(link.label)}
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  <a
                    className="launchpad-icon-btn"
                    href={link.url}
                    aria-label={link.label}
                  >
                    <SiteIconTile
                      label={link.label}
                      url={link.url}
                      themeHex={iconThemeHex}
                    />
                  </a>
                  <button
                    type="button"
                    className="launchpad-remove"
                    title={`Remove ${link.label}`}
                    aria-label={`Remove ${link.label}`}
                    onClick={() => handleRemoveLink(link.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <span className="dock-divider" />

            <button
              type="button"
              className={`launchpad-add-btn ${showAddLink ? 'active' : ''}`}
              title={showAddLink ? 'Close' : 'Pin website'}
              aria-label={showAddLink ? 'Close add site form' : 'Pin website'}
              onMouseEnter={() => setHoveredLabel(showAddLink ? 'Close' : 'Pin Site')}
              onMouseLeave={() => setHoveredLabel(null)}
              onClick={() => setShowAddLink((v) => !v)}
            >
              {showAddLink ? '×' : '+'}
            </button>
          </div>
        </nav>

        <AiAgentsMenu />
      </div>
    </div>
  );
}
