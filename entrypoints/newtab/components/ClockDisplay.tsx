import type { ClockStyleId } from '@/utils/ui-settings';

interface ClockDisplayProps {
  styleId: ClockStyleId;
  now: Date;
  greeting?: string;
  dateLabel?: string;
  variant?: 'hero' | 'preview';
}

const DOT_FONT: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  ':': ['000', '010', '010', '000', '010', '010', '000'],
};

function NothingDotMatrix({ text }: { text: string }) {
  const chars = text.split('');
  const step = 4;
  const charGap = 4;
  let offsetX = 0;

  const glyphs = chars.map((ch, idx) => {
    const pattern = DOT_FONT[ch] ?? DOT_FONT['0']!;
    const cols = pattern[0]?.length ?? 5;
    const xStart = offsetX;
    offsetX += cols * step + (idx < chars.length - 1 ? charGap : 0);
    return { ch, pattern, xStart, cols, key: `${idx}-${ch}` };
  });

  const width = Math.max(1, offsetX);
  const height = 7 * step;

  return (
    <svg
      className="nothing-matrix-svg"
      viewBox={`0 0 ${width} ${height}`}
      aria-label={`Nothing OS clock ${text}`}
    >
      {glyphs.map((g) =>
        g.pattern.map((row, rIdx) =>
          row.split('').map((bit, cIdx) => (
            <circle
              key={`${g.key}-${rIdx}-${cIdx}`}
              cx={g.xStart + cIdx * step + step / 2}
              cy={rIdx * step + step / 2}
              r={1.45}
              className={
                bit === '1'
                  ? g.ch === ':'
                    ? 'nothing-dot-colon'
                    : 'nothing-dot-on'
                  : 'nothing-dot-off'
              }
            />
          )),
        ),
      )}
    </svg>
  );
}

