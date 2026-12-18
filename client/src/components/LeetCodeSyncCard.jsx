import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Link2,
  UserCheck,
} from 'lucide-react';

export default function LeetCodeSyncCard({
  user,
  syncing,
  syncFeedback,
  onSyncNow,
  onOpenProfile,
}) {
  const syncInfo = user?.leetcodeSync || {};
  const hasLinkedUsername = Boolean(user?.leetcodeUsername);
  const isUnavailable = hasLinkedUsername && syncInfo.status === 'unavailable';
  const isCoordinator = user?.role === 'coordinator';

  const displayName = user?.name || (isCoordinator ? 'Program Coordinator' : 'Student');

  return (
    <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="vcc-heading-section text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Welcome, {displayName}
          </h3>
          {isCoordinator && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              Coordinator
            </span>
          )}
          {hasLinkedUsername ? (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                isUnavailable
                  ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
              }`}
            >
              {isUnavailable ? (
                <>
                  <AlertTriangle className="w-3 h-3" /> LeetCode Busy (@{user.leetcodeUsername})
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3" /> LeetCode: @{user.leetcodeUsername}
                </>
              )}
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition cursor-pointer"
            >
              <Link2 className="w-3 h-3" /> Link LeetCode Username
            </button>
          )}
        </div>

        {hasLinkedUsername && onSyncNow && (
          <button
            type="button"
            disabled={syncing}
            onClick={onSyncNow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        )}
      </div>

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
    </div>
  );
}
