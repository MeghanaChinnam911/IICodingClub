import { useState } from 'react';
import { ChevronDown, Target } from 'lucide-react';
import ProgressDoughnut from './shared/ProgressDoughnut';

export default function ProgressOverview({
  summary,
  selectedModule,
  onSelectModule,
}) {
  const [showTopics, setShowTopics] = useState(false);

  if (!summary) return null;

  const curriculum = summary.advanced || {
    totalProblems: summary.totalProblems,
    solvedCount: summary.solvedCount,
    reviewCount: summary.reviewCount,
    notStartedCount: summary.notStartedCount,
    overallPercentage: summary.overallPercentage,
    modules: summary.modules || [],
  };

  const moduleList = curriculum.modules || [];
  const notStartedCount =
    curriculum.notStartedCount ??
    Math.max(0, curriculum.totalProblems - curriculum.solvedCount - curriculum.reviewCount);

  return (
    <section
      aria-label="DSA Curriculum Progress"
      className="vcc-panel"
    >
      <div className="px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Compact Title + Interactive Doughnut & Counts */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7">
          <div className="space-y-1 shrink-0">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
              <Target className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
              <span>DSA Curriculum Progress</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[200px]">
              <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                {curriculum.solvedCount}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                {curriculum.totalProblems}
              </span>{' '}
              problems solved across {moduleList.length || 10} topics.
            </p>
          </div>

          <ProgressDoughnut
            total={curriculum.totalProblems}
            solved={curriculum.solvedCount}
            review={curriculum.reviewCount}
            notStarted={notStartedCount}
            size={112}
            strokeWidth={10}
            layout="compact"
          />
        </div>

        {/* Right: Quick Topic Breakdown Toggle & Mini Stats */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 border-t lg:border-t-0 border-slate-100 dark:border-slate-800 pt-3 lg:pt-0">
          {selectedModule !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectModule('all')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Show all topics
            </button>
          )}
          <button
            type="button"
            aria-expanded={showTopics}
            onClick={() => setShowTopics((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-[#F7F8FC] dark:bg-[#182235] hover:bg-[#EEF1F6] dark:hover:bg-[#1E2A40] text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] vcc-interactive cursor-pointer"
          >
            <span>Topic-wise Progress ({moduleList.length})</span>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-500 vcc-chevron"
              data-open={showTopics}
            />
          </button>
        </div>
      </div>

      {/* Expandable Compact Topic-wise Progress List */}
      <div className="vcc-collapse" data-open={showTopics}>
        <div className="vcc-collapse-inner">
          <div className="rounded-b-[3px] border-t border-[#E5EAF2] dark:border-[#293548] bg-[#F7F8FC] dark:bg-[#182235]/60 px-5 py-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y md:divide-y-0 divide-slate-100 dark:divide-slate-800/70">
              {moduleList.map((mod) => {
                const isActive = Number(selectedModule) === mod.module;
                const modNotStarted =
                  mod.notStarted ?? Math.max(0, mod.total - mod.solved - mod.review);
                const solvedPct = mod.total ? (mod.solved / mod.total) * 100 : 0;
                const reviewPct = mod.total ? (mod.review / mod.total) * 100 : 0;

                return (
                  <button
                    key={mod.module}
                    type="button"
                    onClick={() => onSelectModule(isActive ? 'all' : String(mod.module))}
                    className={`w-full py-2 px-2.5 -mx-2.5 rounded-[2px] flex items-center gap-3 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'vcc-self-row'
                        : 'hover:bg-[#EEF1F6] dark:hover:bg-[#1E2A40]'
                    }`}
                  >
                    <span
                      className={`text-xs font-medium truncate flex-1 min-w-0 ${
                        isActive
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                      title={mod.name}
                    >
                      {mod.shortName || mod.name}
                    </span>

                    <span
                      className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0"
                      title={`${mod.solved} Solved • ${mod.review} Need Review • ${modNotStarted} Not Started`}
                    >
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {mod.solved}
                      </span>
                      /{mod.total}
                    </span>

                    <div className="w-20 sm:w-24 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex shrink-0">
                      {solvedPct > 0 && (
                        <div
                          className="h-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-300"
                          style={{ width: `${solvedPct}%` }}
                        />
                      )}
                      {reviewPct > 0 && (
                        <div
                          className="h-full bg-orange-500 dark:bg-orange-400 transition-all duration-300"
                          style={{ width: `${reviewPct}%` }}
                        />
                      )}
                    </div>

                    <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 w-9 text-right shrink-0">
                      {mod.percentage}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
