import { useEffect, useRef, useState } from 'react';
import {
  type SimpleIcon,
  siBrave,
  siDuckduckgo,
  siGithub,
  siGoogle,
  siWikipedia,
  siYoutube,
} from 'simple-icons';
import {
  getSearchEngine,
  SEARCH_ENGINES,
  type SearchEngineId,
} from '@/utils/ui-settings';

const ENGINE_ICONS: Record<SearchEngineId, SimpleIcon> = {
  google: siGoogle,
  ddg: siDuckduckgo,
  brave: siBrave,
  github: siGithub,
  youtube: siYoutube,
  wikipedia: siWikipedia,
};

interface SearchEngineDropdownProps {
  value: SearchEngineId;
  onChange: (next: SearchEngineId) => void;
}

/** Frosted glass dropdown toggle for selecting the active search engine inside the omni-bar. */
export function SearchEngineDropdown({
  value,
  onChange,
}: SearchEngineDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const active = getSearchEngine(value);
  const activeIcon = ENGINE_ICONS[active.id];

  return (
    <div ref={containerRef} className="engine-dropdown">
      <button
        type="button"
        className={`engine-trigger ${open ? 'open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Search engine: ${active.label}`}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          className="engine-svg-icon"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={activeIcon.path} />
        </svg>
        <span className="engine-trigger-label">{active.label}</span>
        <svg
          className="engine-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          className="engine-menu glass-pane"
          role="listbox"
          aria-label="Choose search engine"
        >
          {SEARCH_ENGINES.map((engine) => {
            const icon = ENGINE_ICONS[engine.id];
            const isSelected = engine.id === active.id;
            return (
              <button
                key={engine.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`engine-option ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  onChange(engine.id);
                  setOpen(false);
                }}
              >
                <svg
                  className="engine-svg-icon"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={icon.path} />
                </svg>
                <span className="engine-option-name">{engine.label}</span>
                {isSelected && <span className="engine-check">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
