import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Link2,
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
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3 py-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-w-0">
          <h1 className="vcc-heading-main text-xl sm:text-[24px] font-semibold tracking-tight">
            Welcome back, {displayName}
          </h1>

          {isCoordinator && (
            <span className="text-[11px] font-semibold text-[#4F46E5] dark:text-[#818CF8]">
              Coordinator
            </span>
          )}

          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            •
          </span>

          {hasLinkedUsername ? (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                isUnavailable
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isUnavailable ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>LeetCode busy (@{user.leetcodeUsername})</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>@{user.leetcodeUsername}</span>
                </>
              )}
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline transition-colors cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>Link LeetCode Username</span>
            </button>
          )}
        </div>

        {hasLinkedUsername && onSyncNow && (
          <button
            type="button"
            disabled={syncing}
            onClick={onSyncNow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] hover:bg-[#F7F8FC] dark:hover:bg-[#182235] hover:border-[#BFC8D8] dark:hover:border-[#3A4A63] text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] vcc-interactive cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        )}
      </div>

      {syncFeedback && (
        <div
          className={`px-3 py-2 rounded-[3px] border text-xs font-medium vcc-fade-in ${
            syncFeedback.ok
              ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300'
          }`}
        >
          {syncFeedback.text}
        </div>
      )}
    </div>
  );
}
