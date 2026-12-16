import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Layers,
  ListOrdered,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Gauge,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import VisualWalkthrough from './VisualWalkthrough';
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

const STATUS_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'not_started', label: 'Not Started' },
  { id: 'review', label: 'Need Review' },
  { id: 'solved', label: 'Solved' },
];

function StatusIcon({ statusKey }) {
  if (statusKey === 'solved') return <CheckCircle2 className="w-3.5 h-3.5" />;
  if (statusKey === 'review') return <Clock className="w-3.5 h-3.5" />;
  if (statusKey === 'sync_unavailable') return <AlertTriangle className="w-3.5 h-3.5" />;
  return <Circle className="w-3.5 h-3.5" />;
}

export default function SyllabusView({ problems = [], onOpenProblem }) {
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('all');
  const [expandedProblems, setExpandedProblems] = useState({ 1: true });
  const [expandedWalkthrough, setExpandedWalkthrough] = useState({});
  const [problemStatusFilter, setProblemStatusFilter] = useState({});
  const [problemDifficultyFilter, setProblemDifficultyFilter] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest('/syllabus')
      .then((res) => {
        if (active) setSyllabus(res.syllabus || []);
      })
      .catch(() => {})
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

  function toggleProblemList(modId) {
    setExpandedProblems((prev) => ({ ...prev, [modId]: !prev[modId] }));
  }

  function toggleWalkthrough(modId) {
    setExpandedWalkthrough((prev) => ({ ...prev, [modId]: !prev[modId] }));
  }

  const visibleModules = syllabus.filter(
    (m) => moduleFilter === 'all' || m.module === Number(moduleFilter)
  );

  return (
    <div className="space-y-6">
      {/* Unified Header */}
      <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="vcc-heading-main text-lg sm:text-xl font-bold flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Beginner to Advanced Level DSA Syllabus
          </h2>
          <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Quick, concise explanations, complexity summaries, interactive visual algorithm walkthroughs, and automatically tracked LeetCode practice across all {syllabus.length || 18} modules.
          </p>
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          aria-label="Select syllabus module"
          className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 self-start md:self-center"
        >
          <option value="all">All {syllabus.length || 18} Modules</option>
          {syllabus.map((m) => (
            <option key={m.module} value={String(m.module)}>
              Module {m.module}: {m.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading syllabus &amp; theoretical resources...
        </div>
      ) : (
        <div className="space-y-5">
          {visibleModules.map((mod) => {
            const mergedProblems = (mod.problems || []).map((p) => {
              const live = liveProblemByLc.get(p.lcNumber);
              return live ? { ...p, userStatus: live.userStatus } : p;
            });

            const stats = computeClientModuleStats(mergedProblems);
            const showProblems = !!expandedProblems[mod.module];
            const showWalkthrough = !!expandedWalkthrough[mod.module];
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

            const complexity = mod.complexity || {};

            return (
              <section
                key={mod.module}
                className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
              >
                {/* 1. Module Number & Title + Core Topic */}
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      Module {mod.module}
                    </span>
                    <span className="vcc-text-secondary text-xs font-medium text-slate-500 dark:text-slate-400">
                      {mod.coreTopic}
                    </span>
                  </div>
                  <h3 className="vcc-heading-module text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {mod.name}
                  </h3>
                </div>

                {/* 2. Time and Space Complexity Summary */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="vcc-heading-section text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Gauge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Time &amp; Space Complexity
                    </h4>
                    {complexity.scope && (
                      <span className="vcc-text-secondary text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Scope: {complexity.scope}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2">
                      <div className="vcc-text-secondary text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Best Case Time
                      </div>
                      <div className="vcc-text-primary font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                        {complexity.best || complexity.time}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2">
                      <div className="vcc-text-secondary text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Average Case Time
                      </div>
                      <div className="vcc-text-primary font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                        {complexity.average || complexity.time}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2">
                      <div className="vcc-text-secondary text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Worst Case Time
                      </div>
                      <div className="vcc-text-primary font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                        {complexity.worst || complexity.time}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2">
                      <div className="vcc-text-secondary text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Space Complexity
                      </div>
                      <div className="vcc-text-primary font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                        {complexity.space}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Definition and Why to Use */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
                    <h4 className="vcc-heading-section text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-indigo-400 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Definition
                    </h4>
                    <p className="vcc-text-primary text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mod.definition}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
                    <h4 className="vcc-heading-section text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-amber-400 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Why to Use
                    </h4>
                    <p className="vcc-text-primary text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mod.whyToUse}
                    </p>
                  </div>
                </div>

                {/* 4. When to Use and Applications */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="vcc-heading-section text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> When to Use
                    </h4>
                    <ul className="vcc-text-primary space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                      {mod.whenToUse.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="vcc-heading-section text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-blue-400 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Applications
                    </h4>
                    <ul className="vcc-text-primary space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                      {mod.applications.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 5. Basic Algorithm & Approach */}
                <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-2.5">
                  <h4 className="vcc-heading-section text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-indigo-300 flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Basic Algorithm &amp; Approach
                  </h4>
                  <ol className="vcc-text-primary space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 list-decimal pl-5">
                    {mod.algorithmSteps.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* 6. Interactive Visual Algorithm Walkthrough (Collapsed by Default) */}
                {mod.visualWalkthrough && (
                  <div>
                    <button
                      type="button"
                      aria-expanded={showWalkthrough}
                      onClick={() => toggleWalkthrough(mod.module)}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-950/35 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <PlayCircle className="w-4 h-4" />
                        Visual Algorithm Walkthrough
                      </span>
                      {showWalkthrough ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {showWalkthrough && (
                      <VisualWalkthrough walkthrough={mod.visualWalkthrough} />
                    )}
                  </div>
                )}

                {/* 7. Practice Problems & Read-Only Automatic Statuses */}
                <div className="pt-1 space-y-3">
                  <button
                    type="button"
                    aria-expanded={showProblems}
                    onClick={() => toggleProblemList(mod.module)}
                    className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-left transition cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="vcc-heading-section text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        Practice Problems in Module {mod.module}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className="vcc-text-primary font-medium">{stats.total} Total</span>
                        <span className="text-slate-400">|</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {stats.solved} Solved
                        </span>
                        <span className="text-slate-400">|</span>
                        <span className="font-semibold text-orange-700 dark:text-orange-400">
                          {stats.review} Need Review
                        </span>
                        <span className="text-slate-400">|</span>
                        <span className="vcc-text-secondary text-slate-600 dark:text-slate-400">
                          {stats.notStarted} Not Started
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-bold text-indigo-700 dark:text-indigo-300">
                          Completion: {stats.percentage}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <div className="w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${stats.percentage}%` }}
                        />
                      </div>
                      {showProblems ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {showProblems && (
                    <div className="space-y-3 pt-1">
                      {/* Read-only Filters inside module practice problems */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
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
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                  active
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>

                        <select
                          aria-label={`Filter Module ${mod.module} problems by difficulty`}
                          value={activeDifficultyFilter}
                          onChange={(e) =>
                            setProblemDifficultyFilter((prev) => ({
                              ...prev,
                              [mod.module]: e.target.value,
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                        >
                          <option value="all">All Difficulties</option>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>

                      {filteredProblems.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-center text-xs text-slate-500">
                          No practice problems match the selected filter in Module {mod.module}.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {filteredProblems.map((p) => {
                            const statusMeta = getStatusMeta(p.userStatus);
                            const isSolved = statusMeta.key === 'solved';
                            const isReview = statusMeta.key === 'review';

                            return (
                              <a
                                key={p.entryKey || p.lcNumber}
                                href={p.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                  e.preventDefault();
                                  if (onOpenProblem) onOpenProblem(p);
                                  else window.open(p.url, '_blank', 'noopener,noreferrer');
                                }}
                                className={`group rounded-xl border p-3 flex items-start justify-between gap-2.5 transition ${
                                  isSolved
                                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/60'
                                    : isReview
                                    ? 'bg-orange-50/40 dark:bg-orange-950/15 border-orange-200 dark:border-orange-900/60'
                                    : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                                }`}
                              >
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                      LC {p.lcNumber}
                                    </span>
                                    <span
                                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${
                                        DIFFICULTY_STYLES[p.difficulty]
                                      }`}
                                    >
                                      {p.difficulty}
                                    </span>
                                  </div>

                                  <div className="vcc-heading-module text-xs sm:text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 inline-flex items-center gap-1">
                                    <span>{p.title}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                                  </div>
                                </div>

                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${statusMeta.badgeClass}`}
                                >
                                  <StatusIcon statusKey={statusMeta.key} />
                                  {statusMeta.label}
                                </span>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
