import { useEffect, useMemo, useState } from 'react';
import { Trophy, Medal, Search, X } from 'lucide-react';
import { apiRequest } from '../utils/api';

function assignSharedRanks(list, totalProblems) {
  const sorted = [...list].sort(
    (a, b) =>
      (b.solved || 0) - (a.solved || 0) ||
      (b.review || 0) - (a.review || 0) ||
      String(a.regNo || '').localeCompare(String(b.regNo || ''))
  );

  let currentRank = 0;
  let prevSolved = null;

  return sorted.map((student, idx) => {
    const solved = Number(student.solved) || 0;
    if (prevSolved === null || solved !== prevSolved) {
      currentRank = idx + 1;
      prevSolved = solved;
    }
    const completionPct =
      student.completionPct !== undefined
        ? Number(student.completionPct)
        : totalProblems
        ? Math.round((solved / totalProblems) * 100)
        : 0;

    return {
      id: student.id,
      regNo: student.regNo,
      name: student.name,
      section: student.section,
      solved,
      completionPct,
      rank: Number(student.rank) || currentRank,
    };
  });
}

function RankDisplay({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-500 dark:text-amber-400 tabular-nums">
        <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>1</span>
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-500 dark:text-slate-300 tabular-nums">
        <Medal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>2</span>
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-700 dark:text-amber-600 tabular-nums">
        <Medal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>3</span>
      </span>
    );
  }
  return (
    <span className="font-mono text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 tabular-nums pl-4">
      {rank}
    </span>
  );
}

export default function LeaderboardView({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/leaderboard?scope=overall')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load leaderboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalProblems = data?.totalProblems || 0;

  const rankedStudents = useMemo(() => {
    const source = Array.isArray(data?.students)
      ? data.students
      : Array.isArray(data?.topStudents)
      ? data.topStudents
      : [];
    return assignSharedRanks(source, totalProblems);
  }, [data, totalProblems]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rankedStudents;
    return rankedStudents.filter((st) => {
      const hay = `${st.name || ''} ${st.regNo || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rankedStudents, search]);

  const currentUserId = user?.id ? String(user.id) : null;
  const currentUserRegNo = user?.regNo ? String(user.regNo).toUpperCase() : null;

  return (
    <div className="space-y-4 vcc-fade-in">
      {/* Compact Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 py-1">
        <div className="space-y-1">
          <h1 className="vcc-heading-main text-xl sm:text-[24px] font-semibold flex items-center gap-2 tracking-tight">
            <Trophy className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0" />
            Overall Leaderboard
          </h1>
          <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Individual student rankings across all sections
            {data?.participantCount !== undefined && (
              <>
                {' '}•{' '}
                <strong className="text-slate-700 dark:text-slate-200 tabular-nums">
                  {data.participantCount}
                </strong>{' '}
                registered {data.participantCount === 1 ? 'student' : 'students'}
              </>
            )}
            {totalProblems > 0 && (
              <>
                {' '}•{' '}
                <span className="tabular-nums">{totalProblems} problems</span>
              </>
            )}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or reg. number..."
            aria-label="Search students by name or registration number"
            className="vcc-input w-full pl-9 pr-8 py-2 text-sm placeholder:text-[#64748B]/75 dark:placeholder:text-[#94A3B8]/70"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="vcc-panel py-14 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
          Loading leaderboard...
        </div>
      ) : error ? (
        <div className="vcc-panel border-rose-300 dark:border-rose-900/60 py-10 px-4 text-center text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      ) : rankedStudents.length === 0 ? (
        <div className="vcc-panel py-12 px-4 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
          No students registered yet. Solve problems in the Problem Hub to appear on the leaderboard.
        </div>
      ) : (
        <div className="vcc-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#D8DEE8] dark:border-[#293548] bg-[#F7F8FC] dark:bg-[#182235]/60 text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                  <th scope="col" className="py-2.5 pl-4 pr-3 w-20">Rank</th>
                  <th scope="col" className="py-2.5 px-3 w-36">Reg. Number</th>
                  <th scope="col" className="py-2.5 px-3">Student Name</th>
                  <th scope="col" className="py-2.5 px-3 w-28">Section</th>
                  <th scope="col" className="py-2.5 px-3 w-32 text-right">Total Solves</th>
                  <th scope="col" className="py-2.5 pl-3 pr-4 w-48">Completion</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 px-4 text-center text-sm text-slate-500 dark:text-slate-400"
                    >
                      No students match &ldquo;{search.trim()}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => {
                    const isSelf =
                      (currentUserId && String(st.id) === currentUserId) ||
                      (currentUserRegNo &&
                        String(st.regNo || '').toUpperCase() === currentUserRegNo);

                    return (
                      <tr
                        key={st.id || st.regNo}
                        className={`border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 transition-colors ${
                          isSelf ? 'vcc-self-row' : 'vcc-row-alt vcc-row-hover'
                        }`}
                      >
                        <td className="py-2.5 pl-4 pr-3 align-middle">
                          <RankDisplay rank={st.rank} />
                        </td>

                        <td className="py-2.5 px-3 align-middle font-mono text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          {st.regNo}
                        </td>

                        <td className="py-2.5 px-3 align-middle">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`text-sm truncate ${
                                isSelf
                                  ? 'font-semibold text-indigo-700 dark:text-indigo-300'
                                  : 'font-medium text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {st.name}
                            </span>
                            {isSelf && (
                              <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                                (You)
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 align-middle text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                          Section {st.section}
                        </td>

                        <td className="py-2.5 px-3 align-middle text-right font-mono text-xs sm:text-sm whitespace-nowrap tabular-nums">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {st.solved}
                          </span>
                          {totalProblems > 0 && (
                            <span className="text-slate-400 dark:text-slate-500">
                              {' '}
                              / {totalProblems}
                            </span>
                          )}
                        </td>

                        <td className="py-2.5 pl-3 pr-4 align-middle">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-300"
                                style={{
                                  width: `${Math.min(100, Math.max(0, st.completionPct))}%`,
                                }}
                              />
                            </div>
                            <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums w-10 text-right">
                              {st.completionPct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
