import { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  Clock,
  Filter,
  RotateCcw,
} from 'lucide-react';
import ProgressOverview from './ProgressOverview';

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  Hard: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

export default function ProblemHub({
  problems,
  modules,
  summary,
  onUpdateStatus,
  updatingLc,
}) {
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (selectedModule !== 'all' && p.module !== Number(selectedModule)) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (statusFilter === 'solved' && p.userStatus !== 'solved') return false;
      if (statusFilter === 'review' && p.userStatus !== 'review') return false;
      if (statusFilter === 'todo' && p.userStatus !== null) return false;
      if (q) {
        const hay = `${p.lcNumber} lc ${p.lcNumber} ${p.title} ${p.moduleName} ${p.primaryAlgorithm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, search, selectedModule, difficulty, statusFilter]);

  function openLeetCode(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleToggleSolved(e, problem) {
    e.stopPropagation();
    const next = problem.userStatus === 'solved' ? null : 'solved';
    onUpdateStatus(problem.lcNumber, next);
  }

  function handleToggleReview(e, problem) {
    e.stopPropagation();
    const next = problem.userStatus === 'review' ? null : 'review';
    onUpdateStatus(problem.lcNumber, next);
  }

  return (
    <div className="space-y-6">
      <ProgressOverview
        summary={summary}
        selectedModule={selectedModule}
        onSelectModule={setSelectedModule}
      />

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search LC #, title, or algorithm (e.g. LC 875, Rotated)..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All 10 Modules (104 Problems)</option>
              {modules.map((m) => (
                <option key={m.id} value={String(m.id)}>
                  Module {m.id}: {m.shortName}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="solved">Solved</option>
              <option value="review">Needs Review</option>
              <option value="todo">Not Started</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Showing <strong className="text-slate-800 dark:text-slate-200">{filtered.length}</strong> of {problems.length} curriculum problems • Click any problem row/card to open on LeetCode
          </span>
          {(search || selectedModule !== 'all' || difficulty !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedModule('all');
                setDifficulty('all');
                setStatusFilter('all');
              }}
              className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Problem List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          No problems match the current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((prob) => {
            const isSolved = prob.userStatus === 'solved';
            const isReview = prob.userStatus === 'review';
            const isBusy = updatingLc === prob.lcNumber;

            return (
              <div
                key={prob.lcNumber}
                role="link"
                tabIndex={0}
                onClick={() => openLeetCode(prob.url)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLeetCode(prob.url);
                  }
                }}
                className={`group rounded-2xl border p-4 transition cursor-pointer flex flex-col justify-between gap-3 shadow-sm hover:shadow-md ${
                  isSolved
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/60'
                    : isReview
                    ? 'bg-amber-50/40 dark:bg-amber-950/15 border-amber-200 dark:border-amber-900/60'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        LC {prob.lcNumber}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          DIFFICULTY_STYLES[prob.difficulty]
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                        Mod {prob.module}
                      </span>
                    </div>

                    <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition flex items-center gap-1.5">
                      <span className="truncate">{prob.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
                    </h3>

                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {prob.moduleName}
                      </span>
                      <span>•</span>
                      <span>{prob.primaryAlgorithm}</span>
                    </div>
                  </div>
                </div>

                {/* Action Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => handleToggleSolved(e, prob)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                        isSolved
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {isSolved ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" />
                      )}
                      {isSolved ? 'Solved' : 'Mark Solved'}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => handleToggleReview(e, prob)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                        isReview
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {isReview ? 'Needs Review' : 'Review'}
                    </button>
                  </div>

                  <a
                    href={prob.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    Solve <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

