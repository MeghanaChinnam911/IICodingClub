import { useEffect, useState } from 'react';
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Compass,
  Layers,
  ListOrdered,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function SyllabusView() {
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('all');
  const [expandedProblems, setExpandedProblems] = useState({ 1: true });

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

  function toggleProblemList(modId) {
    setExpandedProblems((prev) => ({ ...prev, [modId]: !prev[modId] }));
  }

  const visibleModules = syllabus.filter(
    (m) => moduleFilter === 'all' || m.module === Number(moduleFilter)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            DSA Curriculum Syllabus & Conceptual Guide
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Definitions, intuition, when & why to apply each technique, real-world applications, and step-by-step algorithmic approaches across all 10 modules.
          </p>
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 self-start md:self-center"
        >
          <option value="all">All 10 Modules</option>
          {syllabus.map((m) => (
            <option key={m.module} value={String(m.module)}>
              Module {m.module}: {m.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading syllabus & theoretical resources...
        </div>
      ) : (
        <div className="space-y-5">
          {visibleModules.map((mod) => {
            const solvedInMod = mod.problems.filter((p) => p.userStatus === 'solved').length;
            const showProblems = !!expandedProblems[mod.module];

            return (
              <section
                key={mod.module}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        Module {mod.module}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {mod.coreTopic}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      {mod.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                    <span className="font-mono px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      Time: {mod.complexity.time}
                    </span>
                    <span className="font-mono px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      Space: {mod.complexity.space}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> Definition
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mod.definition}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5" /> Why to Use
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mod.whyToUse}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> When to Use
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                      {mod.whenToUse.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" /> Applications
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                      {mod.applications.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4" /> Basic Algorithm & Approach
                  </h4>
                  <ol className="space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 list-decimal pl-5">
                    {mod.algorithmSteps.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => toggleProblemList(mod.module)}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    <span>
                      Practice Problems in Module {mod.module} ({solvedInMod}/{mod.problems.length} Solved)
                    </span>
                    {showProblems ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </button>

                  {showProblems && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {mod.problems.map((p) => (
                        <a
                          key={p.lcNumber}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition ${
                            p.userStatus === 'solved'
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                          }`}
                        >
                          <span className="font-mono font-bold">LC {p.lcNumber}</span>
                          <span className="truncate max-w-[220px]">{p.title}</span>
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </a>
                      ))}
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

