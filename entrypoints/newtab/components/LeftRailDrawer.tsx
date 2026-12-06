import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { browser, type Browser } from 'wxt/browser';
import {
  ACCENT_OPTIONS,
  CLOCK_STYLES,
  DEFAULT_UI_SETTINGS,
  GLASS_OPTIONS,
  LIVE_SCENE_OPTIONS,
  SEARCH_ENGINES,
  THEME_OPTIONS,
  type UiSettings,
} from '@/utils/ui-settings';
import { type WallpaperMedia } from '@/utils/useUiSettings';
import { getThemeIconHex } from '@/utils/wallpaper-theme';
import { ClockDisplay } from './ClockDisplay';
import { SiteIconTile } from './SiteIconTile';

export type RailToolId = 'bookmarks' | 'appearance' | 'settings' | 'notebook' | 'todo';

interface BookmarkEntry {
  id: string;
  title: string;
  url: string;
  folder: string;
}

interface LeftRailDrawerProps {
  settings: UiSettings;
  patchSettings: (patch: Partial<UiSettings>) => Promise<void>;
  now: Date;
  wallpaper: WallpaperMedia | null;
  onUploadWallpaper: (file: File) => Promise<void>;
  onClearWallpaper: () => Promise<void>;
}

const RAIL_ITEMS: Array<{ id: RailToolId; label: string; icon: ReactNode }> = [
  {
    id: 'bookmarks',
    label: 'Bookmarks',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: 'appearance',
    label: 'Appearance',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.43-.18-.83-.44-1.12-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.51 5.56-5.56C22 6.01 17.52 2 12 2z" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Setting',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
  {
    id: 'notebook',
    label: 'NoteBook',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <line x1="8" y1="7" x2="16" y2="7" />
        <line x1="8" y1="11" x2="14" y2="11" />
      </svg>
    ),
  },
  {
    id: 'todo',
    label: 'To Do List',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
];

function flattenBookmarks(
  nodes: Browser.bookmarks.BookmarkTreeNode[],
  folderName = 'Bookmarks',
): BookmarkEntry[] {
  const results: BookmarkEntry[] = [];
  for (const node of nodes) {
    if (node.url) {
      results.push({
        id: node.id,
        title: node.title || node.url,
        url: node.url,
        folder: folderName,
      });
    }
    if (node.children?.length) {
      results.push(...flattenBookmarks(node.children, node.title || folderName));
    }
  }
  return results;
}

/** Floating left-center glass icon toolbar and expandable tool drawer. */
export function LeftRailDrawer({
  settings,
  patchSettings,
  now,
  wallpaper,
  onUploadWallpaper,
  onClearWallpaper,
}: LeftRailDrawerProps) {
  const [activeTool, setActiveTool] = useState<RailToolId | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [bookmarkQuery, setBookmarkQuery] = useState('');
  const [todoInput, setTodoInput] = useState('');
  const [copiedNote, setCopiedNote] = useState(false);
  const [wallpaperBusy, setWallpaperBusy] = useState(false);
  const [wallpaperError, setWallpaperError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbVideoRef = useRef<HTMLVideoElement>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeTool) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        setActiveTool(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTool]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const video = thumbVideoRef.current;
    if (!video || wallpaper?.kind !== 'video') return;
    if (settings.liveWallpaperPaused) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }, [wallpaper, activeTool, settings.liveWallpaperPaused]);

  useEffect(() => {
    if (activeTool !== 'bookmarks') return;
    browser.bookmarks
      ?.getTree()
      .then((tree) => setBookmarks(flattenBookmarks(tree)))
      .catch(() => setBookmarks([]));
  }, [activeTool]);

  const filteredBookmarks = useMemo(() => {
    const q = bookmarkQuery.trim().toLowerCase();
    const list = q
      ? bookmarks.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.url.toLowerCase().includes(q) ||
            b.folder.toLowerCase().includes(q),
        )
      : bookmarks;
    return list.slice(0, 30);
  }, [bookmarks, bookmarkQuery]);

  const handleToggleTool = (id: RailToolId) => {
    setActiveTool((current) => (current === id ? null : id));
  };

  const handleAddTodo = (e: FormEvent) => {
    e.preventDefault();
    const text = todoInput.trim();
    if (!text) return;
    void patchSettings({
      todos: [
        { id: `${Date.now()}`, text, done: false },
        ...settings.todos,
      ],
    });
    setTodoInput('');
  };

  const handleToggleTodo = (id: string) => {
    void patchSettings({
      todos: settings.todos.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    });
  };

  const handleDeleteTodo = (id: string) => {
    void patchSettings({
      todos: settings.todos.filter((item) => item.id !== id),
    });
  };

  const handleCopyNotes = async () => {
    try {
      await navigator.clipboard.writeText(settings.notes);
      setCopiedNote(true);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setCopiedNote(false);
        copiedTimerRef.current = null;
      }, 1500);
    } catch {
      setCopiedNote(false);
    }
  };

  const handleBookmarkClick = (e: MouseEvent<HTMLAnchorElement>, url: string) => {
    if (/^(chrome|edge|about|chrome-extension):/i.test(url)) {
      e.preventDefault();
      void browser.tabs?.update({ url }).catch(() => {});
    }
  };

  const handleWallpaperFile = async (file: File | undefined) => {
    if (!file) return;
    setWallpaperError(null);
    setWallpaperBusy(true);
    try {
      await onUploadWallpaper(file);
    } catch (err) {
      setWallpaperError(
        err instanceof Error ? err.message : 'Failed to load wallpaper image.',
      );
    } finally {
      setWallpaperBusy(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    void handleWallpaperFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    void handleWallpaperFile(e.dataTransfer.files?.[0]);
  };

  const manifest = browser.runtime.getManifest();
  const activeMeta = RAIL_ITEMS.find((item) => item.id === activeTool);
  const iconThemeHex = getThemeIconHex(
    settings.theme,
    settings.wallpaperColors,
    Boolean(wallpaper),
  );

  return (
    <>
      <nav className="left-rail glass-pane" aria-label="Workspace toolbar">
        {RAIL_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rail-btn ${activeTool === item.id ? 'active' : ''}`}
            aria-label={item.label}
            aria-pressed={activeTool === item.id}
            onClick={() => handleToggleTool(item.id)}
          >
            <span className="rail-icon">{item.icon}</span>
            <span className="rail-tooltip glass-pane">{item.label}</span>
          </button>
        ))}
      </nav>

      {activeTool && activeMeta && (
        <aside className="rail-drawer glass-pane" aria-label={activeMeta.label}>
          <div className="drawer-header">
            <div className="drawer-title-wrap">
              <span className="drawer-icon">{activeMeta.icon}</span>
              <h2 className="drawer-title">{activeMeta.label}</h2>
            </div>
            <button
              type="button"
              className="ghost-btn"
              aria-label="Close panel"
              onClick={() => setActiveTool(null)}
            >
              ×
            </button>
          </div>

          <div className="drawer-body">
            {activeTool === 'bookmarks' && (
              <>
                <input
                  className="glass-input"
                  type="text"
                  placeholder="Filter browser bookmarks..."
                  value={bookmarkQuery}
                  onChange={(e) => setBookmarkQuery(e.target.value)}
                />
                <div className="drawer-list">
                    {filteredBookmarks.length > 0 ? (
                    filteredBookmarks.map((bm) => (
                      <a
                        key={bm.id}
                        className="drawer-row-link"
                        href={bm.url}
                        onClick={(e) => handleBookmarkClick(e, bm.url)}
                      >
                        <span className="bm-row-main">
                          <span className="bm-icon-slot">
                            <SiteIconTile
                              label={bm.title}
                              url={bm.url}
                              themeHex={iconThemeHex}
                            />
                          </span>
                          <span className="bm-title">{bm.title}</span>
                        </span>
                        <span className="bm-folder">{bm.folder}</span>
                      </a>
                    ))
                  ) : (
                    <div className="drawer-empty">
                      <p>No browser bookmarks found yet.</p>
                      <p className="muted-sub">Showing your pinned Launchpad sites:</p>
                      {settings.links.map((link) => (
                        <a key={link.id} className="drawer-row-link" href={link.url}>
                          <span className="bm-row-main">
                            <span className="bm-icon-slot">
                              <SiteIconTile
                              label={link.label}
                              url={link.url}
                              themeHex={iconThemeHex}
                            />
                            </span>
                            <span className="bm-title">{link.label}</span>
                          </span>
                          <span className="bm-folder">Pinned</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTool === 'appearance' && (
              <div className="drawer-stack">
                <div className="drawer-group">
                  <div className="card-head">
                    <span className="card-kicker">
                      {wallpaper ? 'Matched Theme (Auto)' : 'Atmosphere'}
                    </span>
                    {wallpaper && <span className="auto-chip">Synced</span>}
                  </div>
                  <div className="drawer-seg-grid">
                    {THEME_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`seg-btn ${settings.theme === opt.id ? 'active' : ''}`}
                        onClick={() => void patchSettings({ theme: opt.id })}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="drawer-group">
                  <span className="card-kicker">Glass Frost</span>
                  <div className="drawer-seg-grid">
                    {GLASS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`seg-btn ${settings.glassStrength === opt.id ? 'active' : ''}`}
                        onClick={() => void patchSettings({ glassStrength: opt.id })}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="drawer-group">
                  <div className="card-head">
                    <span className="card-kicker">
                      {wallpaper && settings.wallpaperPalette.length > 0
                        ? 'Wallpaper Palette'
                        : 'Accent Glow'}
                    </span>
                    {wallpaper && (
                      <span className="muted-sub">Auto-extracted</span>
                    )}
                  </div>
                  <div className="accent-strip" style={{ justifyContent: 'space-between' }}>
                    {(wallpaper && settings.wallpaperPalette.length > 0
                      ? settings.wallpaperPalette
                      : ACCENT_OPTIONS.map((opt) => opt.value)
                    ).map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        className={`accent-orb ${settings.accent.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`}
                        style={{ backgroundColor: hex }}
                        onClick={() => void patchSettings({ accent: hex })}
                      />
                    ))}
                  </div>
                </div>

                <div className="drawer-group">
                  <div className="card-head">
                    <span className="card-kicker">Clock Styles</span>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() =>
                        void patchSettings({ showClock: !settings.showClock })
                      }
                    >
                      {settings.showClock ? 'Visible' : 'Hidden'}
                    </button>
                  </div>
                  <div className="clock-preview-grid">
                    {CLOCK_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`clock-preview-card ${settings.clockStyle === opt.id ? 'active' : ''}`}
                        onClick={() =>
                          void patchSettings({
                            clockStyle: opt.id,
                            showClock: true,
                          })
                        }
                      >
                        <div className="clock-preview-stage">
                          <ClockDisplay styleId={opt.id} now={now} variant="preview" />
                        </div>
                        <span className="clock-preview-label">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="drawer-group">
                  <div className="card-head">
                    <span className="card-kicker">Wallpaper & Live Motion</span>
                    {(wallpaper?.kind === 'video' || settings.liveScene !== 'none') && (
                      <button
                        type="button"
                        className="ghost-btn"
                        onClick={() =>
                          void patchSettings({
                            liveWallpaperPaused: !settings.liveWallpaperPaused,
                          })
                        }
                      >
                        {settings.liveWallpaperPaused ? 'Play' : 'Pause'}
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime,.mp4,.webm,.gif,.webp"
                    hidden
                    onChange={handleFileChange}
                  />

                  <div
                    className={`wallpaper-dropzone ${dragOver ? 'drag-over' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                  >
                    {wallpaper ? (
                      <>
                        {wallpaper.kind === 'video' ? (
                          <video
                            ref={thumbVideoRef}
                            src={wallpaper.url}
                            className="wallpaper-thumb"
                            autoPlay={!settings.liveWallpaperPaused}
                            loop
                            muted
                            playsInline
                          />
                        ) : (
                          <img
                            src={wallpaper.url}
                            alt="Custom wallpaper preview"
                            className="wallpaper-thumb"
                          />
                        )}
                        {wallpaper.kind === 'video' && (
                          <span className="live-thumb-badge">LIVE</span>
                        )}
                      </>
                    ) : (
                      <div className="wallpaper-placeholder">
                        <span>Drop image, GIF, or live video</span>
                        <span className="muted-sub">MP4, WebM, GIF, PNG, JPG</span>
                      </div>
                    )}
                  </div>

                  <div className="wallpaper-actions">
                    <button
                      type="button"
                      className="glow-btn"
                      style={{ flex: 1, padding: '8px 12px' }}
                      disabled={wallpaperBusy}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {wallpaperBusy
                        ? 'Processing...'
                        : wallpaper
                          ? 'Change Media'
                          : 'Upload Image / Video'}
                    </button>
                    {wallpaper && (
                      <button
                        type="button"
                        className="ghost-btn"
                        onClick={() => void onClearWallpaper()}
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="drawer-group" style={{ marginTop: 4 }}>
                    <span className="muted-sub">Live Animated Scene</span>
                    <div className="drawer-seg-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                      {LIVE_SCENE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`seg-btn ${settings.liveScene === opt.id ? 'active' : ''}`}
                          onClick={() =>
                            void patchSettings({
                              liveScene: opt.id,
                              liveWallpaperPaused: false,
                            })
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {wallpaper && (
                    <label className="dim-control">
                      <div className="card-head">
                        <span className="muted-sub">Backdrop Dim</span>
                        <span className="muted-sub">{settings.wallpaperDim}%</span>
                      </div>
                      <input
                        className="range-slider"
                        type="range"
                        min={0}
                        max={75}
                        value={settings.wallpaperDim}
                        onChange={(e) =>
                          void patchSettings({ wallpaperDim: Number(e.target.value) })
                        }
                      />
                    </label>
                  )}

                  {wallpaperError && (
                    <p className="wallpaper-error">{wallpaperError}</p>
                  )}
                </div>
              </div>
            )}

            {activeTool === 'settings' && (
              <div className="drawer-stack">
                <div className="drawer-group">
                  <span className="card-kicker">Default Search Engine</span>
                  <div className="drawer-seg-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                    {SEARCH_ENGINES.map((engine) => (
                      <button
                        key={engine.id}
                        type="button"
                        className={`seg-btn ${settings.searchEngine === engine.id ? 'active' : ''}`}
                        onClick={() => void patchSettings({ searchEngine: engine.id })}
                      >
                        {engine.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="drawer-toggle">
                  <span>Show Hero Clock</span>
                  <input
                    type="checkbox"
                    checked={settings.showClock}
                    onChange={(e) => void patchSettings({ showClock: e.target.checked })}
                  />
                </label>

                <div className="drawer-meta">
                  <div>Extension: {manifest.name}</div>
                  <div>Version: {manifest.version}</div>
                  <div>Runtime: {browser.runtime.id}</div>
                </div>

                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => void patchSettings(DEFAULT_UI_SETTINGS)}
                >
                  Reset All to Defaults
                </button>
              </div>
            )}

            {activeTool === 'notebook' && (
              <div className="drawer-stack" style={{ height: '100%' }}>
                <div className="card-head">
                  <span className="muted-sub">
                    {settings.notes.trim() ? settings.notes.trim().split(/\s+/).length : 0} words
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => void handleCopyNotes()}
                    >
                      {copiedNote ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => void patchSettings({ notes: '' })}
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <textarea
                  className="notes-input"
                  style={{ minHeight: 260 }}
                  value={settings.notes}
                  onChange={(e) => void patchSettings({ notes: e.target.value })}
                  placeholder="Write in your NoteBook..."
                />
              </div>
            )}

            {activeTool === 'todo' && (
              <div className="drawer-stack">
                <form className="add-form" onSubmit={handleAddTodo}>
                  <input
                    className="glass-input"
                    type="text"
                    placeholder="Add a new task..."
                    value={todoInput}
                    onChange={(e) => setTodoInput(e.target.value)}
                  />
                  <button className="glow-btn" type="submit" style={{ padding: '7px 14px' }}>
                    Add
                  </button>
                </form>

                <div className="drawer-list">
                  {settings.todos.length === 0 && (
                    <p className="muted-sub">No tasks yet. Add one above!</p>
                  )}
                  {settings.todos.map((item) => (
                    <div key={item.id} className="todo-row">
                      <label className="todo-check-label">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => handleToggleTodo(item.id)}
                        />
                        <span className={item.done ? 'todo-done' : ''}>{item.text}</span>
                      </label>
                      <button
                        type="button"
                        className="tile-remove"
                        style={{ opacity: 1 }}
                        aria-label="Delete task"
                        onClick={() => handleDeleteTodo(item.id)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {settings.todos.some((t) => t.done) && (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() =>
                      void patchSettings({
                        todos: settings.todos.filter((t) => !t.done),
                      })
                    }
                  >
                    Clear Completed
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
