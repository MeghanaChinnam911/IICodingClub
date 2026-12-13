import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Link2,
  Mail,
  UserCog,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function CoordinatorStudentLeetCodeManager({
  students = [],
  totalProblems = 104,
  preselectedStudentId = null,
  onStudentUpdated,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const matchingStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.regNo || '').toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  useEffect(() => {
    if (preselectedStudentId) {
      setSelectedId(String(preselectedStudentId));
      setConfirming(false);
      setFeedback(null);
      setNewUsername('');
    }
  }, [preselectedStudentId]);

  useEffect(() => {
    if (matchingStudents.length === 0) {
      setSelectedId('');
      return;
    }
    const stillVisible = matchingStudents.some((s) => String(s.id) === String(selectedId));
    if (!stillVisible) {
      setSelectedId(String(matchingStudents[0].id));
      setConfirming(false);
    }
  }, [matchingStudents, selectedId]);

  const selectedStudent = useMemo(
    () => students.find((s) => String(s.id) === String(selectedId)) || null,
    [students, selectedId]
  );

  function handleRequestUpdate(e) {
    e.preventDefault();
    setFeedback(null);

    if (!selectedStudent) {
      setFeedback({ ok: false, text: 'Please select a student account first.' });
      return;
    }

    const cleaned = newUsername.trim().replace(/^@+/, '');
    if (!cleaned || !/^[A-Za-z0-9_-]{1,30}$/.test(cleaned)) {
      setFeedback({
        ok: false,
        text: 'LeetCode username must be 1–30 characters (letters, numbers, _ or -).',
      });
      return;
    }

    if (
      selectedStudent.leetcodeUsername &&
      selectedStudent.leetcodeUsername.toLowerCase() === cleaned.toLowerCase()
    ) {
      setFeedback({
        ok: false,
        text: `@${selectedStudent.leetcodeUsername} is already assigned to ${selectedStudent.name}.`,
      });
      return;
    }

    setConfirming(true);
  }

  async function handleConfirmUpdate() {
    if (!selectedStudent) return;
    const cleaned = newUsername.trim().replace(/^@+/, '');

    setSaving(true);
    setFeedback(null);
    try {
      const res = await apiRequest(`/admin/students/${selectedStudent.id}/leetcode`, {
        method: 'PATCH',
        body: JSON.stringify({ leetcodeUsername: cleaned }),
      });

      setConfirming(false);
      setNewUsername('');
      setFeedback({
        ok: true,
        text: `Updated ${res.student.name} (${res.student.regNo}) to @${res.student.leetcodeUsername} and synchronized ${res.student.solved}/${totalProblems} solved problems.`,
      });

      if (onStudentUpdated) {
        await onStudentUpdated(res);
      }
    } catch (err) {
      setConfirming(false);
      setFeedback({
        ok: false,
        text: err.message || 'Failed to update student LeetCode username.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="vcc-heading-section text-base sm:text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <UserCog className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Student LeetCode Username Management
          </h3>
          <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Search a student by name or registration number, inspect their current LeetCode account, and assign a verified username. Changing a username resets and rebuilds progress from the new LeetCode account.
          </p>
        </div>
      </div>

      {/* Search & Select Student */}
      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label
            htmlFor="coord-lc-student-search"
            className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
          >
            Search Student (Name or Reg No)
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="coord-lc-student-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. 251FA04001 or Rahul"
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="coord-lc-student-select"
            className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
          >
            Select Student ({matchingStudents.length} found)
          </label>
          <select
            id="coord-lc-student-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setConfirming(false);
              setFeedback(null);
            }}
            disabled={matchingStudents.length === 0 || saving}
            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          >
            {matchingStudents.length === 0 ? (
              <option value="">No matching students</option>
            ) : (
              matchingStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.regNo} — {st.name} ({st.leetcodeUsername ? `@${st.leetcodeUsername}` : 'Not Connected'})
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Selected Student Info + Update Form */}
      {selectedStudent && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Student &amp; Reg No
              </div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                {selectedStudent.name}
              </div>
              <div className="font-mono text-indigo-600 dark:text-indigo-400">
                {selectedStudent.regNo} • Batch {selectedStudent.batch} • Sec {selectedStudent.section}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3" /> Registered Email
              </div>
              <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 break-all">
                {selectedStudent.email}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Link2 className="w-3 h-3" /> Current LeetCode &amp; Progress
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {selectedStudent.leetcodeUsername
                    ? `@${selectedStudent.leetcodeUsername}`
                    : 'Not Connected'}
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  ({selectedStudent.solved}/{totalProblems} Solved)
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleRequestUpdate} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newUsername}
              onChange={(e) => {
                setNewUsername(e.target.value);
                if (confirming) setConfirming(false);
              }}
              placeholder="Enter new public LeetCode username"
              aria-label="New Student LeetCode Username"
              disabled={saving}
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={saving || !newUsername.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer shrink-0"
            >
              Update Username
            </button>
          </form>

          {confirming && (
            <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Confirm LeetCode Username Change</p>
                  <p className="mt-0.5">
                    Assign <strong>@{newUsername.trim().replace(/^@+/, '')}</strong> to{' '}
                    <strong>{selectedStudent.name}</strong> ({selectedStudent.regNo})?{' '}
                    {selectedStudent.leetcodeUsername
                      ? `The previous username (@${selectedStudent.leetcodeUsername}) will be archived and current progress will be rebuilt from the new account's verified submissions.`
                      : 'Verified submissions from this LeetCode account will be synchronized immediately.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirming(false)}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleConfirmUpdate}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {saving ? 'Updating & Syncing...' : 'Confirm & Sync'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </section>
  );
}
