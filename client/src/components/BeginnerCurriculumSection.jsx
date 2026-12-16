import { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  GraduationCap,
  ChevronsUpDown,
} from 'lucide-react';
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

const DIFFICULTY_FILTERS = ['all', 'Easy', 'Medium', 'Hard'];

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

export default function BeginnerCurriculumSection({
  problems = [],
  topics = [],
  onOpenProblem,
  selectedTopicFilter = 'all',
  onSelectTopicFilter,
  title = 'Beginner Level LeetCode Problem List',
  subtitle = 'Python-friendly practice collection across 8 topics and 50 curated entries.',
}) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedTopics, setExpandedTopics] = useState({ 1: true });

  const hasSyncUnavailable = useMemo(
    () => problems.some((p) => normalizeClientStatus(p.userStatus) === 'sync_unavailable'),
    [problems]
  );

  const visibleStatusFilters = hasSyncUnavailable
    ? STATUS_FILTERS
    : STATUS_FILTERS.filter((f) => f.id !== 'sync_unavailable');

  const isFiltering =
    Boolean(search.trim()) ||
    difficulty !== 'all' ||
    statusFilter !== 'all' ||
    selectedTopicFilter !== 'all';

  const overallStats = useMemo(() => computeClientModuleStats(problems), [problems]);
  const overallDifficulty = useMemo(() => getDifficultyCounts(problems), [problems]);

  const structuredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    const topicMetaMap = new Map((topics || []).map((t) => [t.id, t]));

    const topicIds =
      topics.length > 0
        ? topics.map((t) => t.id)
        : Array.from(new Set(problems.map((p) => p.module))).sort((a, b) => a - b);

    return topicIds
      .filter((tid) => selectedTopicFilter === 'all' || tid === Number(selectedTopicFilter))
      .map((tid) => {
        const meta = topicMetaMap.get(tid) || {
          id: tid,
          name:
            problems.find((p) => p.module === tid)?.moduleName || `Topic ${tid}`,
          description: '',
        };

        const allInTopic = problems
          .filter((p) => p.module === tid)
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        const filteredInTopic = allInTopic.filter((p) => {
          const normStatus = normalizeClientStatus(p.userStatus);
          if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
          if (statusFilter === 'solved' && normStatus !== 'solved') return false;
          if (statusFilter === 'review' && normStatus !== 'review') return false;
          if (statusFilter === 'sync_unavailable' && normStatus !== 'sync_unavailable') return false;
          if (statusFilter === 'not_started' && normStatus !== null) return false;
          if (q) {
            const hay = `${p.lcNumber} lc ${p.lcNumber} ${p.title} ${p.moduleName} ${p.primaryAlgorithm || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        return {
          ...meta,
          allProblems: allInTopic,
          filteredProblems: filteredInTopic,
          stats: computeClientModuleStats(allInTopic),
          difficultyCounts: getDifficultyCounts(allInTopic),
        };
      })
      .filter((t) => (isFiltering ? t.filteredProblems.length > 0 : true));
  }, [problems, topics, search, difficulty, statusFilter, selectedTopicFilter, isFiltering]);

  const totalMatchingCount = useMemo(
    () => structuredTopics.reduce((sum, t) => sum + t.filteredProblems.length, 0),
    [structuredTopics]
  );

  function toggleTopic(tid) {
    setExpandedTopics((prev) => ({ ...prev, [tid]: !prev[tid] }));
  }

  function handleExpandAll() {
    const nextTopics = {};
    for (const t of structuredTopics) {
      nextTopics[t.id] = true;
    }
    setExpandedTopics(nextTopics);
  }

  function handleCollapseAll() {
    const nextTopics = {};
    for (const t of structuredTopics) {
      nextTopics[t.id] = false;
    }
    setExpandedTopics(nextTopics);
  }

  function resetFilters() {
    setSearch('');
    setDifficulty('all');
    setStatusFilter('all');
    if (onSelectTopicFilter) onSelectTopicFilter('all');
  }

  return (
    <section
      aria-label="Beginner Level LeetCode Problem List"
      className="space-y-4"
    >
      {/* Section Header Banner */}
      <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200 dark:border-emerald-900/70 p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Section 1: Beginner Topics
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {topics.length || 8} Main Topics • {problems.length} Listed Entries
              </span>
            </div>
            <h2 className="vcc-heading-main text-lg sm:text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              {title}
            </h2>
            <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              {overallStats.solved}/{overallStats.total} Solved ({overallStats.percentage}%)
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              <span className={`px-2 py-1 rounded-lg border ${DIFFICULTY_STYLES.Easy}`}>
                Easy: {overallDifficulty.Easy}
              </span>
              {overallDifficulty.Medium > 0 && (
                <span className={`px-2 py-1 rounded-lg border ${DIFFICULTY_STYLES.Medium}`}>
                  Medium: {overallDifficulty.Medium}
                </span>
              )}
              {overallDifficulty.Hard > 0 && (
                <span className={`px-2 py-1 rounded-lg border ${DIFFICULTY_STYLES.Hard}`}>
                  Hard: {overallDifficulty.Hard}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Search + Difficulty + Status + Expand/Collapse Controls */}
        <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Beginner LC ID or title (e.g. 1480, Two Sum)..."
                aria-label="Search beginner problems"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={selectedTopicFilter}
                onChange={(e) => onSelectTopicFilter && onSelectTopicFilter(e.target.value)}
                aria-label="Filter beginner problems by topic"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">All 8 Beginner Topics ({problems.length} Entries)</option>
                {topics.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.id}. {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
              {DIFFICULTY_FILTERS.map((diff) => {
                const active = difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {diff === 'all' ? 'All Levels' : diff}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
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
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Showing <strong className="text-slate-800 dark:text-slate-200">{totalMatchingCount}</strong> of {problems.length} entries
              </span>
              {isFiltering && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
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
        </div>
      </div>

      {/* 8 Expandable Main Topic Cards — Questions Directly Inside Each Topic */}
      {structuredTopics.length === 0 ? (
        <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          No beginner questions match the selected search or filters.
        </div>
      ) : (
        <div className="space-y-3">
          {structuredTopics.map((topic) => {
            const isTopicExpanded = isFiltering ? true : Boolean(expandedTopics[topic.id]);
            const displayedProblems = isFiltering ? topic.filteredProblems : topic.allProblems;

            return (
              <div
                key={topic.id}
                className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
              >
                {/* Topic Header Button */}
                <button
                  type="button"
                  aria-expanded={isTopicExpanded}
                  onClick={() => toggleTopic(topic.id)}
                  className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        Topic {topic.id}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {topic.allProblems.length} {topic.allProblems.length === 1 ? 'Question' : 'Questions'}
                        {isFiltering && topic.filteredProblems.length !== topic.allProblems.length
                          ? ` (${topic.filteredProblems.length} shown)`
                          : ''}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLES.Easy}`}>
                        {topic.difficultyCounts.Easy} Easy
                      </span>
                      {topic.difficultyCounts.Medium > 0 && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLES.Medium}`}>
                          {topic.difficultyCounts.Medium} Medium
                        </span>
                      )}
                      {topic.difficultyCounts.Hard > 0 && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLES.Hard}`}>
                          {topic.difficultyCounts.Hard} Hard
                        </span>
                      )}
                    </div>
                    <h3 className="vcc-heading-module text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {topic.id}. {topic.name}
                    </h3>
                    {topic.description && (
                      <p className="vcc-text-secondary text-xs text-slate-500 dark:text-slate-400">
                        {topic.description}
                      </p>
                    )}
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
                    {isTopicExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </button>

                {/* Direct Questions Grid (No Subtopics / No Subheadings) */}
                {isTopicExpanded && (
                  <div className="border-t border-slate-100 dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/40 dark:bg-slate-950/30">
                    {displayedProblems.map((prob) => {
                      const statusMeta = getStatusMeta(prob.userStatus);
                      const isSolved = statusMeta.key === 'solved';
                      const isReview = statusMeta.key === 'review';
                      const isUnavailable = statusMeta.key === 'sync_unavailable';

                      return (
                        <div
                          key={prob.entryKey || `${prob.module}-${prob.order}-${prob.lcNumber}`}
                          role="link"
                          tabIndex={0}
                          onClick={() => onOpenProblem && onOpenProblem(prob)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (onOpenProblem) onOpenProblem(prob);
                            }
                          }}
                          className={`group rounded-xl border p-3.5 transition cursor-pointer flex flex-col justify-between gap-2.5 ${
                            isSolved
                              ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/60'
                              : isReview
                              ? 'bg-orange-50/40 dark:bg-orange-950/15 border-orange-200 dark:border-orange-900/60'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {prob.pdfNumber && (
                                  <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                                    #{prob.pdfNumber}
                                  </span>
                                )}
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
                                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                              >
                                <StatusIcon statusKey={statusMeta.key} />
                                {statusMeta.label}
                              </span>
                            </div>

                            <h4 className="vcc-heading-module font-semibold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition flex items-center gap-1.5">
                              <span>{prob.title}</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
                            </h4>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 gap-2">
                            <span className="vcc-text-secondary text-[11px] text-slate-500 dark:text-slate-400">
                              {isSolved
                                ? 'Verified Accepted on LeetCode'
                                : isReview
                                ? 'Attempted — awaiting Accepted'
                                : isUnavailable
                                ? 'Sync unavailable'
                                : prob.primaryAlgorithm || 'Practice on LeetCode'}
                            </span>

                            <a
                              href={prob.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (onOpenProblem) onOpenProblem(prob);
                                else window.open(prob.url, '_blank', 'noopener,noreferrer');
                              }}
                              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
                            >
                              Open LeetCode <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
