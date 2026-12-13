import { useEffect, useState } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Link2,
  Clock,
  Circle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  UserCheck,
} from 'lucide-react';
import { getStatusMeta } from '../utils/problemStatus';

function formatSyncTime(isoOrDate) {
  if (!isoOrDate) return 'Never';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return 'Never';
  return d.toLocaleString();
}

function MiniStatusIcon({ statusKey }) {
  if (statusKey === 'solved') return <CheckCircle2 className="w-3 h-3" />;
  if (statusKey === 'review') return <Clock className="w-3 h-3" />;
  if (statusKey === 'sync_unavailable') return <AlertTriangle className="w-3 h-3" />;
  return <Circle className="w-3 h-3" />;
}

export default function LeetCodeSyncCard({
  user,
  summary,
  problems = [],
  syncing,
  syncFeedback,
  onSaveUsername,
  onSyncNow,
  onOpenProblem,
  showPersonalProgress = false,
}) {
  const [usernameInput, setUsernameInput] = useState(user?.leetcodeUsername || '');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [showPersonalList, setShowPersonalList] = useState(false);

  useEffect(() => {
    setUsernameInput(user?.leetcodeUsername || '');
  }, [user?.leetcodeUsername]);

  const syncInfo = user?.leetcodeSync || {};
  const hasLinkedUsername = Boolean(user?.leetcodeUsername);
  const isUnavailable = hasLinkedUsername && syncInfo.status === 'unavailable';
  const isConnected = hasLinkedUsername && !isUnavailable;
  const canEditUsername = user?.role === 'coordinator' && Boolean(onSaveUsername);

  async function handleSave(e) {
    e.preventDefault();
    if (!onSaveUsername) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await onSaveUsername(usernameInput.trim());
      if (res?.user?.leetcodeUsername) {
        setSaveMessage({
          type: 'ok',
          text: `Connected @${res.user.leetcodeUsername} and synchronized progress.`,
        });
      } else {
        setSaveMessage({ type: 'ok', text: 'LeetCode username disconnected.' });
      }
    } catch (err) {
      setSaveMessage({ type: 'error', text: err.message || 'Failed to save LeetCode username.' });
    } finally {
      setSaving(false);
    }
  }

  const totalProblems = summary?.totalProblems ?? problems.length;
  const solvedCount = summary?.solvedCount ?? 0;
  const reviewCount = summary?.reviewCount ?? 0;
  const notStartedCount =
    summary?.notStartedCount ?? Math.max(0, totalProblems - solvedCount - reviewCount);

  return (
    <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      {/* Header + Connection Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="vcc-heading-section text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {showPersonalProgress
                ? 'Coordinator Profile — LeetCode Sync & Personal Progress'
                : 'Profile — Automatic LeetCode Sync'}
            </h3>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                isUnavailable
                  ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                  : isConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
              }`}
            >
              {isUnavailable ? (
                <>
                  <AlertTriangle className="w-3 h-3" /> Sync Unavailable
                </>
              ) : isConnected ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> Connected (@{user.leetcodeUsername})
                </>
              ) : (
                <>
                  <Link2 className="w-3 h-3" /> Not Connected
                </>
              )}
            </span>
          </div>
          <p className="vcc-text-secondary text-xs text-slate-500 dark:text-slate-400">
            Last synchronized: <strong className="vcc-text-primary">{formatSyncTime(syncInfo.lastSyncedAt)}</strong>
            {' • '}Public username sync (no password or extension required).
          </p>
        </div>

        <button
          type="button"
          disabled={!hasLinkedUsername || syncing || saving}
          onClick={onSyncNow}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0 self-start sm:self-center"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      {/* Username Form (Coordinator Only) or Read-Only Display (Students) */}
      {canEditUsername ? (
        <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            placeholder="Enter your public LeetCode username (e.g. rahul_dsa)"
            aria-label="LeetCode Username"
            className="flex-1 px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={saving || syncing}
            className="px-4 py-2 rounded-xl border border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 disabled:opacity-50 text-xs font-semibold transition cursor-pointer shrink-0"
          >
            {saving ? 'Validating...' : hasLinkedUsername ? 'Update Username' : 'Save Username'}
          </button>
        </form>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Registered LeetCode Username:
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {hasLinkedUsername ? `@${user.leetcodeUsername}` : 'Not Connected'}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Contact your Coordinator to assign or change your LeetCode username.
          </span>
        </div>
      )}

      {/* Feedback & Limitation Notices */}
      {saveMessage && (
        <div
          className={`px-3 py-2 rounded-xl border text-xs font-medium ${
            saveMessage.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          }`}
        >
          {saveMessage.text}
        </div>
      )}

      {syncFeedback && (
        <div
          className={`px-3 py-2 rounded-xl border text-xs font-medium ${
            syncFeedback.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          {syncFeedback.text}
        </div>
      )}

      {isUnavailable && syncInfo.lastError && !syncFeedback && (
        <div className="px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {syncInfo.lastError} Previously verified Solved statuses remain preserved.
          </span>
        </div>
      )}

      {isConnected && syncInfo.partialHistory && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Note: LeetCode&apos;s public profile exposes up to the 20 most recent submissions. Previously verified Solved problems remain preserved, and any recent submissions among the 104 curriculum problems sync automatically.
        </p>
      )}

      {/* Personal Progress Section (Coordinator Dashboard Profile) */}
      {showPersonalProgress && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3">
              <div className="text-slate-500 dark:text-slate-400">Total Predefined</div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                {totalProblems}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3">
              <div className="text-emerald-700 dark:text-emerald-400">Solved</div>
              <div className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300 mt-0.5">
                {solvedCount}
              </div>
            </div>
            <div className="rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/50 dark:bg-orange-950/20 p-3">
              <div className="text-orange-700 dark:text-orange-400">Need Review</div>
              <div className="text-lg font-extrabold text-orange-800 dark:text-orange-300 mt-0.5">
                {reviewCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3">
              <div className="text-slate-600 dark:text-slate-400">Not Started</div>
              <div className="text-lg font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
                {notStartedCount}
              </div>
            </div>
          </div>

          {problems.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setShowPersonalList((v) => !v)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs font-semibold transition cursor-pointer"
              >
                <span>
                  My Personal Predefined Problems ({solvedCount}/{totalProblems} Solved)
                </span>
                {showPersonalList ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {showPersonalList && (
                <div className="mt-2.5 max-h-64 overflow-y-auto grid sm:grid-cols-2 gap-2 pr-1">
                  {problems.map((p) => {
                    const meta = getStatusMeta(p.userStatus);
                    return (
                      <a
                        key={p.lcNumber}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          if (onOpenProblem) {
                            e.preventDefault();
                            onOpenProblem(p);
                          }
                        }}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 hover:border-indigo-400 text-xs transition"
                      >
                        <div className="min-w-0 flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">
                            LC {p.lcNumber}
                          </span>
                          <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                            {p.title}
                          </span>
                          <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${meta.badgeClass}`}
                        >
                          <MiniStatusIcon statusKey={meta.key} />
                          {meta.label}
                        </span>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