/** Renders all 12 unified Clock + Date styles in full hero or compact grid preview mode. */
export function ClockDisplay({
  styleId,
  now,
  greeting = 'Good day',
  dateLabel,
  variant = 'hero',
}: ClockDisplayProps) {
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timeText = `${hours}:${minutes}`;
  const fullTimeText = `${hours}:${minutes}:${seconds}`;

  const shortWeekday = now
    .toLocaleDateString([], { weekday: 'short' })
    .toUpperCase();
  const shortWeekdayTitle = now.toLocaleDateString([], { weekday: 'short' });
  const fullWeekday = now.toLocaleDateString([], { weekday: 'long' });
  const dayNum = String(now.getDate()).padStart(2, '0');
  const shortMonth = now
    .toLocaleDateString([], { month: 'short' })
    .toUpperCase();
  const shortMonthTitle = now.toLocaleDateString([], { month: 'short' });
  const fullMonth = now.toLocaleDateString([], { month: 'long' });
  const resolvedDate =
    dateLabel ??
    now.toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });

  const secDeg = now.getSeconds() * 6;
  const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hourDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;

  const isPreview = variant === 'preview';

  return (
    <div className={`clock-card clock-variant-${variant} clock-style-${styleId}`}>
      {styleId === 'bold' && (
        <>
          <div className="greeting-chip glass-pane">
            {!isPreview && (
              <>
                <span>{greeting}</span>
                <span>·</span>
              </>
            )}
            <span>{isPreview ? `${shortWeekday} ${dayNum} ${shortMonth}` : resolvedDate}</span>
          </div>
          <div className="clock-bold-text">
            <span>{timeText}</span>
            {!isPreview && <span className="clock-sec-inline">:{seconds}</span>}
          </div>
        </>
      )}

      {styleId === 'minimal' && (
        <div className="clock-minimal-wrap">
          <div className="clock-minimal-text">
            <span>{hours}</span>
            <span className="clock-minimal-sep">:</span>
            <span>{minutes}</span>
            {!isPreview && (
              <>
                <span className="clock-minimal-sep">:</span>
                <span className="clock-minimal-sec">{seconds}</span>
              </>
            )}
          </div>
          <div className="clock-minimal-date">
            <span>{isPreview ? shortWeekday : fullWeekday.toUpperCase()}</span>
            <span className="clock-minimal-dot" />
            <span>
              {shortMonth} {dayNum}
            </span>
          </div>
        </div>
      )}

      {styleId === 'nothing' && (
        <div className="clock-nothing-wrap">
          <NothingDotMatrix text={isPreview ? timeText : fullTimeText} />
          <div className="nothing-date-bar">
            <span className="nothing-red-dot" />
            <span>
              {shortWeekday} · {dayNum} {shortMonth}
            </span>
          </div>
        </div>
      )}

      {styleId === 'oneui' && (
        <div className="clock-oneui-wrap">
          <div className="oneui-date-pill glass-pane">
            <span className="oneui-accent-bar" />
            <span>
              {shortWeekdayTitle}, {shortMonthTitle} {now.getDate()}
            </span>
          </div>
          <div className="oneui-digits">
            <span>{hours}</span>
            <span className="oneui-colon">:</span>
            <span>{minutes}</span>
            {!isPreview && <span className="clock-sec-inline">:{seconds}</span>}
          </div>
        </div>
      )}

      {styleId === 'ios' && (
        <div className="clock-ios-wrap">
          <div className="ios-date-header">
            {isPreview
              ? `${shortWeekdayTitle}, ${shortMonthTitle} ${now.getDate()}`
              : `${fullWeekday}, ${fullMonth} ${now.getDate()}`}
          </div>
          <div className="ios-time-digits">
            <span>{timeText}</span>
            {!isPreview && <span className="ios-sec-inline">:{seconds}</span>}
          </div>
        </div>
      )}

      {styleId === 'pixel' && (
        <div className="clock-pixel-wrap">
          <div className="pixel-pill-clock">
            <span className="pixel-hh">{hours}</span>
            <span className="pixel-mm glass-pane">{minutes}</span>
            {!isPreview && <span className="pixel-ss glass-pane">{seconds}</span>}
          </div>
          <div className="pixel-date-chip">
            <span className="pixel-date-dot" />
            <span>
              {shortWeekdayTitle}, {shortMonthTitle} {now.getDate()}
            </span>
          </div>
        </div>
      )}

      {styleId === 'hyperos' && (
        <div className="clock-hyperos-wrap">
          <div className="hyperos-kicker">
            <span>{shortMonth} {dayNum}</span>
            <span className="hyperos-rule" />
            <span>{isPreview ? shortWeekday : fullWeekday.toUpperCase()}</span>
          </div>
          <div className="hyperos-digits">
            <span>{timeText}</span>
            {!isPreview && <span className="clock-sec-inline">:{seconds}</span>}
          </div>
        </div>
      )}

      {styleId === 'stacked' && (
        <div className="clock-stacked-layout">
          <div className="clock-stacked-wrap">
            <span className="clock-stacked-hh">{hours}</span>
            <span className="clock-stacked-mm">{minutes}</span>
          </div>
          <div className="clock-stacked-date glass-pane">
            <span className="stacked-weekday">{shortWeekday}</span>
            <span className="stacked-day">{dayNum}</span>
            <span className="stacked-month">{shortMonth}</span>
            {!isPreview && <span className="stacked-sec">:{seconds}</span>}
          </div>
        </div>
      )}

      {styleId === 'flip' && (
        <div className="clock-flip-layout">
          <div className="clock-flip-wrap">
            <div className="flip-tile glass-pane">
              <span>{hours}</span>
            </div>
            <span className="flip-colon">:</span>
            <div className="flip-tile glass-pane">
              <span>{minutes}</span>
            </div>
            {!isPreview && (
              <>
                <span className="flip-colon">:</span>
                <div className="flip-tile flip-tile-sec glass-pane">
                  <span>{seconds}</span>
                </div>
              </>
            )}
          </div>
          <div className="flip-date-strip">
            <span className="flip-date-chip glass-pane">{shortWeekday}</span>
            <span className="flip-date-chip glass-pane">{dayNum}</span>
            <span className="flip-date-chip glass-pane">{shortMonth}</span>
          </div>
        </div>
      )}

      {styleId === 'neon' && (
        <div className="clock-neon-layout">
          <div className="clock-neon-wrap">
            <span className="clock-neon-text">{timeText}</span>
            {!isPreview && <span className="clock-neon-sec">:{seconds}</span>}
          </div>
          <div className="clock-neon-date">
            {!isPreview && <span className="neon-greeting">{greeting}</span>}
            {!isPreview && <span className="neon-sep">//</span>}
            <span>
              {shortWeekday} · {dayNum} {shortMonth}
            </span>
          </div>
        </div>
      )}

      {styleId === 'analog' && (
        <div className="clock-analog-wrap">
          <svg
            className="analog-dial glass-pane"
            viewBox="0 0 120 120"
            aria-label={`Analog clock ${timeText}`}
          >
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1={deg % 90 === 0 ? '8' : '10'}
                x2="60"
                y2={deg % 90 === 0 ? '16' : '14'}
                className={deg % 90 === 0 ? 'dial-tick-major' : 'dial-tick'}
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="30"
              className="dial-hand-hour"
              transform={`rotate(${hourDeg} 60 60)`}
            />
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="20"
              className="dial-hand-min"
              transform={`rotate(${minDeg} 60 60)`}
            />
            <line
              x1="60"
              y1="68"
              x2="60"
              y2="16"
              className="dial-hand-sec"
              transform={`rotate(${secDeg} 60 60)`}
            />
            <circle cx="60" cy="60" r="3.5" className="dial-center" />
          </svg>
          <div className="analog-complication glass-pane">
            {!isPreview && <span className="analog-digital-sub">{fullTimeText}</span>}
            {!isPreview && <span className="analog-comp-dot">·</span>}
            <span className="analog-date-sub">
              {shortWeekday} {dayNum} {shortMonth}
            </span>
          </div>
        </div>
      )}

      {styleId === 'serif' && (
        <div className="clock-serif-wrap">
          <div className="serif-digits">
            <span>{timeText}</span>
            {!isPreview && <span className="clock-sec-inline">:{seconds}</span>}
          </div>
          <div className="serif-date">
            {isPreview ? `${shortWeekdayTitle}, ${shortMonthTitle} ${now.getDate()}` : resolvedDate}
          </div>
        </div>
      )}
    </div>
  );
}
