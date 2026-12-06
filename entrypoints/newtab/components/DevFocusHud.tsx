import { useEffect, useRef, useState } from 'react';

type PresetId = 'focus' | 'break';

interface FocusPreset {
  id: PresetId;
  label: string;
  tag: string;
  seconds: number;
}

const PRESETS: Record<PresetId, FocusPreset> = {
  focus: { id: 'focus', label: '25m', tag: 'FOCUS', seconds: 25 * 60 },
  break: { id: 'break', label: '5m', tag: 'BREAK', seconds: 5 * 60 },
};

const SEGMENT_POLYGONS: Record<string, string> = {
  a: '4,1 20,1 17.5,4.2 6.5,4.2',
  b: '20.8,2.2 23.2,4.5 23.2,17.8 20.6,19.4 18.8,17.4 18.8,5',
  c: '20.6,20.6 23.2,22.2 23.2,35.5 20.8,37.8 18.8,35 18.8,22.6',
  d: '6.5,35.8 17.5,35.8 20,39 4,39',
  e: '3.4,20.6 5.2,22.6 5.2,35 3.2,37.8 0.8,35.5 0.8,22.2',
  f: '3.2,2.2 5.2,5 5.2,17.4 3.4,19.4 0.8,17.8 0.8,4.5',
  g: '4.4,20 6.8,17.9 17.2,17.9 19.6,20 17.2,22.1 6.8,22.1',
};

const DIGIT_SEGMENTS: Record<string, readonly string[]> = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'g', 'e', 'd'],
  '3': ['a', 'b', 'g', 'c', 'd'],
  '4': ['f', 'g', 'b', 'c'],
  '5': ['a', 'f', 'g', 'c', 'd'],
  '6': ['a', 'f', 'g', 'e', 'd', 'c'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
};

const DIGIT_X_OFFSETS = [0, 30, 78, 108] as const;

function SevenSegmentClock({ value }: { value: string }) {
  const digits = value.replace(':', '').slice(0, 4).padStart(4, '0');

  return (
    <svg
      className="hud-7seg-svg"
      viewBox="0 0 132 40"
      aria-hidden="true"
    >
      {DIGIT_X_OFFSETS.map((offsetX, index) => {
        const ch = digits[index] ?? '0';
        const segments = DIGIT_SEGMENTS[ch] ?? [];
        return (
          <g key={index} transform={`translate(${offsetX}, 0)`}>
            {segments.map((segKey) => (
              <polygon
                key={segKey}
                points={SEGMENT_POLYGONS[segKey]}
                className="hud-7seg-lit"
              />
            ))}
          </g>
        );
      })}
      <rect x="64" y="12" width="4" height="4" rx="0.8" className="hud-7seg-lit" />
      <rect x="64" y="24" width="4" height="4" rx="0.8" className="hud-7seg-lit" />
    </svg>
  );
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DevFocusHud() {
  const [presetId, setPresetId] = useState<PresetId>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(PRESETS.focus.seconds);
  const [running, setRunning] = useState(false);
  const endTimeRef = useRef<number | null>(null);

  const preset = PRESETS[presetId];

  useEffect(() => {
    if (!running) {
      endTimeRef.current = null;
      return;
    }

    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const tick = () => {
      if (endTimeRef.current === null) return;
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        endTimeRef.current = null;
        setRunning(false);
      }
    };

    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running]);

  function selectPreset(nextId: PresetId) {
    endTimeRef.current = null;
    setRunning(false);
    setPresetId(nextId);
    setSecondsLeft(PRESETS[nextId].seconds);
  }

  function resetTimer() {
    endTimeRef.current = null;
    setRunning(false);
    setSecondsLeft(preset.seconds);
  }

  function toggleTimer() {
    if (secondsLeft === 0) {
      setSecondsLeft(preset.seconds);
      setRunning(true);
      return;
    }
    setRunning((prev) => !prev);
  }

  const formattedTime = formatTimer(secondsLeft);
  const litSegments =
    secondsLeft <= 0 ? 0 : Math.ceil((secondsLeft / preset.seconds) * 5);

  return (
    <section
      className={`dev-focus-hud glass-panel ${running ? 'is-running' : ''}`}
      aria-label="Focus Timer"
    >
      <div className="hud-header">
        <span className="hud-tag">{preset.tag}</span>
        <div className="hud-presets" role="group" aria-label="Timer preset">
          <button
            type="button"
            className={`hud-preset-btn ${presetId === 'focus' ? 'active' : ''}`}
            onClick={() => selectPreset('focus')}
          >
            {PRESETS.focus.label}
          </button>
          <span className="hud-preset-sep" aria-hidden="true">
            •
          </span>
          <button
            type="button"
            className={`hud-preset-btn ${presetId === 'break' ? 'active' : ''}`}
            onClick={() => selectPreset('break')}
          >
            {PRESETS.break.label}
          </button>
        </div>
      </div>

      <div className="hud-display-wrap">
        <div className="hud-digits" role="timer" aria-label={formattedTime}>
          <SevenSegmentClock value={formattedTime} />
        </div>

        <div className="hud-segments" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={`hud-segment-pill ${index < litSegments ? 'is-lit' : ''}`}
            />
          ))}
        </div>
      </div>

      <div className="hud-controls">
        <button
          type="button"
          className={`hud-start-btn ${running ? 'is-running' : ''}`}
          onClick={toggleTimer}
        >
          {running ? 'PAUSE' : 'START'}
        </button>
        <button type="button" className="hud-reset-btn" onClick={resetTimer}>
          RESET
        </button>
      </div>
    </section>
  );
}
