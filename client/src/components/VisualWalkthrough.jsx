import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Play,
  Pause,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  CircleDot,
} from 'lucide-react';

function MovementArrow({ arrow }) {
  if (!arrow || !arrow.text) return null;
  const dir = arrow.direction || 'none';
  const style =
    dir === 'found'
      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
      : dir === 'right'
      ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300'
      : dir === 'left'
      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
      : 'bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300';

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold ${style}`}>
      {dir === 'right' && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
      {dir === 'left' && <ArrowLeft className="w-3.5 h-3.5 shrink-0" />}
      {dir === 'found' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
      {dir === 'none' && <CircleDot className="w-3.5 h-3.5 shrink-0" />}
      <span>{arrow.text}</span>
    </div>
  );
}

function PointerTags({ isLow, isMid, isHigh }) {
  if (!isLow && !isMid && !isHigh) return <div className="h-5" />;
  return (
    <div className="flex flex-wrap items-center justify-center gap-0.5 min-h-[20px]">
      {isLow && (
        <span className="px-1 py-0.5 rounded text-[9px] font-bold bg-blue-600 text-white leading-none">
          LOW
        </span>
      )}
      {isMid && (
        <span className="px-1 py-0.5 rounded text-[9px] font-bold bg-indigo-600 text-white leading-none">
          MID
        </span>
      )}
      {isHigh && (
        <span className="px-1 py-0.5 rounded text-[9px] font-bold bg-purple-600 text-white leading-none">
          HIGH
        </span>
      )}
    </div>
  );
}

function ArrayBoxesDiagram({ items, indexStart = 0, pivotAfterIndex, step, labelPrefix = 'idx' }) {
  const discarded = new Set(step.discardedIndices || []);

  return (
    <div className="overflow-x-auto pb-1">
      <div className="inline-flex items-start gap-1.5 min-w-full sm:min-w-0">
        {items.map((val, idx) => {
          const isDiscarded = discarded.has(idx) && step.foundIdx !== idx;
          const isFound = step.foundIdx === idx;
          const isMid = step.mid === idx;
          const isLow = step.low === idx;
          const isHigh = step.high === idx;

          return (
            <div key={idx} className="flex items-start gap-1.5">
              <div className="flex flex-col items-center gap-1 min-w-[44px]">
                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {labelPrefix === 'val' ? `#${idx}` : idx + indexStart}
                </span>

                <div
                  className={`w-11 h-11 rounded-lg border-2 flex items-center justify-center font-mono text-sm font-bold transition-all duration-300 ${
                    isFound
                      ? 'bg-emerald-500 text-white border-emerald-600 scale-105 shadow-sm'
                      : isMid
                      ? 'bg-indigo-600 text-white border-indigo-700 scale-105 shadow-sm'
                      : isDiscarded
                      ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 opacity-35'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {val}
                </div>

                <PointerTags isLow={isLow} isMid={isMid} isHigh={isHigh} />
              </div>

              {pivotAfterIndex === idx && (
                <div
                  className="self-center h-10 border-l-2 border-dashed border-amber-500 mx-0.5 flex items-center"
                  title="Rotation pivot"
                >
                  <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 -ml-1.5 bg-amber-50 dark:bg-amber-950 px-1 rounded">
                    pivot
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatrixDiagram({ rows, cols, step }) {
  const discarded = new Set(step.discardedIndices || []);
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(64px, 1fr))` }}>
        {rows.map((row, r) =>
          row.map((val, c) => {
            const flatIdx = r * cols + c;
            const isFound = step.foundIdx === flatIdx;
            const isMid = step.mid === flatIdx;
            const isLow = step.low === flatIdx;
            const isHigh = step.high === flatIdx;
            const isDiscarded = discarded.has(flatIdx) && !isFound;

            return (
              <div
                key={flatIdx}
                className={`rounded-lg border-2 p-2 text-center transition-all duration-300 ${
                  isFound
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                    : isMid
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                    : isDiscarded
                    ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 opacity-35'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                }`}
              >
                <div className="text-[9px] font-mono opacity-75">
                  ({r},{c}) #{flatIdx}
                </div>
                <div className="font-mono text-sm font-bold">{val}</div>
                <div className="flex justify-center gap-0.5 mt-0.5 min-h-[14px]">
                  {isLow && <span className="px-1 rounded text-[8px] font-bold bg-blue-600 text-white">L</span>}
                  {isMid && <span className="px-1 rounded text-[8px] font-bold bg-amber-500 text-white">M</span>}
                  {isHigh && <span className="px-1 rounded text-[8px] font-bold bg-purple-600 text-white">H</span>}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function Grid2DDiagram({ rows, threshold, step }) {
  const k = step.squareSize || 1;
  const isValid = step.valid;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div
        className="inline-grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${rows[0].length}, 52px)` }}
      >
        {rows.map((row, r) =>
          row.map((val, c) => {
            const inSquare = r < k && c < k;
            return (
              <div
                key={`${r}-${c}`}
                className={`h-12 rounded-lg border-2 flex flex-col items-center justify-center font-mono transition-all duration-300 ${
                  inSquare
                    ? isValid
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 opacity-60'
                }`}
              >
                <span className="text-sm font-bold">{val}</span>
                <span className="text-[9px] opacity-70">({r},{c})</span>
              </div>
            );
          })
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1 text-xs">
        <div className="font-semibold text-slate-600 dark:text-slate-400">
          Candidate Square: <span className="font-mono font-bold text-slate-900 dark:text-white">{k} × {k}</span>
        </div>
        <div className="font-semibold text-slate-600 dark:text-slate-400">
          2D Prefix Sum:{' '}
          <span className={`font-mono font-bold ${isValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {step.squareSum} {isValid ? `<= ${threshold} (Valid)` : `> ${threshold} (Too Big)`}
          </span>
        </div>
      </div>
    </div>
  );
}

function CapacityDiagram({ walkthrough, step }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 mr-1">
          Banana Piles:
        </span>
        {walkthrough.piles.map((pile, idx) => {
          const hrs = step.pileHours ? step.pileHours[idx] : null;
          return (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-center"
            >
              <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
                {pile} bananas
              </div>
              {hrs !== null && (
                <div className="font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  → {hrs} hr{hrs > 1 ? 's' : ''}
                </div>
              )}
            </div>
          );
        })}

        {step.totalHours !== null && (
          <div
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold font-mono ${
              step.feasible
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            Total: {step.totalHours} / {walkthrough.limit} hrs {step.feasible ? '✓' : '✗'}
          </div>
        )}
      </div>

      <div>
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
          Candidate Speed Search Space (bananas/hour):
        </div>
        <ArrayBoxesDiagram
          items={walkthrough.items}
          indexStart={1}
          step={step}
          labelPrefix="idx"
        />
      </div>
    </div>
  );
}

function PositionsDiagram({ walkthrough, step }) {
  const placed = new Set(step.placedIndices || []);
  const placedList = step.placedIndices || [];

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
          Sorted Positions (Greedy Ball Placement):
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {walkthrough.positions.map((pos, idx) => {
            const hasBall = placed.has(idx);
            const placedOrder = placedList.indexOf(idx);
            const gapLabel = placedOrder > 0 && step.gaps ? step.gaps[placedOrder - 1] : null;
            return (
              <div key={idx} className="flex items-center gap-1.5">
                {gapLabel && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {gapLabel}
                  </span>
                )}
                <div
                  className={`px-3 py-2 rounded-lg border-2 text-center font-mono transition-all ${
                    hasBall
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">pos {pos}</div>
                  <div className="text-[9px]">{hasBall ? '● Ball' : 'empty'}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
          Candidate Minimum Distance Search Space:
        </div>
        <ArrayBoxesDiagram items={walkthrough.items} indexStart={1} step={step} />
      </div>
    </div>
  );
}

function PrefixDiagram({ walkthrough, step }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 w-20">
          Weights:
        </span>
        {walkthrough.rawItems.map((w, i) => (
          <div
            key={i}
            className="w-11 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center font-mono text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            {w}
          </div>
        ))}
      </div>

      <div className="flex items-start gap-1.5 flex-wrap">
        <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 w-20 pt-5">
          Prefix Sum:
        </span>
        <ArrayBoxesDiagram items={walkthrough.items} indexStart={0} step={step} />
      </div>
    </div>
  );
}

function LisDiagram({ walkthrough, step }) {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
          Input Sequence:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {walkthrough.items.map((val, idx) => {
            const isCur = step.currentIdx === idx;
            const isDone = step.currentIdx !== null && idx < step.currentIdx;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="font-mono text-[10px] text-slate-400">{idx}</span>
                <div
                  className={`w-11 h-11 rounded-lg border-2 flex items-center justify-center font-mono text-sm font-bold transition-all ${
                    isCur
                      ? 'bg-indigo-600 text-white border-indigo-700 scale-105 shadow-sm'
                      : isDone
                      ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800 opacity-50'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {val}
                </div>
                {isCur ? (
                  <span className="px-1 py-0.5 rounded text-[9px] font-bold bg-indigo-600 text-white leading-none">
                    CUR
                  </span>
                ) : (
                  <div className="h-4" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5">
          Sorted tails Array (Binary Search Target):
        </div>
        {step.tails.length === 0 ? (
          <div className="inline-flex px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-400">
            [ empty ]
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {step.tails.map((val, idx) => {
              const isReplaced = step.replacedIdx === idx;
              const isAppended = step.appendedIdx === idx;
              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-11 h-11 rounded-lg border-2 flex items-center justify-center font-mono text-sm font-bold transition-all ${
                      isAppended
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                        : isReplaced
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {val}
                  </div>
                  <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400">
                    len {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function VisualWalkthrough({ walkthrough }) {
  const steps = walkthrough?.steps || [];
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1600);
    return () => clearInterval(timer);
  }, [autoPlay, steps.length]);

  if (!walkthrough || steps.length === 0) return null;

  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;

  function handleAutoPlayToggle() {
    if (autoPlay) {
      setAutoPlay(false);
      return;
    }
    if (isLast) {
      setStepIdx(0);
    }
    setAutoPlay(true);
  }

  function handleReset() {
    setAutoPlay(false);
    setStepIdx(0);
  }

  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 sm:p-5 space-y-4">
      {/* Header & Example Input */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="space-y-0.5">
          <div className="vcc-heading-section text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            {walkthrough.title} — {walkthrough.problemLabel}
          </div>
          <div className="font-mono text-[11px] text-indigo-700 dark:text-indigo-300">
            {walkthrough.inputSummary}
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 self-start sm:self-center shrink-0">
          Step {stepIdx + 1} / {steps.length} • {currentStep.label}
        </span>
      </div>

      {/* Interactive Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => {
            setAutoPlay(false);
            setStepIdx((s) => Math.max(0, s - 1));
          }}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous Step
        </button>

        <button
          type="button"
          disabled={isLast}
          onClick={() => {
            setAutoPlay(false);
            setStepIdx((s) => Math.min(steps.length - 1, s + 1));
          }}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
        >
          Next Step
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 flex items-center gap-1 cursor-pointer transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>

        <button
          type="button"
          onClick={handleAutoPlayToggle}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
            autoPlay
              ? 'bg-amber-500 text-white border-amber-500'
              : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {autoPlay ? 'Pause' : 'Auto Play'}
        </button>
      </div>

      {/* Visual Diagram Area */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 space-y-3">
        {walkthrough.visualType === 'array' && (
          <ArrayBoxesDiagram
            items={walkthrough.items}
            indexStart={walkthrough.indexStart ?? 0}
            pivotAfterIndex={walkthrough.pivotAfterIndex}
            step={currentStep}
          />
        )}

        {walkthrough.visualType === 'formula' && (
          <div className="space-y-3">
            <ArrayBoxesDiagram
              items={walkthrough.items}
              indexStart={walkthrough.indexStart ?? 1}
              step={currentStep}
            />
            {currentStep.formulaBreakdown && (
              <div className="rounded-lg border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/50 dark:bg-indigo-950/30 px-3 py-2 font-mono text-xs text-indigo-800 dark:text-indigo-200">
                {currentStep.formulaBreakdown}
              </div>
            )}
          </div>
        )}

        {walkthrough.visualType === 'matrix' && (
          <MatrixDiagram
            rows={walkthrough.rows}
            cols={walkthrough.cols}
            step={currentStep}
          />
        )}

        {walkthrough.visualType === 'grid2d' && (
          <Grid2DDiagram
            rows={walkthrough.rows}
            threshold={walkthrough.threshold}
            step={currentStep}
          />
        )}

        {walkthrough.visualType === 'capacity' && (
          <CapacityDiagram walkthrough={walkthrough} step={currentStep} />
        )}

        {walkthrough.visualType === 'positions' && (
          <PositionsDiagram walkthrough={walkthrough} step={currentStep} />
        )}

        {walkthrough.visualType === 'prefix' && (
          <PrefixDiagram walkthrough={walkthrough} step={currentStep} />
        )}

        {walkthrough.visualType === 'lis' && (
          <LisDiagram walkthrough={walkthrough} step={currentStep} />
        )}
      </div>

      {/* State Changes, Movement Arrow & Step Explanation */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <MovementArrow arrow={currentStep.arrow} />
          {(currentStep.stateBadges || []).map((badge, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-[11px]"
            >
              <span className="text-slate-500 dark:text-slate-400">{badge.label}: </span>
              <strong className="text-slate-900 dark:text-white">{badge.value}</strong>
            </span>
          ))}
        </div>

        <p className="vcc-text-primary text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {currentStep.explanation}
        </p>

        {isLast && walkthrough.finalOutput && (
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Final Output: {walkthrough.finalOutput}</span>
          </div>
        )}
      </div>
    </div>
  );
}
