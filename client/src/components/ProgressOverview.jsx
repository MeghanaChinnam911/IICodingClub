import { CheckCircle2, Clock, Target } from 'lucide-react';

export default function ProgressOverview({ summary, selectedModule, onSelectModule }) {
  if (!summary) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-5">
      {/* Overall Progress Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Curriculum Progress
            </h2>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {summary.overallPercentage}%
            </span>
            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {summary.solvedCount} of {summary.totalProblems} problems solved
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-800 dark:text-emerald-300">{summary.solvedCount}</div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400">Solved</div>
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <div>
              <div className="font-bold text-amber-800 dark:text-amber-300">{summary.reviewCount}</div>
              <div className="text-[10px] text-amber-600 dark:text-amber-400">Needs Review</div>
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
                <span className="text-slate-600 dark:text-slate-300">
                  {mod.solved}/{mod.total}
                </span>
              </div>
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate mb-1.5" title={mod.name}>
                {mod.shortName}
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

