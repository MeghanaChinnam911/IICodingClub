import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  ChevronDown,
  ChevronsUpDown,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import {
  normalizeClientStatus,
  computeClientModuleStats,
} from '../utils/problemStatus';
import ProblemTableRow from './shared/ProblemTableRow';

const STATUS_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'not_started', label: 'Not Started' },
  { id: 'review', label: 'Need Review' },
  { id: 'solved', label: 'Solved' },
];

function ConceptAccordionItem({ point }) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [suppressedHover, setSuppressedHover] = useState(false);

  const isOpen = pinned || (hovered && !suppressedHover);

  function handleToggle() {
    if (isOpen) {
      setPinned(false);
      if (hovered) setSuppressedHover(true);
    } else {
      setPinned(true);
      setSuppressedHover(false);
    }
  }

  function handleMouseEnter() {
    setHovered(true);
  }

  function handleMouseLeave() {
    setHovered(false);
    setSuppressedHover(false);
  }

  return (
    <div
      className="border-b border-slate-100 dark:border-slate-800/80 last:border-b-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={handleToggle}
        className={`w-full py-2.5 px-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer rounded-[2px] ${
          isOpen
            ? 'bg-[#F7F8FC] dark:bg-[#182235]/70'
            : 'hover:bg-[#F7F8FC]/80 dark:hover:bg-[#182235]/40'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
              isOpen ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-slate-300 dark:bg-slate-600'
            }`}
            aria-hidden="true"
          />
          <span
            className={`text-xs sm:text-sm font-medium transition-colors ${
              isOpen
                ? 'text-indigo-700 dark:text-indigo-300'
                : 'text-slate-800 dark:text-slate-200'
            }`}
          >
            {point.title}
          </span>
        </span>
        <ChevronDown
          className="w-3.5 h-3.5 text-slate-400 vcc-chevron shrink-0"
          data-open={isOpen}
        />
      </button>

      <div className="vcc-collapse" data-open={isOpen}>
        <div className="vcc-collapse-inner">
          <p className="pl-6 pr-4 pb-3 pt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {point.detail}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SyllabusView({ problems = [], onOpenProblem }) {
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [expandedTopics, setExpandedTopics] = useState({});
  const [expandedProblems, setExpandedProblems] = useState({});
  const [problemStatusFilter, setProblemStatusFilter] = useState({});
  const [problemDifficultyFilter, setProblemDifficultyFilter] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/syllabus')
      .then((res) => {
        if (active) setSyllabus(res.syllabus || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load syllabus.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep syllabus problem statuses synchronized with App.jsx state (single source of truth)
  const liveProblemByLc = useMemo(
    () => new Map(problems.map((p) => [p.lcNumber, p])),
    [problems]
  );

  function toggleTopic(modId) {
    setExpandedTopics((prev) => ({ ...prev, [modId]: !prev[modId] }));
  }

  function toggleProblemList(modId) {
    setExpandedProblems((prev) => ({ ...prev, [modId]: !prev[modId] }));
  }

  function handleExpandAllTopics() {
    const next = {};
    for (const m of syllabus) next[m.module] = true;
    setExpandedTopics(next);
  }

  function handleCollapseAllTopics() {
    setExpandedTopics({});
  }

  const visibleModules = syllabus.filter(
    (m) => moduleFilter === 'all' || m.module === Number(moduleFilter)
  );

  return (
    <div className="space-y-4 vcc-fade-in">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 py-1">
        <div className="space-y-1">
          <h1 className="vcc-heading-main text-xl sm:text-[24px] font-semibold flex items-center gap-2 tracking-tight">
            <Compass className="w-5 h-5 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
            DSA Curriculum Syllabus
          </h1>
          <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Browse all {syllabus.length || 10} topics. Hover or click any concept to inspect its explanation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <select
            value={moduleFilter}
            onChange={(e) => {
              const val = e.target.value;
              setModuleFilter(val);
              if (val !== 'all') {
                setExpandedTopics((prev) => ({ ...prev, [Number(val)]: true }));
              }
            }}
            aria-label="Select syllabus topic"
            className="vcc-input px-3 py-1.5 text-xs font-medium"
          >
            <option value="all">All {syllabus.length || 10} Topics</option>
            {syllabus.map((m) => (
              <option key={m.module} value={String(m.module)}>
                {m.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleExpandAllTopics}
              className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3.5 h-3.5" /> Expand All
            </button>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={handleCollapseAllTopics}
              className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading syllabus &amp; topic resources...
        </div>
      ) : error ? (
        <div className="vcc-panel border-rose-300 dark:border-rose-900/60 p-6 text-center text-xs sm:text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      ) : (
        <div className="vcc-panel divide-y divide-[#D8DEE8] dark:divide-[#293548] overflow-hidden">
          {visibleModules.map((mod, idx) => {
            const mergedProblems = (mod.problems || []).map((p) => {
              const live = liveProblemByLc.get(p.lcNumber);
              return live ? { ...p, userStatus: live.userStatus } : p;
            });

            const stats = computeClientModuleStats(mergedProblems);
            const isTopicOpen = moduleFilter !== 'all' ? true : Boolean(expandedTopics[mod.module]);
            const showProblems = expandedProblems[mod.module] !== undefined
              ? Boolean(expandedProblems[mod.module])
              : true;
            const activeStatusFilter = problemStatusFilter[mod.module] || 'all';
            const activeDifficultyFilter = problemDifficultyFilter[mod.module] || 'all';

            const filteredProblems = mergedProblems.filter((p) => {
              const normStatus = normalizeClientStatus(p.userStatus);
              if (activeDifficultyFilter !== 'all' && p.difficulty !== activeDifficultyFilter) {
                return false;
              }
              if (activeStatusFilter === 'solved' && normStatus !== 'solved') return false;
              if (activeStatusFilter === 'review' && normStatus !== 'review') return false;
              if (activeStatusFilter === 'not_started' && normStatus !== null) return false;
              return true;
            });

            const aboutText = mod.about || mod.definition || '';
            const keyPoints = mod.keyPoints || [];
            const sectionHeading = mod.sectionHeading || mod.coreTopic || mod.name;
            const solvedPct = stats.total ? (stats.solved / stats.total) * 100 : 0;
            const reviewPct = stats.total ? (stats.review / stats.total) * 100 : 0;

            return (
              <section key={mod.module} className="overflow-hidden">
                {/* Topic Accordion Header */}
                <button
                  type="button"
                  aria-expanded={isTopicOpen}
                  onClick={() => toggleTopic(mod.module)}
                  className="w-full px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums shrink-0 mt-0.5 sm:mt-0 w-5">
                      {String(mod.module || idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h2 className="vcc-heading-module text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug">
                        {mod.name}
                      </h2>
                      {mod.coreTopic && (
                        <p className="vcc-text-secondary text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {mod.coreTopic}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <div className="hidden md:flex items-center gap-2 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      <span>{keyPoints.length} concepts</span>
                      <span aria-hidden="true">•</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {stats.solved}/{stats.total} solved
                      </span>
                    </div>
                    <span className="md:hidden text-[11px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {stats.solved}/{stats.total}
                    </span>
                    <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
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
                      data-open={isTopicOpen}
                    />
                  </div>
                </button>

                {/* Topic Body */}
                <div className="vcc-collapse" data-open={isTopicOpen}>
                  <div className="vcc-collapse-inner">
                    <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-5 bg-slate-50/40 dark:bg-slate-950/25">
                      {/* Topic Overview & Expandable Core Concepts */}
                      {(aboutText || keyPoints.length > 0) && (
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#4F46E5] dark:text-[#818CF8]">
                            <BookOpen className="w-3.5 h-3.5 shrink-0" />
                            <span>{sectionHeading}</span>
                          </div>

                          {aboutText && (
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
                              {aboutText}
                            </p>
                          )}

                          {keyPoints.length > 0 && (
                            <div className="rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] px-1 py-0.5">
                              {keyPoints.map((pt, ptIdx) => (
                                <ConceptAccordionItem key={`${mod.module}-${ptIdx}`} point={pt} />
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Associated Practice Problems */}
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          aria-expanded={showProblems}
                          onClick={() => toggleProblemList(mod.module)}
                          className="w-full flex flex-wrap items-center justify-between gap-2 py-1.5 text-left cursor-pointer group"
                        >
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              Practice Problems
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {stats.total} total
                            </span>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                              •
                            </span>
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                              {stats.solved} solved
                            </span>
                            <span className="text-xs font-medium text-orange-600 dark:text-orange-400 tabular-nums">
                              {stats.review} review
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {stats.notStarted} remaining
                            </span>
                            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                              ({stats.percentage}%)
                            </span>
                          </div>

                          <ChevronDown
                            className="w-4 h-4 text-slate-400 vcc-chevron shrink-0"
                            data-open={showProblems}
                          />
                        </button>

                        <div className="vcc-collapse" data-open={showProblems}>
                          <div className="vcc-collapse-inner space-y-2.5">
                            {/* Inline Status & Difficulty Filters */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1">
                                {STATUS_FILTER_OPTIONS.map((opt) => {
                                  const active = activeStatusFilter === opt.id;
                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() =>
                                        setProblemStatusFilter((prev) => ({
                                          ...prev,
                                          [mod.module]: opt.id,
                                        }))
                                      }
                                      className={`px-2.5 py-1 rounded-[3px] text-xs font-medium vcc-interactive cursor-pointer border ${
                                        active
                                          ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                                          : 'border-transparent text-[#64748B] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#182235] hover:border-[#D8DEE8] dark:hover:border-[#293548]'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>

                              <select
                                aria-label={`Filter ${mod.name} problems by difficulty`}
                                value={activeDifficultyFilter}
                                onChange={(e) =>
                                  setProblemDifficultyFilter((prev) => ({
                                    ...prev,
                                    [mod.module]: e.target.value,
                                  }))
                                }
                                className="vcc-input px-2.5 py-1 text-xs font-medium"
                              >
                                <option value="all">All Difficulties</option>
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                              </select>
                            </div>

                            {filteredProblems.length === 0 ? (
                              <div className="rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] p-4 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
                                No practice problems match the selected filter in {mod.name}.
                              </div>
                            ) : (
                              <div className="rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] overflow-x-auto">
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
                                    {filteredProblems.map((p) => (
                                      <ProblemTableRow
                                        key={p.entryKey || p.lcNumber}
                                        prob={p}
                                        onOpenProblem={onOpenProblem}
                                      />
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
