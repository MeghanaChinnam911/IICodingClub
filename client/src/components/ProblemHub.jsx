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
  Layers,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
} from 'lucide-react';
import ProgressOverview from './ProgressOverview';
import LeetCodeSyncCard from './LeetCodeSyncCard';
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

function getDifficultyCounts(list) {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  for (const item of list) {
    if (counts[item.difficulty] !== undefined) counts[item.difficulty] += 1;
  }
  return counts;
}

function ProblemCard({ prob, onOpenProblem }) {
  const statusMeta = getStatusMeta(prob.userStatus);
  const isSolved = statusMeta.key === 'solved';
  const isReview = statusMeta.key === 'review';
  const isUnavailable = statusMeta.key === 'sync_unavailable';

  return (
    <div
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
            </div>

            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
            >
              <StatusIcon statusKey={statusMeta.key} />
              {statusMeta.label}
            </span>
          </div>

          <h4 className="vcc-heading-module font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition flex items-center gap-1.5">
            <span className="truncate">{prob.title}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
          </h4>

          {prob.primaryAlgorithm && (
            <div className="vcc-text-secondary text-xs text-slate-500 dark:text-slate-400">
              <span>{prob.primaryAlgorithm}</span>
            </div>
          )}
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
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
        >
          Open on LeetCode <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

export default function ProblemHub({
  user,
  problems,
  modules,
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
  const [difficulty, setDifficulty] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [collapsedTopics, setCollapsedTopics] = useState({});

  const hasSyncUnavailable = useMemo(
    () => problems.some((p) => normalizeClientStatus(p.userStatus) === 'sync_unavailable'),
    [problems]
  );

  const visibleStatusFilters = hasSyncUnavailable
    ? STATUS_FILTERS
    : STATUS_FILTERS.filter((f) => f.id !== 'sync_unavailable');

  const isFiltering =
    Boolean(search.trim()) ||
    selectedModule !== 'all' ||
    difficulty !== 'all' ||
    statusFilter !== 'all';

  const topicSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    const modMetaMap = new Map((modules || []).map((m) => [m.id, m]));
    const modIds =
      modules.length > 0
        ? modules.map((m) => m.id)
        : Array.from(new Set(problems.map((p) => p.module))).sort((a, b) => a - b);

    return modIds
      .filter((id) => selectedModule === 'all' || id === Number(selectedModule))
      .map((id) => {
        const meta = modMetaMap.get(id) || {
          id,
          name: problems.find((p) => p.module === id)?.moduleName || 'DSA Topic',
        };

        const allInTopic = problems
          .filter((p) => p.module === id)
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        const filteredInTopic = allInTopic.filter((p) => {
          const normStatus = normalizeClientStatus(p.userStatus);
          if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
          if (statusFilter === 'solved' && normStatus !== 'solved') return false;
          if (statusFilter === 'review' && normStatus !== 'review') return false;
          if (statusFilter === 'sync_unavailable' && normStatus !== 'sync_unavailable') return false;
          if (statusFilter === 'not_started' && normStatus !== null) return false;
          if (q) {
            const hay = `${p.lcNumber} lc ${p.lcNumber} ${p.title} ${p.moduleName} ${p.subtopic || ''} ${p.primaryAlgorithm || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        const coreProblems = filteredInTopic.filter(
          (p) => (p.subtopic || '').toLowerCase() === 'core problems' || p.subtopicOrder === 1
        );
        const homeworkProblems = filteredInTopic.filter(
          (p) => (p.subtopic || '').toLowerCase() === 'homework problems' || p.subtopicOrder === 2
        );

        return {
          ...meta,
          allProblems: allInTopic,
          filteredProblems: filteredInTopic,
          coreProblems,
          homeworkProblems,
          stats: computeClientModuleStats(allInTopic),
          difficultyCounts: getDifficultyCounts(allInTopic),
        };
      })
      .filter((t) => (isFiltering ? t.filteredProblems.length > 0 : t.allProblems.length > 0));
  }, [problems, modules, search, selectedModule, difficulty, statusFilter, isFiltering]);

  const totalFilteredCount = useMemo(
    () => topicSections.reduce((sum, t) => sum + t.filteredProblems.length, 0),
    [topicSections]
  );

  const activeModuleStats = useMemo(() => {
    if (selectedModule === 'all') return null;
    const modNum = Number(selectedModule);
    const modProblems = problems.filter((p) => p.module === modNum);
    const modInfo = modules.find((m) => m.id === modNum);
    return {
      module: modNum,
      name: modInfo?.name || 'DSA Topic',
      ...computeClientModuleStats(modProblems),
    };
  }, [problems, modules, selectedModule]);

  function toggleTopic(topicId) {
    setCollapsedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  }

  function handleExpandAll() {
    setCollapsedTopics({});
  }

  function handleCollapseAll() {
    const next = {};
    for (const t of topicSections) {
      next[t.id] = true;
    }
    setCollapsedTopics(next);
  }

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
      />

      {/* DSA Curriculum (10 Topics, 100 Problems) */}
      <section aria-label="DSA Practice Curriculum" className="space-y-4">
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-900/70 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                DSA Curriculum
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {modules.length || 10} Topics • {problems.length} Problems
              </span>
            </div>
            <h2 className="vcc-heading-main text-lg sm:text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              DSA Problem Hub
            </h2>
            <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Practice Core Problems are organized across all 10 DSA topics.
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
                placeholder="Search LC #, title, or topic (e.g. LC 1, Two Sum, Hashing)..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                aria-label="Filter by topic"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Topics ({problems.length} Problems)</option>
                {modules.map((m) => (
                  <option key={m.id} value={String(m.id)}>
                    {m.name}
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

          {/* Quick Status Filter Pills + Expand/Collapse */}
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

            <div className="flex flex-wrap items-center gap-2">
              {isFiltering && (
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
              <button
                type="button"
                onClick={handleExpandAll}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-indigo-400 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <ChevronsUpDown className="w-3 h-3" /> Expand All
              </button>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-indigo-400 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="vcc-text-secondary flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              Showing <strong className="vcc-text-primary text-slate-800 dark:text-slate-200">{totalFilteredCount}</strong> of {problems.length} problems • Click any problem to open on LeetCode
            </span>
          </div>

          {activeModuleStats && (
            <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="vcc-heading-section font-semibold text-slate-800 dark:text-slate-200">
                {activeModuleStats.name}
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

        {/* 10 Topic Sections */}
        {topicSections.length === 0 ? (
          <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
            No problems match the current filters.
          </div>
        ) : (
          <div className="space-y-4">
            {topicSections.map((topic) => {
              const isExpanded = isFiltering ? true : !collapsedTopics[topic.id];

              return (
                <div
                  key={topic.id}
                  className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                >
                  {/* Topic Section Heading */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleTopic(topic.id)}
                    className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition cursor-pointer"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <h3 className="vcc-heading-module text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {topic.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {topic.allProblems.length} {topic.allProblems.length === 1 ? 'Problem' : 'Problems'}
                          {isFiltering && topic.filteredProblems.length !== topic.allProblems.length
                            ? ` (${topic.filteredProblems.length} shown)`
                            : ''}
                        </span>
                        {topic.difficultyCounts.Easy > 0 && (
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLES.Easy}`}>
                            {topic.difficultyCounts.Easy} Easy
                          </span>
                        )}
                        {topic.difficultyCounts.Medium > 0 && (
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLES.Medium}`}>
                            {topic.difficultyCounts.Medium} Medium
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <div className="text-right text-xs">
                        <div className="font-bold text-emerald-700 dark:text-emerald-400">
                          {topic.stats.solved}/{topic.stats.total} Solved
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {topic.stats.review} Review • {topic.stats.notStarted} Todo
                        </div>
                      </div>
                      <div className="w-20 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${topic.stats.percentage}%` }}
                        />
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {/* Core Problems & Homework Problems */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 dark:border-slate-800 p-4 sm:p-5 space-y-5 bg-slate-50/40 dark:bg-slate-950/30">
                      {topic.coreProblems.length > 0 && (
                        <div className="space-y-3">
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {topic.coreProblems.map((prob) => (
                              <ProblemCard
                                key={prob.entryKey || prob.lcNumber}
                                prob={prob}
                                onOpenProblem={onOpenProblem}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {topic.homeworkProblems.length > 0 && (
                        <div className="space-y-3">
                          {/* <div className="flex items-center gap-2">
                            <h4 className="vcc-heading-section text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                              Homework Problems
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                              {topic.homeworkProblems.length}
                            </span>
                          </div> */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {topic.homeworkProblems.map((prob) => (
                              <ProblemCard
                                key={prob.entryKey || prob.lcNumber}
                                prob={prob}
                                onOpenProblem={onOpenProblem}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
