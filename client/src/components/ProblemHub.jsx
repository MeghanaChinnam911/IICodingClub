import { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Filter,
  RotateCcw,
  Binary,
} from 'lucide-react';
import ProgressOverview from './ProgressOverview';
import LeetCodeSyncCard from './LeetCodeSyncCard';
import BeginnerCurriculumSection from './BeginnerCurriculumSection';
import {
  getStatusMeta,
  normalizeClientStatus,
  computeClientModuleStats,
} from '../utils/problemStatus';

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  Hard: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'not_started', label: 'Not Started' },
  { id: 'review', label: 'Need Review' },
  { id: 'solved', label: 'Solved' },
  { id: 'sync_unavailable', label: 'Sync Unavailable' },
];

function StatusIcon({ statusKey }) {
  if (statusKey === 'solved') return <CheckCircle2 className="w-3.5 h-3.5" />;
  if (statusKey === 'review') return <Clock className="w-3.5 h-3.5" />;
  if (statusKey === 'sync_unavailable') return <AlertTriangle className="w-3.5 h-3.5" />;
  return <Circle className="w-3.5 h-3.5" />;
}

export default function ProblemHub({
  user,
  problems,
  modules,
  beginnerTopics = [],
  summary,
  syncingLc,
  syncFeedback,
  onSaveLeetCodeUsername,
  onSyncNow,
  onOpenProblem,
  onOpenProfile,
}) {
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  const [selectedBeginnerTopic, setSelectedBeginnerTopic] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const beginnerProblems = useMemo(
    () => problems.filter((p) => p.curriculum === 'beginner'),
    [problems]
  );

  const advancedProblems = useMemo(
    () => problems.filter((p) => p.curriculum !== 'beginner'),
    [problems]
  );

  const hasSyncUnavailable = useMemo(
    () => advancedProblems.some((p) => normalizeClientStatus(p.userStatus) === 'sync_unavailable'),
    [advancedProblems]
  );

  const visibleStatusFilters = hasSyncUnavailable
    ? STATUS_FILTERS
    : STATUS_FILTERS.filter((f) => f.id !== 'sync_unavailable');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return advancedProblems.filter((p) => {
      const normStatus = normalizeClientStatus(p.userStatus);
      if (selectedModule !== 'all' && p.module !== Number(selectedModule)) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (statusFilter === 'solved' && normStatus !== 'solved') return false;
      if (statusFilter === 'review' && normStatus !== 'review') return false;
      if (statusFilter === 'sync_unavailable' && normStatus !== 'sync_unavailable') return false;
      if (statusFilter === 'not_started' && normStatus !== null) return false;
      if (q) {
        const hay = `${p.lcNumber} lc ${p.lcNumber} ${p.title} ${p.moduleName} ${p.primaryAlgorithm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [advancedProblems, search, selectedModule, difficulty, statusFilter]);

  const activeModuleStats = useMemo(() => {
    if (selectedModule === 'all') return null;
    const modNum = Number(selectedModule);
    const modProblems = advancedProblems.filter((p) => p.module === modNum);
    const modInfo = modules.find((m) => m.id === modNum);
    return {
      module: modNum,
      name: modInfo?.name || `Module ${modNum}`,
      ...computeClientModuleStats(modProblems),
    };
  }, [advancedProblems, modules, selectedModule]);

  return (
    <div className="space-y-8">
      <LeetCodeSyncCard
        user={user}
        summary={summary}
        syncing={syncingLc}
        syncFeedback={syncFeedback}
        onSaveUsername={onSaveLeetCodeUsername}
        onSyncNow={onSyncNow}
        onOpenProfile={onOpenProfile}
      />

      <ProgressOverview
        summary={summary}
        selectedModule={selectedModule}
        onSelectModule={setSelectedModule}
        selectedBeginnerTopic={selectedBeginnerTopic}
        onSelectBeginnerTopic={setSelectedBeginnerTopic}
      />

      {/* SECTION 1: Beginner Level LeetCode Problem List */}
      {beginnerProblems.length > 0 && (
        <BeginnerCurriculumSection
          problems={beginnerProblems}
          topics={beginnerTopics}
          onOpenProblem={onOpenProblem}
          selectedTopicFilter={selectedBeginnerTopic}
          onSelectTopicFilter={setSelectedBeginnerTopic}
        />
      )}

      {/* SECTION 2: Advanced DSA Problems (10 Binary Search Modules) */}
      <section aria-label="Advanced DSA Problems" className="space-y-4">
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-900/70 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Section 2: Advanced DSA Modules
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                10 Binary Search Modules • {advancedProblems.length} Problems
              </span>
            </div>
            <h2 className="vcc-heading-main text-lg sm:text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Binary className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              Advanced DSA Problems
            </h2>
            <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Complete 10-module Binary Search problem track from fundamentals to competitive hybrid problems.
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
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
                aria-label="Filter by module"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All 10 Modules ({advancedProblems.length} Problems)</option>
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
                aria-label="Filter by difficulty"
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
                aria-label="Filter by status"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Statuses</option>
                <option value="not_started">Not Started</option>
                <option value="review">Need Review</option>
                <option value="solved">Solved</option>
                {hasSyncUnavailable && <option value="sync_unavailable">Sync Unavailable</option>}
              </select>
            </div>
          </div>

          {/* Quick Status Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {visibleStatusFilters.map((sf) => {
                const active = statusFilter === sf.id;
                return (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setStatusFilter(sf.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {sf.label}
                  </button>
                );
              })}
            </div>

            {(search || selectedModule !== 'all' || difficulty !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedModule('all');
                  setDifficulty('all');
                  setStatusFilter('all');
                }}
                className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="vcc-text-secondary flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              Showing <strong className="vcc-text-primary text-slate-800 dark:text-slate-200">{filtered.length}</strong> of {advancedProblems.length} Binary Search problems • Click any problem to open on LeetCode
            </span>
          </div>

          {activeModuleStats && (
            <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="vcc-heading-section font-semibold text-slate-800 dark:text-slate-200">
                Module {activeModuleStats.module}: {activeModuleStats.name}
              </span>
              <div className="flex flex-wrap items-center gap-3 font-medium">
                <span>{activeModuleStats.total} Total</span>
                <span className="text-emerald-700 dark:text-emerald-400">{activeModuleStats.solved} Solved</span>
                <span className="text-orange-700 dark:text-orange-400">{activeModuleStats.review} Need Review</span>
                <span className="text-slate-600 dark:text-slate-400">{activeModuleStats.notStarted} Not Started</span>
                <span className="font-bold text-indigo-700 dark:text-indigo-300">
                  Completion: {activeModuleStats.percentage}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Problem List */}
        {filtered.length === 0 ? (
          <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
            No problems match the current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((prob) => {
              const statusMeta = getStatusMeta(prob.userStatus);
              const isSolved = statusMeta.key === 'solved';
              const isReview = statusMeta.key === 'review';
              const isUnavailable = statusMeta.key === 'sync_unavailable';

              return (
                <div
                  key={prob.entryKey || prob.lcNumber}
                  role="link"
                  tabIndex={0}
                  onClick={() => onOpenProblem(prob)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenProblem(prob);
                    }
                  }}
                  className={`group rounded-2xl border p-4 transition cursor-pointer flex flex-col justify-between gap-3 shadow-sm hover:shadow-md ${
                    isSolved
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/60'
                      : isReview
                      ? 'bg-orange-50/40 dark:bg-orange-950/15 border-orange-200 dark:border-orange-900/60'
                      : 'vcc-card bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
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

                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                        >
                          <StatusIcon statusKey={statusMeta.key} />
                          {statusMeta.label}
                        </span>
                      </div>

                      <h3 className="vcc-heading-module font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition flex items-center gap-1.5">
                        <span className="truncate">{prob.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
                      </h3>

                      <div className="vcc-text-secondary text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="vcc-text-primary font-medium text-slate-700 dark:text-slate-300">
                          {prob.moduleName}
                        </span>
                        <span>•</span>
                        <span>{prob.primaryAlgorithm}</span>
                      </div>
                    </div>
                  </div>

                  {/* Read-only Footer & LeetCode Link */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 gap-2">
                    <span className="vcc-text-secondary text-[11px] text-slate-500 dark:text-slate-400">
                      {isSolved
                        ? 'Verified Accepted on LeetCode'
                        : isReview
                        ? 'Attempted — awaiting Accepted submission'
                        : isUnavailable
                        ? 'Status unverified while sync is unavailable'
                        : 'Click to open on LeetCode'}
                    </span>

                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onOpenProblem(prob);
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      Open on LeetCode <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
