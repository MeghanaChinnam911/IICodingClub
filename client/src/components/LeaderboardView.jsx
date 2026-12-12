import { useEffect, useState } from 'react';
import { Trophy, Medal, Users, Award, Globe } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function LeaderboardView({ user }) {
  const [scope, setScope] = useState('cohort'); // 'cohort' | 'overall'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/leaderboard?scope=${scope}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [scope]);

  const sections = data?.sections || [];
  const topThree = sections.slice(0, 3);
  const topStudents = data?.topStudents || [];

  return (
    <div className="space-y-6">
      {/* Header & Scope Toggle */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            Performance Leaderboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {scope === 'cohort'
              ? 'Rankings across sections in your peer group.'
              : 'Overall rankings across all sections in Vignan Coding Club.'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setScope('cohort')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              scope === 'cohort'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            My Peer Group
          </button>
          <button
            type="button"
            onClick={() => setScope('overall')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              scope === 'overall'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Overall Club
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading leaderboard...</div>
      ) : !data ? (
        <div className="py-12 text-center text-sm text-rose-500">Unable to load leaderboard.</div>
      ) : (
        <>
          {/* Section Leaderboard */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                {scope === 'cohort' ? 'Peer Group Section Rankings' : 'Overall Section Rankings'}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {data.participantCount} registered students
              </span>
            </div>

            {topThree.length > 0 && (
              <div className="grid sm:grid-cols-3 gap-3">
                {topThree.map((sec, idx) => (
                  <div
                    key={sec.section}
                    className={`rounded-xl border p-4 space-y-2 ${
                      idx === 0
                        ? 'border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                        <Medal
                          className={`w-4 h-4 ${
                            idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-slate-400' : 'text-amber-700'
                          }`}
                        />
                        Rank #{idx + 1}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {sec.registeredStudents} students
                      </span>
                    </div>
                    <div className="text-lg font-extrabold">
                      Section {sec.section}
                      {sec.section === user.section && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-600 text-white font-bold align-middle">
                          YOURS
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>{sec.avgCompletionPct}% Avg Completion</span>
                      <span>{sec.totalSolved} Solves</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
                    <th className="py-2.5 px-3">Rank</th>
                    <th className="py-2.5 px-3">Section</th>
                    <th className="py-2.5 px-3">Participants</th>
                    <th className="py-2.5 px-3">Total Solves</th>
                    <th className="py-2.5 px-3 w-52">Avg Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {sections.map((sec, idx) => {
                    const isMine = sec.section === user.section;
                    return (
                      <tr
                        key={sec.section}
                        className={
                          isMine
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-medium'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2.5 px-3 font-mono font-bold">#{idx + 1}</td>
                        <td className="py-2.5 px-3 font-semibold">
                          Section {sec.section}
                          {isMine && (
                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-indigo-600 text-white font-bold">
                              YOURS
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                          {sec.registeredStudents}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold">{sec.totalSolved}</td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${Math.min(100, sec.avgCompletionPct)}%` }}
                              />
                            </div>
                            <span className="text-xs font-mono w-12 text-right">
                              {sec.avgCompletionPct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Problem Solvers */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              {scope === 'cohort' ? 'Top Solvers in Your Peer Group' : 'Top Solvers Overall'}
            </h3>

            {topStudents.length === 0 ? (
              <div className="py-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                No students registered in this group yet. Solve problems in the Problem Hub to appear on the leaderboard!
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {topStudents.map((st, idx) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-xs sm:text-sm truncate">
                          {st.regNo}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {st.name} • Section {st.section}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
                        {st.solved}/{data.totalProblems}
                      </div>
                      <div className="text-[10px] text-slate-500">{st.completionPct}%</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
