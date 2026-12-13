import { useEffect, useState } from 'react';
import { ShieldCheck, Users, BarChart3, Search } from 'lucide-react';
import { apiRequest } from '../utils/api';
import LeetCodeSyncCard from './LeetCodeSyncCard';

export default function CoordinatorDashboard({
  user,
  problems = [],
  summary,
  syncingLc,
  syncFeedback,
  onSaveLeetCodeUsername,
  onSyncNow,
  onOpenProblem,
}) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [studentQuery, setStudentQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');

  useEffect(() => {
    let active = true;
    apiRequest('/admin/overview')
      .then((res) => {
        if (active) setOverview(res);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = (overview?.studentDirectory || []).filter((st) => {
    if (batchFilter !== 'all' && st.batch !== Number(batchFilter)) return false;
    if (studentQuery.trim()) {
      const q = studentQuery.toLowerCase();
      return (
        st.regNo.toLowerCase().includes(q) ||
        st.name.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q) ||
        `section ${st.section}`.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="vcc-heading-main text-lg sm:text-xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Coordinator Analytics Dashboard
          </h2>
          <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Monitor batch completion rates, module mastery, and registered student progress.
          </p>
        </div>
      </div>

      {/* Coordinator Profile & Personal LeetCode Progress (isolated from student cohort metrics) */}
      <LeetCodeSyncCard
        user={user}
        summary={summary}
        problems={problems}
        syncing={syncingLc}
        syncFeedback={syncFeedback}
        onSaveUsername={onSaveLeetCodeUsername}
        onSyncNow={onSyncNow}
        onOpenProblem={onOpenProblem}
        showPersonalProgress={true}
      />

      {loading && !overview ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading coordinator analytics...
        </div>
      ) : !overview ? (
        <div className="py-12 text-center text-sm text-rose-500">
          Unable to load coordinator analytics.
        </div>
      ) : (
        <>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs text-slate-500 dark:text-slate-400">Registered Students</div>
          <div className="text-2xl font-extrabold mt-1">{overview.totals.registeredStudents}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Target cohort: {overview.totals.programCapacity}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs text-slate-500 dark:text-slate-400">Avg Problem Completion</div>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {overview.totals.overallCompletionRate}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Of {overview.totals.totalProblems} curriculum problems
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs text-slate-500 dark:text-slate-400">Batches / Sections</div>
          <div className="text-2xl font-extrabold mt-1">3 / 18</div>
          <div className="text-[11px] text-slate-500 mt-1">Vignan DSA Program</div>
        </div>
      </div>

      {/* Batch Completion Rates */}
      <div className="grid md:grid-cols-3 gap-4">
        {overview.batches.map((b) => (
          <div
            key={b.batch}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{b.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sections {b.sections.join(', ')}
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {b.registeredCount}/{b.targetCapacity}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Problem Completion Rate</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{b.completionRate}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${b.completionRate}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Module Completion + Student Directory */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Cohort Completion by Module
          </h3>
          <div className="space-y-2.5">
            {overview.moduleCompletion.map((m) => (
              <div key={m.module} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium truncate pr-2">
                    M{m.module}: {m.shortName} ({m.problemCount})
                  </span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    {m.avgCompletionRate}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full"
                    style={{ width: `${m.avgCompletionRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Registered Students ({filteredStudents.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search Reg No, name..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                <option value="all">All Batches</option>
                <option value="1">Batch 1</option>
                <option value="2">Batch 2</option>
                <option value="3">Batch 3</option>
              </select>
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No registered students yet. Students will appear here once they register with their Registration No.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 px-3">Reg No</th>
                    <th className="py-2 px-3">Name</th>
                    <th className="py-2 px-3">Section</th>
                    <th className="py-2 px-3">Batch</th>
                    <th className="py-2 px-3">Solved</th>
                    <th className="py-2 px-3">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {st.regNo}
                      </td>
                      <td className="py-2 px-3 font-semibold">{st.name}</td>
                      <td className="py-2 px-3">Sec {st.section}</td>
                      <td className="py-2 px-3">Batch {st.batch}</td>
                      <td className="py-2 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {st.solved} / {overview.totals.totalProblems}
                      </td>
                      <td className="py-2 px-3 font-mono text-amber-600 dark:text-amber-400">
                        {st.review}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
