import { useMemo, useState } from 'react';
import {
  Search,
  RotateCcw,
  ChevronDown,
  ChevronsUpDown,
} from 'lucide-react';
import ProgressOverview from './ProgressOverview';
import LeetCodeSyncCard from './LeetCodeSyncCard';
import ProblemTableRow from './shared/ProblemTableRow';
import {
  normalizeClientStatus,
  computeClientModuleStats,
} from '../utils/problemStatus';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'not_started', label: 'Not Started' },
  { id: 'review', label: 'Need Review' },
  { id: 'solved', label: 'Solved' },
  { id: 'sync_unavailable', label: 'Sync Unavailable' },
];

function getDifficultyCounts(list) {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  for (const item of list) {
    if (counts[item.difficulty] !== undefined) counts[item.difficulty] += 1;
  }
  return counts;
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
        const otherProblems = filteredInTopic.filter(
          (p) =>
            !coreProblems.includes(p) &&
            !homeworkProblems.includes(p)
        );

        const orderedProblems = [
          ...coreProblems,
          ...homeworkProblems,
          ...otherProblems,
        ];

        return {
          ...meta,
          allProblems: allInTopic,
          filteredProblems: filteredInTopic,
          orderedProblems,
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

  const hasHardProblems = useMemo(
    () => problems.some((p) => p.difficulty === 'Hard'),
    [problems]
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
    <div className="space-y-4 vcc-fade-in">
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

      {/* Problem List Section */}
      <section aria-label="DSA Practice Curriculum" className="space-y-3 pt-1">
        {/* Compact Section Header + Filter Toolbar */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="vcc-heading-main text-lg sm:text-[19px] font-semibold">
                DSA Problem Hub
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {modules.length || 10} topics • Showing{' '}
                <strong className="text-slate-700 dark:text-slate-200 tabular-nums">
                  {totalFilteredCount}
                </strong>{' '}
                of {problems.length}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              {isFiltering && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedModule('all');
                    setDifficulty('all');
                    setStatusFilter('all');
                  }}
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
              <button
                type="button"
                onClick={handleExpandAll}
                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
              >
                <ChevronsUpDown className="w-3.5 h-3.5" /> Expand All
              </button>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Search & Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search LC #, title, or concept..."
                aria-label="Search problems"
                className="vcc-input w-full pl-9 pr-3 py-2 text-sm placeholder:text-[#64748B]/75 dark:placeholder:text-[#94A3B8]/70"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                aria-label="Filter by topic"
                className="vcc-input w-full px-3 py-2 text-sm"
              >
                <option value="all">All Topics ({problems.length})</option>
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
                className="vcc-input w-full px-3 py-2 text-sm"
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                {hasHardProblems && <option value="Hard">Hard</option>}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="vcc-input w-full px-3 py-2 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="not_started">Not Started</option>
                <option value="review">Need Review</option>
                <option value="solved">Solved</option>
                {hasSyncUnavailable && <option value="sync_unavailable">Sync Unavailable</option>}
              </select>
            </div>
          </div>

          {/* Inline Status Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Quick status filters">
              {visibleStatusFilters.map((sf) => {
                const active = statusFilter === sf.id;
                return (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setStatusFilter(sf.id)}
                    className={`px-2.5 py-1 rounded-[3px] text-xs font-medium vcc-interactive cursor-pointer border ${
                      active
                        ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                        : 'border-transparent text-[#64748B] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#182235] hover:border-[#D8DEE8] dark:hover:border-[#293548] hover:text-[#101C3D] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {sf.label}
                  </button>
                );
              })}
            </div>

            {activeModuleStats && (
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {activeModuleStats.solved} Solved
                </span>
                <span className="font-medium text-orange-600 dark:text-orange-400 tabular-nums">
                  {activeModuleStats.review} Review
                </span>
                <span className="tabular-nums">
                  {activeModuleStats.notStarted} Remaining
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {activeModuleStats.percentage}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 10 Collapsible Topic Problem Tables */}
        {topicSections.length === 0 ? (
          <div className="vcc-panel p-10 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
            No problems match the current filters.
          </div>
        ) : (
          <div className="space-y-3">
            {topicSections.map((topic, idx) => {
              const isExpanded = isFiltering ? true : !collapsedTopics[topic.id];
              const solvedPct = topic.stats.total
                ? (topic.stats.solved / topic.stats.total) * 100
                : 0;
              const reviewPct = topic.stats.total
                ? (topic.stats.review / topic.stats.total) * 100
                : 0;

              return (
                <div
                  key={topic.id}
                  className="vcc-panel overflow-hidden"
                >
                  {/* Collapsible Topic Header */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleTopic(topic.id)}
                    className="w-full px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums shrink-0 w-5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="vcc-heading-module text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white truncate">
                          {topic.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] mt-0.5">
                          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                            {topic.allProblems.length} {topic.allProblems.length === 1 ? 'problem' : 'problems'}
                            {isFiltering && topic.filteredProblems.length !== topic.allProblems.length
                              ? ` (${topic.filteredProblems.length} shown)`
                              : ''}
                          </span>
                          {topic.difficultyCounts.Easy > 0 && (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                              {topic.difficultyCounts.Easy} Easy
                            </span>
                          )}
                          {topic.difficultyCounts.Medium > 0 && (
                            <span className="text-amber-600 dark:text-amber-400 font-medium tabular-nums">
                              {topic.difficultyCounts.Medium} Medium
                            </span>
                          )}
                          {topic.difficultyCounts.Hard > 0 && (
                            <span className="text-rose-600 dark:text-rose-400 font-medium tabular-nums">
                              {topic.difficultyCounts.Hard} Hard
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <div className="flex items-center gap-2 text-xs tabular-nums">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {topic.stats.solved}/{topic.stats.total}
                        </span>
                        {topic.stats.review > 0 && (
                          <span className="hidden md:inline text-[11px] text-orange-600 dark:text-orange-400">
                            ({topic.stats.review} review)
                          </span>
                        )}
                      </div>
                      <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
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
                      <ChevronDown
                        className="w-4 h-4 text-slate-400 vcc-chevron shrink-0"
                        data-open={isExpanded}
                      />
                    </div>
                  </button>

                  {/* Compact Table of Problems */}
                  <div className="vcc-collapse" data-open={isExpanded}>
                    <div className="vcc-collapse-inner">
                      <div className="border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#E5EAF2] dark:border-[#293548] bg-[#F7F8FC] dark:bg-[#182235]/60 text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                              <th scope="col" className="py-2 pl-4 pr-2 w-10">
                                <span className="sr-only">Status</span>
                              </th>
                              <th scope="col" className="py-2 px-2 w-16">#</th>
                              <th scope="col" className="py-2 px-2">Problem</th>
                              <th scope="col" className="hidden md:table-cell py-2 px-3">Concept</th>
                              <th scope="col" className="py-2 px-2 w-20">Difficulty</th>
                              <th scope="col" className="py-2 pl-2 pr-4 text-right whitespace-nowrap">
                                Link
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {topic.orderedProblems.map((prob) => (
                              <ProblemTableRow
                                key={prob.entryKey || prob.lcNumber}
                                prob={prob}
                                onOpenProblem={onOpenProblem}
                              />
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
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
