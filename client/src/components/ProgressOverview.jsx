import { CheckCircle2, Circle, Clock, Target } from 'lucide-react';

export default function ProgressOverview({ summary, selectedModule, onSelectModule }) {
  if (!summary) return null;

  const notStartedCount =
    summary.notStartedCount ??
    Math.max(0, summary.totalProblems - summary.solvedCount - summary.reviewCount);

  return (
    <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-5">
      {/* Overall Progress Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="vcc-heading-section text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-300">
              Curriculum Progress
            </h2>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="vcc-heading-main text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {summary.overallPercentage}%
            </span>
            <span className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {summary.solvedCount} of {summary.totalProblems} problems solved
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-800 dark:text-emerald-300">{summary.solvedCount}</div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Solved</div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <div>
              <div className="font-bold text-orange-800 dark:text-orange-300">{summary.reviewCount}</div>
              <div className="text-[10px] text-orange-700 dark:text-orange-400">Needs Review</div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center gap-2">
            <Circle className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <div>
              <div className="font-bold text-slate-700 dark:text-slate-200">{notStartedCount}</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400">Not Started</div>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Bar */}
      <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${summary.overallPercentage}%` }}
        />
      </div>

      {/* 10 Module Progress Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {summary.modules.map((mod) => {
          const isActive = Number(selectedModule) === mod.module;
          const modNotStarted =
            mod.notStarted ?? Math.max(0, mod.total - mod.solved - mod.review);
          return (
            <button
              key={mod.module}
              type="button"
              onClick={() => onSelectModule(isActive ? 'all' : String(mod.module))}
              className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                isActive
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                <span className="text-indigo-600 dark:text-indigo-400">Mod {mod.module}</span>
                <span className="vcc-text-primary text-slate-700 dark:text-slate-300">
                  {mod.percentage}%
                </span>
              </div>
              <div
                className="vcc-heading-module text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mb-1"
                title={mod.name}
              >
                {mod.shortName}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mb-1.5 flex items-center justify-between">
                <span>{mod.solved}S • {mod.review}R • {modNotStarted}N</span>
                <span>{mod.total}T</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${mod.percentage}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
