import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

/**
 * Compact, interactive SVG doughnut chart inspired by LeetCode's progress ring.
 * Supports mouse hover and keyboard focus tooltips, adapting seamlessly to light/dark themes.
 */
export default function ProgressDoughnut({
  total = 0,
  solved = 0,
  review = 0,
  notStarted = 0,
  size = 132,
  strokeWidth = 11,
  layout = 'row', // 'row' | 'compact'
  solvedSubtext = null,
  showSubtexts = false,
  className = '',
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const safeTotal = Math.max(0, Number(total) || 0);
  const safeSolved = Math.max(0, Number(solved) || 0);
  const safeReview = Math.max(0, Number(review) || 0);
  const safeNotStarted =
    notStarted !== undefined && notStarted !== null
      ? Math.max(0, Number(notStarted) || 0)
      : Math.max(0, safeTotal - safeSolved - safeReview);

  const overallPct = safeTotal ? Math.round((safeSolved / safeTotal) * 100) : 0;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const segments = useMemo(() => {
    const items = [
      {
        key: 'solved',
        label: 'Solved',
        count: safeSolved,
        colorVar: 'var(--vcc-chart-solved)',
        dotClass: 'bg-emerald-500 dark:bg-emerald-400',
        textClass: 'text-emerald-600 dark:text-emerald-400',
        icon: CheckCircle2,
        subtext: solvedSubtext,
      },
      {
        key: 'review',
        label: 'Need Review',
        count: safeReview,
        colorVar: 'var(--vcc-chart-review)',
        dotClass: 'bg-orange-500 dark:bg-orange-400',
        textClass: 'text-orange-600 dark:text-orange-400',
        icon: Clock,
        subtext: 'In Progress',
      },
      {
        key: 'not_started',
        label: 'Not Started',
        count: safeNotStarted,
        colorVar: 'var(--vcc-chart-not-started)',
        dotClass: 'bg-slate-300 dark:bg-slate-600',
        textClass: 'text-slate-600 dark:text-slate-400',
        icon: Circle,
        subtext: 'Remaining',
      },
    ];

    const denom = safeTotal || 1;
    let cumulative = 0;

    return items.map((seg) => {
      const fraction = safeTotal ? seg.count / denom : 0;
      const pct = safeTotal ? Math.round((seg.count / safeTotal) * 100) : 0;
      const length = fraction * circumference;
      const offset = -cumulative * circumference;
      cumulative += fraction;
      return {
        ...seg,
        pct,
        dashArray: `${length} ${circumference}`,
        dashOffset: offset,
      };
    });
  }, [safeSolved, safeReview, safeNotStarted, safeTotal, circumference, solvedSubtext]);

  const activeSegment = hoveredKey
    ? segments.find((s) => s.key === hoveredKey) || null
    : null;

  return (
    <div
      className={`flex items-center gap-5 sm:gap-6 ${
        layout === 'compact' ? 'flex-row' : 'flex-col sm:flex-row'
      } ${className}`}
    >
      {/* Doughnut Ring */}
      <div
        className="relative shrink-0 select-none"
        style={{ width: size, height: size }}
        onMouseLeave={() => setHoveredKey(null)}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Curriculum progress: ${overallPct}% complete, ${safeSolved} of ${safeTotal} solved, ${safeReview} need review, ${safeNotStarted} not started`}
          className="block -rotate-90 overflow-visible"
        >
          {/* Base track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--vcc-chart-track)"
            strokeWidth={strokeWidth}
          />

          {/* Interactive segments */}
          {safeTotal > 0 &&
            segments.map((seg) => {
              if (seg.count <= 0) return null;
              const isActive = hoveredKey === seg.key;
              const isDimmed = hoveredKey !== null && !isActive;

              return (
                <circle
                  key={seg.key}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={seg.colorVar}
                  strokeWidth={isActive ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  tabIndex={0}
                  role="graphics-symbol"
                  aria-label={`${seg.label}: ${seg.count} problems (${seg.pct}%)`}
                  onMouseEnter={() => setHoveredKey(seg.key)}
                  onFocus={() => setHoveredKey(seg.key)}
                  onBlur={() => setHoveredKey(null)}
                  style={{
                    opacity: isDimmed ? 0.35 : 1,
                    transition:
                      'stroke-dasharray 500ms cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 150ms ease, opacity 150ms ease',
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                />
              );
            })}
        </svg>

        {/* Center Summary */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          {activeSegment ? (
            <>
              <span className={`text-xl font-bold leading-none tabular-nums ${activeSegment.textClass}`}>
                {activeSegment.pct}%
              </span>
              <span className="mt-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                {activeSegment.label}
              </span>
            </>
          ) : (
            <>
              <span className="vcc-heading-main text-2xl font-extrabold leading-none tabular-nums text-slate-900 dark:text-white">
                {overallPct}%
              </span>
              <span className="vcc-text-secondary mt-1 text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400 leading-tight">
                {safeSolved} / {safeTotal}
              </span>
            </>
          )}
        </div>

        {/* Floating Tooltip */}
        {activeSegment && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-30 whitespace-nowrap rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] px-2.5 py-1.5 text-[11px] shadow-sm vcc-fade-in"
            style={{
              left: '50%',
              top: '-6px',
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <span className={`w-2 h-2 rounded-full ${activeSegment.dotClass}`} />
              <span>{activeSegment.label}:</span>
              <span className="tabular-nums">
                {activeSegment.count} ({activeSegment.pct}%)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Legend / Status Counts */}
      <div className="flex flex-col gap-2 min-w-[165px] w-full sm:w-auto">
        {segments.map((seg) => {
          const isActive = hoveredKey === seg.key;
          const isDimmed = hoveredKey !== null && !isActive;

          return (
            <button
              key={seg.key}
              type="button"
              onMouseEnter={() => setHoveredKey(seg.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(seg.key)}
              onBlur={() => setHoveredKey(null)}
              className={`flex items-center justify-between gap-4 rounded-[3px] px-2.5 py-1.5 text-left transition cursor-default ${
                isActive
                  ? 'bg-[#EEF1F6] dark:bg-[#182235]'
                  : 'hover:bg-[#F7F8FC] dark:hover:bg-[#182235]/60'
              }`}
              style={{ opacity: isDimmed ? 0.55 : 1 }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${seg.dotClass}`} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-tight">
                    {seg.label}
                  </div>
                  {showSubtexts && seg.subtext && (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                      {seg.subtext}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-baseline gap-1 shrink-0 tabular-nums">
                <span className={`text-sm font-bold ${seg.textClass}`}>
                  {seg.count}
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  /{safeTotal}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
